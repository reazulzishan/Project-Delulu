package bd.nothighor.domain.member;

import bd.nothighor.domain.base.BaseTenantEntity;
import bd.nothighor.domain.document.LegalDocument;
import java.util.Objects;
import java.util.UUID;

/**
 * ABSTRACTION + INHERITANCE + ENCAPSULATION:
 * Abstract base participant in a Bangladesh law chamber workspace.
 * Concrete roles (ChamberAdmin, Advocate, Muhuri, AuthorizedClient) extend this class
 * and polymorphically override permission and dashboard behaviors.
 */
public abstract class ChamberParticipant extends BaseTenantEntity {
    private final String fullName;
    private final String email;
    private final RoleType roleType;
    private boolean active;

    protected ChamberParticipant(
            UUID id,
            UUID organizationId,
            String fullName,
            String email,
            RoleType roleType) {
        super(id, organizationId);
        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("Participant fullName cannot be blank");
        }
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Valid email is required");
        }
        this.fullName = fullName.trim();
        this.email = email.trim().toLowerCase();
        this.roleType = Objects.requireNonNull(roleType);
        this.active = true;
    }

    public final String getFullName() {
        return fullName;
    }

    public final String getEmail() {
        return email;
    }

    public final RoleType getRoleType() {
        return roleType;
    }

    public final boolean isActive() {
        return active;
    }

    public final void setActive(boolean active) {
        this.active = active;
        touchUpdatedAt();
    }

    protected final boolean belongsToSameActiveChamber(BaseTenantEntity target) {
        return this.active && this.getOrganizationId().equals(target.getOrganizationId());
    }

    // POLYMORPHISM: Every subclass defines its exact legal operational capabilities
    public abstract boolean canApproveDocument(LegalDocument document);
    public abstract boolean canDeleteRestrictedDocument(LegalDocument document);
    public abstract boolean canViewDocument(LegalDocument document);
    public abstract boolean canUpdateCourtDates();
    public abstract String getWorkspaceTitleBn();

    @Override
    public String getAuditEntityType() {
        return "CHAMBER_PARTICIPANT";
    }

    @Override
    public String toAuditSummary() {
        return roleType.name() + " " + fullName + " <" + email + ">";
    }
}
