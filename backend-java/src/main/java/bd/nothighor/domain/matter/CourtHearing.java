package bd.nothighor.domain.matter;

import bd.nothighor.domain.base.BaseTenantEntity;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * ENCAPSULATION:
 * Daily Cause List / Court Date Tracker entry managed by Muhuris and Advocates.
 */
public final class CourtHearing extends BaseTenantEntity {
    private final UUID caseId;
    private final String caseNumber;
    private final String courtName;
    private final String courtRoom;
    private final LocalDate hearingDate;
    private final String purpose;
    private String outcomeNote;

    public CourtHearing(
            UUID id,
            UUID organizationId,
            UUID caseId,
            String caseNumber,
            String courtName,
            String courtRoom,
            LocalDate hearingDate,
            String purpose,
            String outcomeNote) {
        super(id, organizationId);
        this.caseId = Objects.requireNonNull(caseId);
        this.caseNumber = Objects.requireNonNull(caseNumber);
        this.courtName = Objects.requireNonNull(courtName);
        this.courtRoom = courtRoom == null ? "Room 402" : courtRoom;
        this.hearingDate = Objects.requireNonNull(hearingDate);
        this.purpose = Objects.requireNonNull(purpose);
        this.outcomeNote = outcomeNote == null ? "" : outcomeNote;
    }

    public UUID getCaseId() { return caseId; }
    public String getCaseNumber() { return caseNumber; }
    public String getCourtName() { return courtName; }
    public String getCourtRoom() { return courtRoom; }
    public LocalDate getHearingDate() { return hearingDate; }
    public String getPurpose() { return purpose; }
    public String getOutcomeNote() { return outcomeNote; }

    @Override
    public String describeDomainRole() {
        return "CourtHearing (" + caseNumber + " on " + hearingDate + ")";
    }

    @Override
    public String getAuditEntityType() {
        return "COURT_HEARING";
    }

    @Override
    public String toAuditSummary() {
        return caseNumber + " hearing on " + hearingDate + " (" + purpose + ")";
    }
}
