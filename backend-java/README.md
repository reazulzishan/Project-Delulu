# Nothighor Java Backend — 4 Fundamental Pillars of OOP

Nothighor's backend engine (`backend-java/`) is written in pure, modern **Java** and enforces multi-tenant LegalTech operations across **all 4 Fundamental Pillars of Object-Oriented Programming**:

## 1. Encapsulation (`এনক্যাপসুলেশন`)
- **`BaseTenantEntity`**, **`LegalDocument`**, **`DocumentVersion`**, **`ExtractedField`**, **`LegalCase`**, **`AuditLogEntry`**, and **`JwtAuthGuard`** keep every state field strictly `private` / `private final`.
- **Defensive Unmodifiable Views**: `LegalDocument.getVersions()` and `getExtractions()` return `Collections.unmodifiableList(...)` so callers can never mutate version history or bypass SHA-256 checksum validation.
- **3 Independent LDMS Statuses**: `ProcessingStatus`, `ReviewStatus`, and `LifecycleStatus` are encapsulated separately and transition only through validated domain methods (`recordBldiExtractions`, `reviewDocument`, `archiveDocument`).
- **AI Safety Guardrail**: `LegalCase.syncHearingDateFromAiExtraction(...)` throws `IllegalStateException` if an AI-extracted date has not been explicitly marked `ReviewStatus.VERIFIED` by a human Advocate.

## 2. Abstraction (`অ্যাবস্ট্রাকশন`)
- **`AuditableAction`** (`interface`): Uniform contract for immutable chamber audit entries.
- **`TenantRepository<T extends BaseTenantEntity>`** (`interface`): Multi-tenant storage contract hiding underlying persistence details while enforcing `organizationId` (Row-Level Security equivalent) scoping.
- **`BldiDocumentProcessor`** (`interface`): Strategy contract hiding OCR/entity extraction internals behind `supports(doc)` and `extractEntities(doc)`.
- **`BaseTenantEntity`**, **`ChamberParticipant`**, and **`LegalDocument`** (`abstract class`es): Abstract domain foundations defining shared contracts for concrete roles and Bangladeshi legal documents.

## 3. Inheritance (`ইনহেরিট্যান্স`)
- **Chamber Participant Hierarchy**:
  - `BaseTenantEntity` → `ChamberParticipant` → **`ChamberAdmin`**, **`Advocate`**, **`Muhuri`**, **`AuthorizedClient`**
- **Bangladeshi Legal Document Hierarchy**:
  - `BaseTenantEntity` → `LegalDocument` → **`LandDeedDocument`** (Saf Kabala / RS-BS Khatian / Dag), **`CourtOrderDocument`** (Order Sheet & Next Date), **`PleadingDocument`** (Plaint / Written Statement / s.138 Notice)

## 4. Polymorphism (`পলিমরফিজম`)
- **Runtime Polymorphism (Method Overriding & Dynamic Dispatch)**:
  - `participant.canApproveDocument(doc)`, `canViewDocument(doc)`, `canDeleteRestrictedDocument(doc)`, and `getWorkspaceTitleBn()` dispatch dynamically at runtime based on whether the actor is a `ChamberAdmin`, `Advocate`, `Muhuri`, or `AuthorizedClient`.
  - `document.buildStatutoryCitationBadge()` dispatches dynamically across `LandDeedDocument`, `CourtOrderDocument`, and `PleadingDocument`.
  - `List<BldiDocumentProcessor>` dispatches OCR entity extraction dynamically across `LandDeedBldiProcessor`, `CourtOrderBldiProcessor`, and `PleadingBldiProcessor`.
- **Compile-Time Polymorphism (Method Overloading)**:
  - `ChamberWorkspaceService.smartSearch(actor, query)`
  - `ChamberWorkspaceService.smartSearch(actor, query, categoryFilter)`
  - `ChamberWorkspaceService.smartSearch(actor, query, categoryFilter, verifiedOnly)`

## Quick Run & Test Commands

```bash
# Run automated 4-Pillar OOP + Security & Tenant Isolation Test Suite
./backend-java/test.sh

# Start live Java REST API Server on http://localhost:8080
export JAVA_JWT_SECRET="$(openssl rand -base64 48)"
./backend-java/run.sh
```

### Key Live Endpoints (`http://localhost:8080`)
- `GET /api/v1/health` — Live Java runtime & 4-pillar OOP engine status
- `GET /api/v1/oop-architecture` — Public JSON manifest of all 4 OOP pillars and class hierarchies (no credentials)
- `GET /api/v1/cases` — Multi-tenant isolated cases
- `GET /api/v1/documents` — Polymorphic LDMS documents filtered by caller role
- `GET /api/v1/hearings/cause-list` — Chamber daily cause list
- `GET /api/v1/search?q=ধানমন্ডি` — Overloaded bilingual Bangla/English smart search
- `GET /api/v1/audit-logs` — Immutable append-only chamber audit trail

The Java workspace endpoints require a Bearer token signed with the configured `JAVA_JWT_SECRET`. The standalone Java backend does not currently exchange Supabase Auth sessions for workspace tokens; unauthenticated requests are rejected rather than assigned a demo identity.
