package bd.nothighor.domain.member;

import bd.nothighor.domain.document.LegalDocument;
import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * Enrolled Advocate authorized to review and mark LDMS documents VERIFIED or NEEDS_CORRECTION.
 */
public final class Advocate extends ChamberParticipant {
    private final String barCouncilEnrollmentNo;
    private final String courtDivision;

    public Advocate(
            UUID id,
            UUID organizationId,
            String fullName,
            String email,
            String barCouncilEnrollmentNo,
            String courtDivision) {
        super(id, organizationId, fullName, email, RoleType.ADVOCATE);
        this.barCouncilEnrollmentNo = barCouncilEnrollmentNo == null ? "BBC-2016-0412" : barCouncilEnrollmentNo;
        this.courtDivision = courtDivision == null ? "Supreme Court & Dhaka Judge Court" : courtDivision;
    }

    public String getBarCouncilEnrollmentNo() {
        return barCouncilEnrollmentNo;
    }

    public String getCourtDivision() {
        return courtDivision;
    }

    @Override
    public boolean canApproveDocument(LegalDocument document) {
        return belongsToSameActiveChamber(document);
    }

    @Override
    public boolean canDeleteRestrictedDocument(LegalDocument document) {
        return belongsToSameActiveChamber(document);
    }

    @Override
    public boolean canViewDocument(LegalDocument document) {
        return belongsToSameActiveChamber(document);
    }

    @Override
    public boolean canUpdateCourtDates() {
        return isActive();
    }

    @Override
    public String getWorkspaceTitleBn() {
        return "অ্যাডভোকেট ওয়ার্কস্পেস";
    }

    @Override
    public String describeDomainRole() {
        return "Advocate (" + barCouncilEnrollmentNo + ", " + courtDivision + ") — legal review & LDMS verification";
    }
}
