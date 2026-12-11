package bd.nothighor.service;

import bd.nothighor.bldi.BldiDocumentProcessor;
import bd.nothighor.bldi.CourtOrderBldiProcessor;
import bd.nothighor.bldi.LandDeedBldiProcessor;
import bd.nothighor.bldi.PleadingBldiProcessor;
import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LegalDocument;
import bd.nothighor.domain.document.ReviewStatus;
import bd.nothighor.domain.matter.AuditLogEntry;
import bd.nothighor.domain.matter.CourtHearing;
import bd.nothighor.domain.matter.LegalCase;
import bd.nothighor.domain.member.ChamberParticipant;
import bd.nothighor.repository.IsolatedMemoryRepository;
import bd.nothighor.repository.TenantRepository;
import bd.nothighor.security.AccessDeniedException;
import bd.nothighor.security.JwtAuthGuard;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Orchestrates Nothighor Chamber Operations using all 4 Java OOP Pillars:
 * - Abstraction: Programs against TenantRepository<T>, ChamberParticipant, LegalDocument, BldiDocumentProcessor.
 * - Encapsulation: Private repositories, JWT guard, and append-only audit recording.
 * - Inheritance: Manages hierarchies of ChamberParticipant roles and LegalDocument types.
 * - Polymorphism: Runtime dynamic dispatch across roles/BLDI processors + Compile-Time Method Overloading on smartSearch.
 */
public final class ChamberWorkspaceService {
    private final TenantRepository<LegalCase> caseRepo = new IsolatedMemoryRepository<>();
    private final TenantRepository<LegalDocument> documentRepo = new IsolatedMemoryRepository<>();
    private final TenantRepository<CourtHearing> hearingRepo = new IsolatedMemoryRepository<>();
    private final TenantRepository<AuditLogEntry> auditRepo = new IsolatedMemoryRepository<>();
    private final Map<UUID, ChamberParticipant> participantsById = new ConcurrentHashMap<>();
    private final List<BldiDocumentProcessor> bldiProcessors = List.of(
        new LandDeedBldiProcessor(),
        new CourtOrderBldiProcessor(),
        new PleadingBldiProcessor()
    );
    private final JwtAuthGuard jwtGuard;

    public ChamberWorkspaceService(JwtAuthGuard jwtGuard) {
        this.jwtGuard = jwtGuard;
    }

    public void registerParticipant(ChamberParticipant participant) {
        participantsById.put(participant.getId(), participant);
    }

    public Optional<ChamberParticipant> findParticipant(UUID id) {
        return Optional.ofNullable(participantsById.get(id));
    }

    public LegalCase createCase(ChamberParticipant actor, LegalCase legalCase) {
        legalCase.assertSameChamber(actor.getOrganizationId());
        caseRepo.save(legalCase);
        appendAudit(actor, "CASE_CREATED", legalCase.getAuditEntityType(), legalCase.toAuditSummary());
        return legalCase;
    }

    public List<LegalCase> listCases(ChamberParticipant actor) {
        return caseRepo.findAllForChamber(actor.getOrganizationId());
    }

    public LegalDocument uploadDocument(ChamberParticipant actor, LegalDocument document) {
        document.assertSameChamber(actor.getOrganizationId());
        documentRepo.save(document);
        appendAudit(actor, "DOCUMENT_UPLOADED", document.getAuditEntityType(), document.toAuditSummary());
        return document;
    }

    public List<LegalDocument> listAuthorizedDocuments(ChamberParticipant actor) {
        // Strict tenant filter + Polymorphic role/client visibility check
        return documentRepo.findAllForChamber(actor.getOrganizationId()).stream()
            .filter(actor::canViewDocument)
            .collect(Collectors.toUnmodifiableList());
    }

    public LegalDocument getAuthorizedDocument(ChamberParticipant actor, UUID documentId) {
        LegalDocument doc = documentRepo.findByIdScoped(actor.getOrganizationId(), documentId)
            .orElseThrow(() -> new AccessDeniedException("Document not found in chamber or cross-tenant access denied."));
        if (!actor.canViewDocument(doc)) {
            throw new AccessDeniedException("Role " + actor.getRoleType() + " is not permitted to view this document.");
        }
        return doc;
    }

    public List<ExtractedField> runBldiExtraction(ChamberParticipant actor, UUID documentId) {
        LegalDocument doc = getAuthorizedDocument(actor, documentId);
        // RUNTIME POLYMORPHISM: Dispatches to LandDeedBldiProcessor, CourtOrderBldiProcessor, or PleadingBldiProcessor
        BldiDocumentProcessor processor = bldiProcessors.stream()
            .filter(p -> p.supports(doc))
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("No BLDI processor registered for " + doc.getClass().getSimpleName()));
        List<ExtractedField> extracted = processor.extractEntities(doc);
        doc.recordBldiExtractions(extracted);
        appendAudit(actor, "BLDI_OCR_COMPLETED", doc.getAuditEntityType(),
            processor.processorEngineName() + " extracted " + extracted.size() + " fields for " + doc.getDocumentName());
        return extracted;
    }

    public LegalDocument reviewDocument(ChamberParticipant reviewer, UUID documentId, ReviewStatus decision) {
        LegalDocument doc = getAuthorizedDocument(reviewer, documentId);
        doc.reviewDocument(reviewer, decision);
        appendAudit(reviewer, "DOCUMENT_REVIEW_" + decision.name(), doc.getAuditEntityType(), doc.toAuditSummary());
        return doc;
    }

    public String createPresignedDownloadUrl(ChamberParticipant actor, UUID documentId, long ttlSeconds) {
        LegalDocument doc = getAuthorizedDocument(actor, documentId);
        String token = jwtGuard.issuePresignedDownloadToken(
            actor.getOrganizationId(),
            doc.getId(),
            doc.getCurrentVersion().getStorageKey(),
            ttlSeconds
        );
        appendAudit(actor, "PRESIGNED_URL_ISSUED", doc.getAuditEntityType(), doc.getCurrentVersion().getStorageKey());
        return "http://localhost:8080/api/v1/storage/download?sig=" + token;
    }

    public String resolvePresignedDownload(ChamberParticipant actor, String sigToken) {
        return jwtGuard.verifyPresignedDownloadToken(sigToken, actor.getOrganizationId());
    }

    public CourtHearing scheduleHearing(ChamberParticipant actor, CourtHearing hearing) {
        hearing.assertSameChamber(actor.getOrganizationId());
        if (!actor.canUpdateCourtDates()) {
            throw new AccessDeniedException("Role " + actor.getRoleType() + " cannot modify the chamber cause list.");
        }
        hearingRepo.save(hearing);
        caseRepo.findByIdScoped(actor.getOrganizationId(), hearing.getCaseId())
            .ifPresent(c -> c.updateNextHearingFromCourt(actor, hearing.getHearingDate(), hearing.getPurpose()));
        appendAudit(actor, "CAUSE_LIST_UPDATED", hearing.getAuditEntityType(), hearing.toAuditSummary());
        return hearing;
    }

    public List<CourtHearing> listCauseList(ChamberParticipant actor) {
        return hearingRepo.findAllForChamber(actor.getOrganizationId());
    }

    public List<CourtHearing> listCauseList(ChamberParticipant actor, LocalDate forDate) {
        return hearingRepo.findAllForChamber(actor.getOrganizationId()).stream()
            .filter(h -> h.getHearingDate().equals(forDate))
            .collect(Collectors.toUnmodifiableList());
    }

    // COMPILE-TIME POLYMORPHISM (METHOD OVERLOADING #1): Bilingual search by query
    public List<LegalDocument> smartSearch(ChamberParticipant actor, String query) {
        return smartSearch(actor, query, null, false);
    }

    // COMPILE-TIME POLYMORPHISM (METHOD OVERLOADING #2): Bilingual search filtered by category
    public List<LegalDocument> smartSearch(ChamberParticipant actor, String query, String categoryFilter) {
        return smartSearch(actor, query, categoryFilter, false);
    }

    // COMPILE-TIME POLYMORPHISM (METHOD OVERLOADING #3): Bilingual search with category + verified-only flag
    public List<LegalDocument> smartSearch(
            ChamberParticipant actor,
            String query,
            String categoryFilter,
            boolean verifiedOnly) {
        String needle = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return listAuthorizedDocuments(actor).stream()
            .filter(doc -> {
                if (categoryFilter != null && !categoryFilter.isBlank()
                        && !doc.getCategory().equalsIgnoreCase(categoryFilter)) {
                    return false;
                }
                if (verifiedOnly && doc.getReviewStatus() != ReviewStatus.VERIFIED) {
                    return false;
                }
                if (needle.isEmpty()) {
                    return true;
                }
                String haystack = (
                    doc.getDocumentName() + " " +
                    doc.getCategory() + " " +
                    doc.getRawBilingualContent() + " " +
                    doc.buildStatutoryCitationBadge()
                ).toLowerCase(Locale.ROOT);
                for (String token : needle.split("\\s+")) {
                    if (token.length() > 1 && haystack.contains(token)) {
                        return true;
                    }
                }
                return haystack.contains(needle);
            })
            .collect(Collectors.toUnmodifiableList());
    }

    public List<AuditLogEntry> listAuditLogs(ChamberParticipant actor) {
        return auditRepo.findAllForChamber(actor.getOrganizationId());
    }

    private void appendAudit(ChamberParticipant actor, String action, String entityType, String summary) {
        auditRepo.save(new AuditLogEntry(
            actor.getOrganizationId(),
            actor.getId(),
            actor.getFullName() + " (" + actor.getRoleType() + ")",
            action,
            entityType,
            summary
        ));
    }
}
