# Nothighor — Database Audit

**Audit Date:** 2026-12-11

## Provider
Supabase-hosted PostgreSQL is the live web database.

## Core Tenant Schema
The database establishes organization-level isolation with:
- Organizations and memberships
- Profiles
- Clients and client communications
- Cases, parties, assignments, events, notes, and status history
- Documents, versions, tags, reviews, shares, permissions, extraction, and processing jobs
- Tasks and hearing/cause-list records
- Notifications and audit/activity logs

## Migrations
The additive migrations under `supabase/migrations/` cover:
- Core MuhuriOS schema
- RLS policies and RPC functions
- Storage configuration and seeds
- Identity, clients, and case extensions
- LDMS, tasks, collaboration, AI, audit, and finance extensions
- Hardened RLS, triggers, and indexes

Existing migrations must remain additive. Production migrations require review for RLS coverage, indexes, constraints, and backfill behavior before deployment.

## Integrity and Isolation
- Tenant ownership is recorded through `organization_id`.
- Foreign keys connect clients and cases to organizations and one another.
- Soft deletion is used for selected operational records.
- RLS policies and RPC helpers are intended to prevent cross-chamber access.
- Private document storage is separate from public marketing assets.

## Performance and Security Follow-up
- The live Supabase project has previously reported additional foreign-key index opportunities.
- New relational tables should add indexes for tenant and join columns.
- Search, list, and detail endpoints must continue using bounded queries and organization filters.
- `pgvector` support is present but should only be used for a real semantic-search workload.

