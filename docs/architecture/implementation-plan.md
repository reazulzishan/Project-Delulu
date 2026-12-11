# Nothighor — Case, Client, and LDMS Implementation Plan

**Plan Date:** 2026-12-11

## Implemented Modules

### Client Management
- Client registration and search
- English and Bangla names
- Individual, corporate, and government client types
- NID, contact, address, and notes fields
- Client detail view with linked cases
- Communication history
- Archive/delete workflow

### Case Management
- Case registration and search
- Bangladesh court and case-type fields
- Client, opposing party, assigned lawyer, assigned muhuri, and hearing metadata
- Case detail workspace
- Parties, timeline, events, status history, notes, and tasks
- Hearings/cause-list support

### Legal Document Management
- Private document upload
- Case and client association
- Categories and document types
- Document tags
- Current versions and version history
- SHA-256 integrity metadata
- Review and lifecycle statuses
- Restricted-document handling
- Expiring document shares and download URLs
- OCR and document-intelligence processing hooks

## Architecture
- Supabase remains the live web database and auth platform.
- RLS is the tenant isolation boundary.
- Private Supabase Storage is used for legal documents.
- The Next.js UI uses TanStack Query and a typed Supabase-compatible adapter.
- Legacy Python and Java implementations remain available but are not the browser's tenant-truth source.

## Phase Completion
1. Audit existing application and database: complete
2. Add additive client/case/document schema: complete
3. Harden RLS and storage: complete
4. Build authenticated web workflows: complete
5. Integrate hearing, task, and AI workflows: complete as initial modules
6. Add production migration verification: pending deployment
7. Add browser role/tenant integration tests: pending
8. Complete future mobile client: pending

## Approval Required
The following items require explicit production approval before deployment:
- Applying migrations to a remote production project
- Changing storage bucket settings or retention
- Enabling external SMS, WhatsApp, payment, or email providers
- Changing existing role names or permissions
- Destructive document or client deletion

