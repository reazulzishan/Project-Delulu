package bd.nothighor.domain.member;

import bd.nothighor.domain.document.LegalDocument;
import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * Managing Partner / Chamber Administrator with full governance over their chamber.
 */
public final class ChamberAdmin extends ChamberParticipant {
    private final String barAssociationDistrict;

    public ChamberAdmin(UUID id, UUID organizationId, String fullName, String email, String barAssociationDistrict) {
        super(id, organizationId, fullName, email, RoleType.CHAMBER_ADMIN);
        this.barAssociationDistrict = barAssociationDistrict == null ? "Dhaka" : barAssociationDistrict;
    }

    public String getBarAssociationDistrict() {
        return barAssociationDistrict;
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
        return "চেম্বার অ্যাডমিন ওয়ার্কস্পেস";
    }

    @Override
    public String describeDomainRole() {
        return "Chamber Administrator (" + barAssociationDistrict + " Bar) — full RBAC, billing & audit governance";
    }
}
