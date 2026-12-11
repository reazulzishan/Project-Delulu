package bd.nothighor.repository;

import bd.nothighor.domain.base.BaseTenantEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * ABSTRACTION:
 * Generic multi-tenant repository contract requiring every read/list query
 * to be explicitly scoped by chamber organizationId (RLS-equivalent isolation).
 */
public interface TenantRepository<T extends BaseTenantEntity> {
    T save(T entity);
    Optional<T> findByIdScoped(UUID organizationId, UUID entityId);
    List<T> findAllForChamber(UUID organizationId);
    long countForChamber(UUID organizationId);
}
