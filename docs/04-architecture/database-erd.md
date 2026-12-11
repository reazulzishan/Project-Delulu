# Nothighor — PostgreSQL Database ERD (LDMS + Practice Core + BLDI + Billing)

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ MEMBERSHIPS : has
    USERS ||--o{ MEMBERSHIPS : belongs_to
    ORGANIZATIONS ||--o{ CLIENTS : owns
    ORGANIZATIONS ||--o{ CASES : manages
    CLIENTS ||--o{ CASES : primary_client
    CASES ||--o{ HEARINGS : schedules
    CASES ||--o{ TASKS : tracks
    CASES ||--o{ ACTIVITY_LOGS : audits

    CASES ||--o{ DOCUMENTS : stores
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_FILES : stored_as
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_PAGES : extracts_pages
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_EXTRACTIONS : extracts_fields
    DOCUMENTS ||--o{ DOCUMENT_REVIEWS : reviewed_by
    DOCUMENTS ||--o{ DOCUMENT_PERMISSIONS : acl_overrides
    DOCUMENTS ||--o{ DOCUMENT_TAGS : tagged_with
    DOCUMENTS ||--o{ DOCUMENT_SHARES : shared_via
    DOCUMENTS ||--o{ DOCUMENT_AUDIT_LOGS : audited_by
    DOCUMENTS ||--o{ DOCUMENT_PROCESSING_JOBS : processed_by

    ORGANIZATIONS ||--o{ NOTIFICATIONS : delivers
    ORGANIZATIONS ||--o{ SUBSCRIPTIONS : billed_by
    PLANS ||--o{ SUBSCRIPTIONS : tier
    ORGANIZATIONS ||--o{ USAGE_METRICS : meters

    ORGANIZATIONS {
        uuid id PK
        text name
        text name_bn
        text slug UK
        text bar_association
        text district
        timestamptz created_at
    }
    USERS {
        uuid id PK
        text email UK
        text phone
        text password_hash
        text full_name
        text full_name_bn
        boolean mfa_enabled
        boolean is_active
    }
    MEMBERSHIPS {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        text role
        text status
    }
    CLIENTS {
        uuid id PK
        uuid organization_id FK
        text full_name
        text full_name_bn
        text phone
        text email
        text nid_number
        text address
    }
    CASES {
        uuid id PK
        uuid organization_id FK
        uuid client_id FK
        text case_number
        text title
        text court_name
        text case_type
        text opposing_party
        text status
        uuid assigned_lawyer_id FK
        uuid assigned_muhuri_id FK
        date next_hearing_date
    }
    DOCUMENTS {
        uuid id PK
        uuid organization_id FK
        uuid case_id FK
        uuid client_id FK
        text document_name
        text document_type
        text category
        uuid current_version_id
        text processing_status
        text review_status
        text lifecycle_status
        boolean is_restricted
        uuid created_by FK
        timestamptz archived_at
    }
    DOCUMENT_VERSIONS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        int version_number
        text storage_key
        text mime_type
        bigint file_size
        text checksum_sha256
        uuid uploaded_by FK
    }
    DOCUMENT_FILES {
        uuid id PK
        uuid organization_id FK
        uuid document_version_id FK
        text storage_key
        text checksum_sha256
        bigint file_size
        text malware_scan_status
    }
    DOCUMENT_PAGES {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid document_version_id FK
        int page_number
        text extracted_text
        real confidence_score
        jsonb embedding
    }
    DOCUMENT_EXTRACTIONS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid document_version_id FK
        text field_name
        text extracted_value
        int page_number
        jsonb bounding_box
        real confidence_score
        text model_version
        text review_status
        uuid reviewed_by FK
    }
    DOCUMENT_REVIEWS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid document_version_id FK
        uuid reviewer_id FK
        text decision
        text notes
    }
    DOCUMENT_PERMISSIONS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid user_id FK
        text role
        boolean can_view
        boolean can_download
        boolean can_edit
        boolean can_approve
        boolean can_delete
    }
    DOCUMENT_TAGS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        text tag
    }
    DOCUMENT_SHARES {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid shared_with_user_id FK
        text share_token_hash
        timestamptz expires_at
        timestamptz revoked_at
    }
    DOCUMENT_AUDIT_LOGS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid actor_id FK
        text action
        jsonb metadata_json
        timestamptz created_at
    }
    DOCUMENT_PROCESSING_JOBS {
        uuid id PK
        uuid organization_id FK
        uuid document_id FK
        uuid document_version_id FK
        text celery_task_id
        text job_type
        text status
        text error_message
    }
    TASKS {
        uuid id PK
        uuid organization_id FK
        uuid case_id FK
        uuid document_id FK
        text title
        text status
        text priority
        date due_date
        uuid assigned_to_id FK
    }
    HEARINGS {
        uuid id PK
        uuid organization_id FK
        uuid case_id FK
        date hearing_date
        text court_room
        text purpose
        text outcome_notes
        date next_date
        text status
    }
    ACTIVITY_LOGS {
        uuid id PK
        uuid organization_id FK
        uuid case_id FK
        uuid actor_id FK
        text action
        text entity_type
        uuid entity_id
        jsonb details
        timestamptz created_at
    }
```
