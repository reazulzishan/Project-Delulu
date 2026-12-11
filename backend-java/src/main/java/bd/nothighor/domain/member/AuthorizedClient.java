package bd.nothighor.domain.member;

import bd.nothighor.domain.document.LegalDocument;
import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * External client granted strictly scoped read-only access to explicitly shared documents.
 */
public final class AuthorizedClient extends ChamberParticipant {
    public AuthorizedClient(UUID id, UUID organizationId, String fullName, String email) {
        super(id, organizationId, fullName, email, RoleType.CLIENT);
    }

    @Override
    public boolean canApproveDocument(LegalDocument document) {
        return false;
    }

    @Override
    public boolean canDeleteRestrictedDocument(LegalDocument document) {
        return false;
    }

    @Override
    public boolean canViewDocument(LegalDocument document) {
        return belongsToSameActiveChamber(document) && document.isSharedWithClient(this.getId());
    }

    @Override
    public boolean canUpdateCourtDates() {
        return false;
    }

    @Override
    public String getWorkspaceTitleBn() {
        return "অনুমোদিত মক্কেল পোর্টাল";
    }

    @Override
    public String describeDomainRole() {
        return "Authorized Client — strictly read-only access to explicitly shared documents";
    }
}
