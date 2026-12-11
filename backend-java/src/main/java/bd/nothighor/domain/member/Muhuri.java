package bd.nothighor.domain.member;

import bd.nothighor.domain.document.LegalDocument;
import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * Muhuri (মুহুরি / Legal Clerk) managing daily court filings, cause lists, scan uploads,
 * and post-hearing next-date updates. Explicitly prevented from approving or deleting
 * Advocate-restricted documents.
 */
public final class Muhuri extends ChamberParticipant {
    private final String assignedCourtComplex;

    public Muhuri(UUID id, UUID organizationId, String fullName, String email, String assignedCourtComplex) {
        super(id, organizationId, fullName, email, RoleType.MUHURI);
        this.assignedCourtComplex = assignedCourtComplex == null ? "Dhaka District Judge Court" : assignedCourtComplex;
    }

    public String getAssignedCourtComplex() {
        return assignedCourtComplex;
    }

    @Override
    public boolean canApproveDocument(LegalDocument document) {
        // Mandatory Security Guardrail: A Muhuri cannot mark legal drafts VERIFIED
        return false;
    }

    @Override
    public boolean canDeleteRestrictedDocument(LegalDocument document) {
        return false;
    }

    @Override
    public boolean canViewDocument(LegalDocument document) {
        return belongsToSameActiveChamber(document) && !document.isAdvocateRestricted();
    }

    @Override
    public boolean canUpdateCourtDates() {
        return isActive();
    }

    @Override
    public String getWorkspaceTitleBn() {
        return "মুহুরি ডেইলি কোর্ট ওয়ার্কস্পেস";
    }

    @Override
    public String describeDomainRole() {
        return "Muhuri (" + assignedCourtComplex + ") — daily cause list, filings & LDMS uploads";
    }
}
