package bd.nothighor.domain.matter;

import bd.nothighor.domain.base.BaseTenantEntity;
import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.ReviewStatus;
import bd.nothighor.domain.member.ChamberParticipant;
import bd.nothighor.security.AccessDeniedException;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * ENCAPSULATION + INHERITANCE:
 * Multi-tenant Legal Case record. Enforces the strict AI safety guardrail:
 * verified court dates or case numbers can NEVER be overwritten by unverified AI extractions.
 */
public final class LegalCase extends BaseTenantEntity {
    private String caseNumber;
    private final String title;
    private final String courtName;
    private final String practiceArea;
    private final String clientName;
    private final String opposingParty;
    private String stage;
    private LocalDate nextHearingDate;
    private UUID assignedAdvocateId;
    private UUID assignedMuhuriId;

    public LegalCase(
            UUID id,
            UUID organizationId,
            String caseNumber,
            String title,
            String courtName,
            String practiceArea,
            String clientName,
            String opposingParty,
            String stage,
            LocalDate nextHearingDate,
            UUID assignedAdvocateId,
            UUID assignedMuhuriId) {
        super(id, organizationId);
        this.caseNumber = Objects.requireNonNull(caseNumber);
        this.title = Objects.requireNonNull(title);
        this.courtName = Objects.requireNonNull(courtName);
        this.practiceArea = practiceArea == null ? "Civil" : practiceArea;
        this.clientName = Objects.requireNonNull(clientName);
        this.opposingParty = opposingParty == null ? "Unknown" : opposingParty;
        this.stage = stage == null ? "Filing" : stage;
        this.nextHearingDate = nextHearingDate;
        this.assignedAdvocateId = assignedAdvocateId;
        this.assignedMuhuriId = assignedMuhuriId;
    }

    public void updateNextHearingFromCourt(ChamberParticipant actor, LocalDate nextDate, String nextStage) {
        assertSameChamber(actor.getOrganizationId());
        if (!actor.canUpdateCourtDates()) {
            throw new AccessDeniedException("Role " + actor.getRoleType() + " cannot update court hearing dates.");
        }
        this.nextHearingDate = Objects.requireNonNull(nextDate);
        if (nextStage != null && !nextStage.isBlank()) {
            this.stage = nextStage.trim();
        }
        touchUpdatedAt();
    }

    /**
     * AI Guardrail: Refuses to sync any AI-extracted date unless a human Advocate
     * has explicitly marked the ExtractedField as VERIFIED.
     */
    public void syncHearingDateFromAiExtraction(ExtractedField field, ChamberParticipant actor) {
        assertSameChamber(actor.getOrganizationId());
        if (field.getReviewStatus() != ReviewStatus.VERIFIED) {
            throw new IllegalStateException(
                "AI Safety Guardrail: Cannot overwrite legal hearing date from unverified BLDI extraction."
            );
        }
        this.nextHearingDate = LocalDate.parse(field.getExtractedValue());
        touchUpdatedAt();
    }

    public String getCaseNumber() { return caseNumber; }
    public String getTitle() { return title; }
    public String getCourtName() { return courtName; }
    public String getPracticeArea() { return practiceArea; }
    public String getClientName() { return clientName; }
    public String getOpposingParty() { return opposingParty; }
    public String getStage() { return stage; }
    public LocalDate getNextHearingDate() { return nextHearingDate; }
    public UUID getAssignedAdvocateId() { return assignedAdvocateId; }
    public UUID getAssignedMuhuriId() { return assignedMuhuriId; }

    @Override
    public String describeDomainRole() {
        return "LegalCase (" + caseNumber + " @ " + courtName + ")";
    }

    @Override
    public String getAuditEntityType() {
        return "LEGAL_CASE";
    }

    @Override
    public String toAuditSummary() {
        return caseNumber + " — " + title + " [Stage=" + stage + ", NextDate=" + nextHearingDate + "]";
    }
}
