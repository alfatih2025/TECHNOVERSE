# TECHNOVERSE — Development Prompt

## Project context (mandatory for every phase)

You are contributing to **TECHNOVERSE**, an interactive engineering education platform with the tagline **“Explore. Build. Program. Innovate.”** Its purpose is to help beginners progress from electronics fundamentals to microcontroller programming, IoT, AIoT, and robotics through lessons, component references, virtual workspaces, and practical simulations.

The project already has earlier phases. Treat the current Git repository as the source of truth. The existing implementation may differ from the suggested architecture in the master brief; inspect it before changing anything.

### Existing product and technology direction

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React.
- State: React state/context for local concerns; Zustand where shared or complex state justifies it.
- 3D: Three.js, React Three Fiber, Drei (load only where required).
- Code editor: Monaco Editor; visual programming: Blockly.
- Backend planned for Phase 8: Supabase Auth, PostgreSQL, and Storage only where needed.
- Deployment target: Vercel.

Do not replace the project's existing package manager, framework, routing, styling system, or state architecture merely because you prefer another option. Preserve current working features and conventions.

### Product-wide quality requirements

1. Build real, working interactions. Do not substitute decorative controls, fake results, or placeholder screens for functionality.
2. Keep UI, domain logic, simulation engines, persistence, and data models separated.
3. Use strict TypeScript. Avoid `any`; define explicit types and validate data crossing system boundaries.
4. Design mobile-first. The experience must work on phones, tablets, and desktop computers; do not shrink a desktop workspace until it becomes unusable.
5. Optimize for modest devices and mobile browsers. Lazy-load heavy editors and 3D scenes, avoid unnecessary dependencies, and provide loading, empty, error, and unsupported states.
6. Keep the interface beginner-friendly. Explain technical errors in plain language and provide actionable next steps.
7. Respect accessibility: semantic controls, keyboard access, visible focus, labels, sufficient contrast, and reduced-motion support.
8. Never fabricate electrical specifications, pinouts, compiler support, physical accuracy, or datasheet facts.
9. Do not claim SPICE-level electronics simulation, full Arduino compilation, or physically accurate robotics simulation unless the relevant engine is actually integrated and verified.
10. Do not execute arbitrary user code in the main browser context. Treat user-provided code and imported project files as untrusted input.
11. Do not hardcode secrets. Never expose Supabase service-role credentials or other privileged keys in frontend code.
12. Add or update tests for important behavior. Run the checks available in this repository and report anything that could not be run.
13. Keep each phase limited to its stated scope. Do not start the next phase automatically.

### Required workflow before implementation

1. Inspect the repository, current branch, package manager, scripts, architecture, routes, existing components, stores, tests, and prior-phase implementation.
2. Review the existing code related to this phase and identify reusable components/contracts.
3. Produce a concise implementation plan and list any assumptions or conflicts with this prompt.
4. Implement incrementally. Do not overwrite existing files without reading them first.
5. Run type checks, lint, tests, and production build using the repository's actual scripts. Fix regressions caused by your changes.
6. Manually verify key flows at desktop and narrow mobile widths when browser tooling is available.
7. Update relevant documentation and report completed work, changed files, commands run, test results, limitations, and the exact next recommended phase.

### Git and collaboration rules

- Work in the existing repository and branch unless the user explicitly directs otherwise.
- Do not force-push, rewrite Git history, delete branches, or make destructive repository changes.
- Do not commit or push unless explicitly requested by the user.
- Keep the implementation compatible with work completed by other coding agents. Avoid broad refactors unrelated to this phase.
- If an interface contract must change, update its types, consumers, tests, and documentation in the same phase.

---
# PHASE 8 — USER SYSTEM, CLOUD PROJECTS, AND LEARNING PROGRESS

**Recommended agent: GitHub Copilot (Agent Mode)**  
**Role in this phase: full-stack feature developer for Supabase authentication, database policies, user profiles, cloud persistence, and local/demo compatibility.**

## 1. Mission

Add an optional user account and cloud persistence layer so learners can sign in, maintain a profile, save projects across devices, synchronize learning progress, and earn achievements. Preserve a useful **local demo/offline mode** so the platform remains explorable without an account or configured Supabase project.

Security and data ownership are core deliverables. A working login screen without database authorization and safe project ownership is not completion.

## 2. Scope and boundaries

### In scope

- Supabase client configuration using environment variables.
- Authentication flow and session management.
- User profile creation/update/read.
- PostgreSQL schema migrations for user-owned data.
- Row Level Security (RLS) policies and indexes.
- Cloud project create/read/update/delete and listing.
- Cloud learning progress and achievements.
- Local demo mode and clear sign-in/sync state.
- Safe migration/reconciliation path for existing local projects/progress.
- Loading, empty, error, retry, unauthorized, and offline states.

### Out of scope

- Admin dashboard or role management beyond minimum secure policies.
- Payments, subscriptions, public social sharing, or public project marketplace.
- Storing secrets, API credentials, or sensitive personal data in user project documents.
- Rewriting all existing phase features to depend on cloud services.

## 3. Environment and secret handling

Use the project's established environment convention. For Vite, public client configuration may use variables such as:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (or current Supabase publishable key naming supported by the configured SDK)

Only a public client key may be exposed in the browser. **Never place the Supabase service-role key, database password, or privileged secret in frontend code, `VITE_` variables, committed files, logs, or client bundles.**

Provide `.env.example` with placeholder values only. Validate missing configuration and allow local demo mode without crashing. Do not invent project credentials or claim cloud functionality works until connected to a real configured Supabase project.

## 4. Authentication UX

Implement the selected Supabase-supported sign-in method consistent with project configuration. At minimum, support the configured email-based sign-up/sign-in and sign-out flow. If email confirmation is enabled, show a useful confirmation state. Handle expired sessions, invalid credentials, network errors, password reset where configured, and loading states.

Requirements:

- Do not reveal whether an unrelated account exists through unnecessarily specific error messages.
- Keep session handling centralized.
- Protect account-specific routes/actions while allowing public learning content and local demo access.
- Provide a clear “Continue in demo mode” path.
- Do not block the Learning Center or labs behind authentication unless the product explicitly requires it.
- Do not log access tokens, passwords, or private project data.

## 5. Database model and migrations

Inspect the current app data types before designing the schema. Use migrations in source control; do not rely only on manual dashboard changes.

Suggested tables (adapt to actual architecture):

### `profiles`
- `id` UUID primary key referencing `auth.users(id)`.
- `username` or display name, optional avatar URL, created/updated timestamps.
- Only fields genuinely needed by the product.

### `projects`
- `id` UUID primary key.
- `user_id` UUID ownership reference.
- `project_name`, optional description, `project_type` (circuit/robot/code/combined as actually supported).
- `project_data` JSONB with a schema version.
- `created_at`, `updated_at`.

### `lesson_progress`
- id or composite key.
- `user_id`, `lesson_id`/stable lesson slug.
- status, completion timestamp, assessment result/attempt metadata only as needed.
- created/updated timestamps.

### `achievements`
- Stable achievement definition table or versioned application catalog.

### `user_achievements`
- `user_id`, achievement ID, earned timestamp, unique constraint preventing duplicate awards.

Add appropriate indexes for common user-scoped queries. Prefer stable IDs/lesson slugs so content updates do not orphan progress.

Use database constraints for ownership references, uniqueness, and valid status values where appropriate. Store project documents as versioned JSON and validate them in the application before write and after read.

## 6. Row Level Security and authorization

Enable RLS on every table containing user-owned data. Policies must ensure authenticated users can only select/insert/update/delete rows whose `user_id = auth.uid()` and can only modify their own profile. Define profile creation safely, avoiding privilege escalation.

- Do not rely on hidden UI controls for authorization.
- Do not create permissive `USING (true)` policies for private data.
- Do not allow clients to assign arbitrary `user_id` values.
- Use server-side/SQL functions only when justified and secure them explicitly.
- Test policies using separate user identities or the most realistic available local Supabase test setup.
- Document required SQL migrations and how to apply them.

## 7. Cloud project persistence and conflict behavior

Create a repository/service layer for cloud projects so UI components do not call Supabase directly. Support:

- List projects for current user.
- Create, rename/update, duplicate, delete, open.
- Save circuit data, robot assemblies, code, or combined project data according to actual Phase 4–7 schemas.
- Autosave with debounce only where reliable, plus visible save status and retry.
- Last-updated metadata and schema version.
- Explicit handling for offline writes and sync failures.

Avoid silent last-write-wins data loss. For the initial version, use an explicit simple conflict strategy: compare `updated_at`/revision, present a conflict message and allow the learner to reload or preserve a local copy. Document any remaining limitations.

## 8. Local demo mode and migration

The platform must continue to work when Supabase configuration is absent or the user is not signed in.

- Preserve existing local project and lesson progress behavior.
- Show whether data is stored locally or in the cloud.
- Do not silently delete local data after sign-in.
- Provide a user-confirmed import/merge flow to move selected local projects/progress to the signed-in account.
- Validate all data before cloud upload.
- Handle duplicate names/IDs safely and report skipped or failed items.
- Keep a local export/backup path where existing features support it.

## 9. Profiles, progress, and achievements

Create a minimal profile page with display name and account status. Learning progress should use stable lesson identifiers from Phase 2. Record completion and assessment outcomes consistently. Achievements must be awarded based on explicit rules and should not be duplicable by repeated client requests; enforce uniqueness and derive eligibility from trusted persisted progress as far as the architecture allows.

Do not invent a score or award an achievement merely because a visual button was clicked. Clearly explain what triggers each achievement.

## 10. Privacy and security UX

- Collect only information necessary to operate the product.
- Explain local versus cloud storage plainly.
- Provide sign-out and account-data handling information.
- Ensure private project details are not exposed in public URLs or logs.
- Avoid third-party analytics or tracking additions unless explicitly approved.
- Sanitize user-facing text and validate imported JSON.

## 11. Acceptance criteria

Phase 8 is complete only when:

- App boots in demo mode with no Supabase credentials.
- Configured Supabase sign-up/sign-in/sign-out works in the available test environment.
- Session state survives refresh securely through the supported Supabase client behavior.
- Profile data is tied to the authenticated user.
- Migrations create the documented tables, constraints, indexes, and RLS policies.
- One user cannot read or mutate another user's private projects/progress.
- Cloud projects can be created, listed, opened, updated, duplicated, and deleted by their owner.
- Existing local data is preserved, and import/merge is explicit and validated.
- Sync failure/offline/conflict states are visible and recoverable.
- No privileged key is present in frontend code or built assets.
- Tests cover auth state, repository behavior, RLS/ownership where feasible, validation, demo mode, and sync errors.
- Type check, lint, tests, and production build pass, or external Supabase setup limitations are clearly reported.

## 12. Final report and stop condition

Report environment variables, migration file names and apply instructions, tables/RLS policies, supported auth method, demo/offline behavior, project sync/conflict strategy, security tests, configuration limitations, changed files, and test results. **Stop after Phase 8. Do not start Phase 9.**
