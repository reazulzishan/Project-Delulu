package bd.nothighor.domain.matter;

import bd.nothighor.domain.base.BaseTenantEntity;
import java.util.Objects;
import java.util.UUID;

/**
 * ENCAPSULATION:
 * Strictly immutable, append-only chamber audit record (no mutator methods exist).
 */
public final class AuditLogEntry extends BaseTenantEntity {
    private final UUID actorId;
    private final String actorName;
    private final String action;
    private final String entityType;
    private final String summary;

    public AuditLogEntry(
            UUID organizationId,
            UUID actorId,
            String actorName,
            String action,
            String entityType,
            String summary) {
        super(UUID.randomUUID(), organizationId);
        this.actorId = Objects.requireNonNull(actorId);
        this.actorName = Objects.requireNonNull(actorName);
        this.action = Objects.requireNonNull(action);
        this.entityType = Objects.requireNonNull(entityType);
        this.summary = Objects.requireNonNull(summary);
    }

    public UUID getActorId() { return actorId; }
    public String getActorName() { return actorName; }
    public String getAction() { return action; }
    public String getEntityType() { return entityType; }
    public String getSummary() { return summary; }

    @Override
    public String describeDomainRole() {
        return "AuditLogEntry (" + action + ")";
    }

    @Override
    public String getAuditEntityType() {
        return "AUDIT_LOG";
    }

    @Override
    public String toAuditSummary() {
        return action + " by " + actorName + ": " + summary;
    }
}
