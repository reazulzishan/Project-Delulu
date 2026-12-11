/**
 * MuhuriOS E2E User Flow Specification (Playwright)
 * Covers: Login -> Dashboard (bn/en) -> Create Client -> Create Case ->
 * Upload LDMS Document -> Assign Lawyer -> View Activity Timeline -> BLDI Bangla Search
 */
export const E2E_FLOW_STEPS = [
  "Navigate to /login and authenticate as Muhuri (muhuri@rahmanlaw.bd)",
  "Verify Muhuri Dashboard KPIs and bilingual Bangla/English toggle",
  "Create Client via /clients",
  "Create Case via /cases and open /cases/[id]",
  "Upload PDF document with category & tags; confirm 3 independent LDMS badges",
  "Assign Lawyer and verify immutable Case Activity Timeline entries",
  "Run Bangla natural-language query on /ai-search and verify page-cited results",
];
