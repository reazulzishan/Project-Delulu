package bd.nothighor.domain.base;

import bd.nothighor.security.AccessDeniedException;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * ABSTRACTION + ENCAPSULATION:
 * Abstract base class for every multi-tenant entity in Nothighor.
 * Encapsulates identity, tenant isolation (organizationId), and timestamps behind
 * private fields and enforces strict cross-chamber access boundaries.
 */
public abstract class BaseTenantEntity implements AuditableAction {
    private final UUID id;
    private final UUID organizationId;
    private final Instant createdAt;
    private Instant updatedAt;

    protected BaseTenantEntity(UUID id, UUID organizationId) {
        this.id = Objects.requireNonNull(id, "Entity id must not be null");
        this.organizationId = Objects.requireNonNull(organizationId, "organizationId (chamber tenant) must not be null");
        this.createdAt = Instant.now();
        this.updatedAt = this.createdAt;
    }

    public final UUID getId() {
        return id;
    }

    public final UUID getOrganizationId() {
        return organizationId;
    }

    public final Instant getCreatedAt() {
        return createdAt;
    }

    @Override
    public final Instant getLastModifiedAt() {
        return updatedAt;
    }

    protected final void touchUpdatedAt() {
        this.updatedAt = Instant.now();
    }

    /**
     * Enforces multi-tenant isolation (equivalent to PostgreSQL Row-Level Security).
     */
    public final void assertSameChamber(UUID requesterOrganizationId) {
        if (!this.organizationId.equals(requesterOrganizationId)) {
            throw new AccessDeniedException(
                "Cross-tenant isolation violation: entity belongs to another law chamber."
            );
        }
    }

    /**
     * Abstract hook implemented polymorphically by concrete domain subclasses.
     */
    public abstract String describeDomainRole();
}
