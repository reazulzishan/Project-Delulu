package bd.nothighor.domain.document;

import bd.nothighor.domain.base.BaseTenantEntity;
import bd.nothighor.domain.member.ChamberParticipant;
import bd.nothighor.security.AccessDeniedException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * ABSTRACTION + ENCAPSULATION + INHERITANCE:
 * Abstract LDMS Legal Document maintaining three strictly independent statuses
 * (ProcessingStatus, ReviewStatus, LifecycleStatus), immutable version history,
 * extracted OCR text, and client/role sharing boundaries.
 */
public abstract class LegalDocument extends BaseTenantEntity {
    private final UUID caseId;
    private final String documentName;
    private final String category;
    private final String rawBilingualContent;
    private final boolean advocateRestricted;

    // Three independent LDMS statuses — never merged
    private ProcessingStatus processingStatus;
    private ReviewStatus reviewStatus;
    private LifecycleStatus lifecycleStatus;

    private final List<DocumentVersion> versions = new ArrayList<>();
    private final List<ExtractedField> extractions = new ArrayList<>();
    private final Set<UUID> sharedWithClientIds = new HashSet<>();

    protected LegalDocument(
            UUID id,
            UUID organizationId,
            UUID caseId,
            String documentName,
            String category,
            String rawBilingualContent,
            boolean advocateRestricted,
            UUID uploadedBy) {
        super(id, organizationId);
        this.caseId = Objects.requireNonNull(caseId);
        if (documentName == null || documentName.isBlank()) {
            throw new IllegalArgumentException("documentName is required");
        }
        this.documentName = documentName.trim();
        this.category = category == null ? "Case Document" : category.trim();
        this.rawBilingualContent = rawBilingualContent == null ? "" : rawBilingualContent;
        this.advocateRestricted = advocateRestricted;

        this.processingStatus = ProcessingStatus.UPLOADED;
        this.reviewStatus = ReviewStatus.PENDING;
        this.lifecycleStatus = LifecycleStatus.DRAFT;

        this.versions.add(new DocumentVersion(
            organizationId,
            caseId,
            id,
            1,
            "application/pdf",
            DocumentVersion.sampleBytes(this.rawBilingualContent),
            uploadedBy
        ));
    }

    public final DocumentVersion uploadNewVersion(String updatedContent, UUID uploadedBy) {
        int nextNum = versions.size() + 1;
        DocumentVersion version = new DocumentVersion(
            getOrganizationId(),
            caseId,
            getId(),
            nextNum,
            "application/pdf",
            DocumentVersion.sampleBytes(updatedContent),
            uploadedBy
        );
        versions.add(version);
        // New version resets review status to PENDING while keeping previous versions immutable
        this.reviewStatus = ReviewStatus.PENDING;
        touchUpdatedAt();
        return version;
    }

    public final void recordBldiExtractions(List<ExtractedField> fields) {
        this.extractions.clear();
        this.extractions.addAll(fields);
        this.processingStatus = ProcessingStatus.COMPLETED;
        touchUpdatedAt();
    }

    public final void reviewDocument(ChamberParticipant reviewer, ReviewStatus decision) {
        assertSameChamber(reviewer.getOrganizationId());
        // POLYMORPHIC RBAC DISPATCH
        if (!reviewer.canApproveDocument(this)) {
            throw new AccessDeniedException(
                "Permission denied: " + reviewer.getRoleType() + " cannot approve or reject LDMS documents."
            );
        }
        this.reviewStatus = Objects.requireNonNull(decision);
        if (decision == ReviewStatus.VERIFIED) {
            this.lifecycleStatus = LifecycleStatus.ACTIVE;
        }
        touchUpdatedAt();
    }

    public final void archiveDocument(ChamberParticipant actor) {
        assertSameChamber(actor.getOrganizationId());
        if (this.advocateRestricted && !actor.canDeleteRestrictedDocument(this)) {
            throw new AccessDeniedException(
                "Permission denied: " + actor.getRoleType() + " cannot archive Advocate-restricted documents."
            );
        }
        this.lifecycleStatus = LifecycleStatus.ARCHIVED;
        touchUpdatedAt();
    }

    public final void shareWithClient(UUID clientParticipantId) {
        this.sharedWithClientIds.add(Objects.requireNonNull(clientParticipantId));
        touchUpdatedAt();
    }

    public final boolean isSharedWithClient(UUID clientParticipantId) {
        return sharedWithClientIds.contains(clientParticipantId);
    }

    // Defensive unmodifiable views (Encapsulation)
    public final List<DocumentVersion> getVersions() {
        return Collections.unmodifiableList(versions);
    }

    public final DocumentVersion getCurrentVersion() {
        return versions.get(versions.size() - 1);
    }

    public final List<ExtractedField> getExtractions() {
        return Collections.unmodifiableList(extractions);
    }

    public final UUID getCaseId() { return caseId; }
    public final String getDocumentName() { return documentName; }
    public final String getCategory() { return category; }
    public final String getRawBilingualContent() { return rawBilingualContent; }
    public final boolean isAdvocateRestricted() { return advocateRestricted; }
    public final ProcessingStatus getProcessingStatus() { return processingStatus; }
    public final ReviewStatus getReviewStatus() { return reviewStatus; }
    public final LifecycleStatus getLifecycleStatus() { return lifecycleStatus; }

    /**
     * POLYMORPHISM: Each concrete Bangladeshi legal document subclass provides its own
     * statutory citation & domain metadata summary.
     */
    public abstract String buildStatutoryCitationBadge();

    @Override
    public String getAuditEntityType() {
        return "LEGAL_DOCUMENT";
    }

    @Override
    public String toAuditSummary() {
        return documentName + " [v" + versions.size() + ", OCR=" + processingStatus + ", Review=" + reviewStatus + "]";
    }
}
