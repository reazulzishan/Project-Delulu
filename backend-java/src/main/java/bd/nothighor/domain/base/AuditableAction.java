package bd.nothighor.domain.base;

import java.time.Instant;

/**
 * ABSTRACTION: Contract for domain entities and operations that produce
 * immutable chamber audit trail summaries.
 */
public interface AuditableAction {
    String getAuditEntityType();
    String toAuditSummary();
    Instant getLastModifiedAt();
}
