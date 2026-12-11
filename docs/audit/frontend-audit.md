# Nothighor — Frontend Audit

**Audit Date:** 2026-12-11

## Stack
- Next.js 15 App Router
- React 19 and TypeScript
- Tailwind CSS
- TanStack Query
- React Hook Form and Zod
- Supabase JavaScript client
- Lucide React and Framer Motion

## Routing and Layout
- Marketing routes remain under `apps/web/src/app`.
- Authenticated operations are available at `/dashboard`, `/clients`, `/cases`, `/cases/[id]`, `/documents`, `/cause-list`, `/ai-search`, and `/settings`.
- `AppShell` provides the shared authenticated navigation and workspace UI.
- The application includes bilingual content infrastructure for English and Bangla.

## Data Access
- The web application uses a Supabase-native adapter in `apps/web/src/lib/api.ts`.
- TanStack Query manages server-state caching and invalidation.
- Supabase Auth and organization membership are handled by `apps/web/src/lib/auth.tsx`.
- Generated database types exist in `apps/web/src/types/database.types.ts`.

## Findings
- Production build passes all 23 routes.
- The primary implementation is complete for client, case, and document workflows.
- The adapter is currently a central compatibility layer. Feature-specific repositories already exist for cases and documents and should be extended instead of adding more direct query logic to pages.
- Public and authenticated routes must retain explicit role and organization checks; RLS remains the database enforcement layer.

