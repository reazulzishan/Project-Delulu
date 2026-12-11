package bd.nothighor.repository;

import bd.nothighor.domain.base.BaseTenantEntity;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * ENCAPSULATION + POLYMORPHISM:
 * Thread-safe multi-tenant repository enforcing strict organizationId isolation.
 * Cross-tenant lookups return Optional.empty() / zero leakage, mirroring PostgreSQL RLS.
 */
public final class IsolatedMemoryRepository<T extends BaseTenantEntity> implements TenantRepository<T> {
    private final Map<UUID, T> store = new ConcurrentHashMap<>();

    @Override
    public T save(T entity) {
        store.put(entity.getId(), entity);
        return entity;
    }

    @Override
    public Optional<T> findByIdScoped(UUID organizationId, UUID entityId) {
        T found = store.get(entityId);
        if (found == null) {
            return Optional.empty();
        }
        // Strict tenant check: Organization A can NEVER read Organization B's entity
        if (!found.getOrganizationId().equals(organizationId)) {
            return Optional.empty();
        }
        return Optional.of(found);
    }

    @Override
    public List<T> findAllForChamber(UUID organizationId) {
        return store.values().stream()
            .filter(e -> e.getOrganizationId().equals(organizationId))
            .collect(Collectors.toUnmodifiableList());
    }

    @Override
    public long countForChamber(UUID organizationId) {
        return store.values().stream()
            .filter(e -> e.getOrganizationId().equals(organizationId))
            .count();
    }
}
