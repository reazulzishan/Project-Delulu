package bd.nothighor.web;

import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LegalDocument;
import bd.nothighor.domain.matter.AuditLogEntry;
import bd.nothighor.domain.matter.CourtHearing;
import bd.nothighor.domain.matter.LegalCase;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Translates domain entities into clean REST response maps without exposing internal state.
 */
public final class ResponseMapper {
    private ResponseMapper() {}

    public static Map<String, Object> toCaseDto(LegalCase c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId().toString());
        m.put("organizationId", c.getOrganizationId().toString());
        m.put("caseNumber", c.getCaseNumber());
        m.put("title", c.getTitle());
        m.put("courtName", c.getCourtName());
        m.put("practiceArea", c.getPracticeArea());
        m.put("clientName", c.getClientName());
        m.put("stage", c.getStage());
        m.put("nextHearingDate", String.valueOf(c.getNextHearingDate()));
        return m;
    }

    public static Map<String, Object> toDocumentDto(LegalDocument d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId().toString());
        m.put("documentName", d.getDocumentName());
        m.put("concreteClass", d.getClass().getSimpleName());
        m.put("category", d.getCategory());
        m.put("processingStatus", d.getProcessingStatus().name());
        m.put("reviewStatus", d.getReviewStatus().name());
        m.put("lifecycleStatus", d.getLifecycleStatus().name());
        m.put("storageKey", d.getCurrentVersion().getStorageKey());
        m.put("checksumSha256", d.getCurrentVersion().getChecksumSha256());
        m.put("statutoryCitation", d.buildStatutoryCitationBadge());
        m.put("extractions", d.getExtractions().stream().map(ResponseMapper::toExtractionDto).toList());
        return m;
    }

    public static Map<String, Object> toExtractionDto(ExtractedField f) {
        return Map.of(
            "fieldName", f.getFieldName(),
            "value", f.getExtractedValue(),
            "page", f.getSourcePage(),
            "confidence", f.getConfidenceScore(),
            "reviewStatus", f.getReviewStatus().name()
        );
    }

    public static Map<String, Object> toHearingDto(CourtHearing h) {
        return Map.of(
            "id", h.getId().toString(),
            "caseNumber", h.getCaseNumber(),
            "courtName", h.getCourtName(),
            "courtRoom", h.getCourtRoom(),
            "hearingDate", h.getHearingDate().toString(),
            "purpose", h.getPurpose(),
            "outcomeNote", h.getOutcomeNote()
        );
    }

    public static Map<String, Object> toAuditDto(AuditLogEntry a) {
        return Map.of(
            "id", a.getId().toString(),
            "actor", a.getActorName(),
            "action", a.getAction(),
            "entityType", a.getEntityType(),
            "summary", a.getSummary(),
            "timestamp", a.getCreatedAt().toString()
        );
    }
}
