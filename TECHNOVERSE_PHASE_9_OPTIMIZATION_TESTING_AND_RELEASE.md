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
# PHASE 9 — OPTIMIZATION, QUALITY ASSURANCE, AND RELEASE PREPARATION

**Recommended agent: OpenAI Codex**  
**Role in this phase: release lead for cross-feature integration, performance profiling, accessibility, security review, testing, and production build readiness.**

## 1. Mission

Prepare TECHNOVERSE as a reliable production release candidate. Audit and improve the complete application across earlier phases: Learning Center, Component Library, Virtual Electronics Lab, Programming Lab, 3D Robotics Laboratory, Robotics Simulation, authentication, cloud projects, and local demo mode.

This phase is not a license for a visual redesign or broad rewrite. Prioritize measurable reliability, performance, security, accessibility, and cross-device consistency while preserving the established architecture and working product behavior.

## 2. Scope

### In scope

- Repository-wide integration audit.
- TypeScript, lint, unit, integration, and end-to-end test review.
- Responsive testing on representative mobile, tablet, and desktop viewports.
- Performance profiling and bundle analysis.
- Lazy-loading and asset optimization.
- Accessibility review and remediation.
- Security and dependency review.
- Simulation correctness regression checks.
- Error, loading, empty, and offline state review.
- Production build and Vercel deployment preparation.
- Release notes, known limitations, and deployment checklist.

### Out of scope

- Large new product features.
- Replacing the tech stack without evidence of necessity.
- Claiming production readiness while critical issues remain.
- Deploying to production, changing DNS, or modifying live infrastructure without explicit user authorization.
- Removing user data, resetting databases, or applying destructive migrations without explicit approval and backup plan.

## 3. Phase-by-phase integration audit

Inspect the actual repository and verify end-to-end compatibility:

1. **Phase 1 — Foundation:** routing, navigation, shared design system, responsive shell, application startup.
2. **Phase 2 — Learning Center:** lesson navigation, search/filter, progress behavior, quiz/assessment feedback.
3. **Phase 3 — Component Library:** catalog data, search/filter, component details, pinout and datasheet links, simulation support labels.
4. **Phase 4 — Virtual Electronics Lab:** circuit model, visual wires, breadboard connectivity, validation, supported simulation, save/load.
5. **Phase 5 — Programming Lab:** Blockly/code behavior, controlled execution adapter, execution limits, Serial Monitor, hardware integration.
6. **Phase 6 — 3D Robotics Laboratory:** model loading, selection/transforms, snapping, assembly hierarchy, save/load.
7. **Phase 7 — Robotics Simulation:** kinematics, sensors, run/pause/step/reset, program integration, truthful fidelity labels.
8. **Phase 8 — User System:** demo mode, authentication, RLS, cloud project CRUD, local/cloud sync and conflict behavior.

Fix broken integration contracts and regression bugs. Do not hide unsupported capabilities; expose them clearly.

## 4. Test strategy

Use existing test tools first. Add dependencies only when there is a clear gap and compatibility has been verified.

### Unit tests

Cover domain logic that can be tested without a browser:

- Circuit topology and validation.
- Breadboard net mapping.
- Circuit serialization/import validation.
- Supported programming instructions and execution limits.
- Blockly block-to-program/code mapping.
- Robot assembly transforms and snapping compatibility.
- Differential-drive kinematics and sensor models.
- Project document versioning and validation.
- Local/cloud repository behavior and conflict handling.

### Integration tests

Test critical feature boundaries:

- Component Library definitions consumed by circuit editor.
- Circuit simulator consumed by Programming Lab.
- Robot assembly document consumed by Robotics Simulation.
- Program adapter controls robot actuators and reads sensors.
- Authenticated repository operations respect user session.
- Demo mode works without Supabase configuration.

### End-to-end smoke flows

At minimum, automate or manually verify:

1. Open Learning Center, open a lesson, complete an exercise, and observe progress.
2. Search for a component and inspect its details/pinout/datasheet reference.
3. Create a simple supported LED circuit, validate it, run it, save it, and reopen it.
4. Open Programming Lab, load a supported example, run it against the supported virtual circuit, and observe genuine serial output.
5. Assemble a supported 2WD robot, save it, open it in Robotics Simulation, and verify motion.
6. Run a supported sensor-to-actuator robot program.
7. Use local demo mode without backend configuration.
8. When Supabase is configured, authenticate and verify that one account cannot access another account's private project data.

If browser automation is unavailable, record the exact manual test steps and observed outcomes; do not claim an automated test was run.

## 5. Performance and bundle optimization

Measure before optimizing. Record build output and representative runtime findings.

Priorities:

- Lazy-load Virtual Electronics Lab, Monaco, Blockly, Three.js, and heavy 3D assets where appropriate.
- Avoid loading both Monaco and Blockly when only one editor mode is active.
- Split feature chunks and prevent large 3D packages from inflating initial route loads.
- Optimize images and glTF assets; use compressed textures only when supported and tested.
- Reuse geometry/materials and dispose of Three.js resources on unmount.
- Avoid excessive React rerenders in canvas/editor/simulation loops.
- Use bounded simulation event/telemetry histories.
- Prevent memory leaks from listeners, animation loops, workers, and subscriptions.
- Provide adaptive 3D quality settings for low-power devices and reduced-motion users.

Measure Core Web Vitals where realistic. Use these field targets as guidance, not fabricated pass claims: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 on representative conditions. Record test conditions, device/network profile, and whether a value is lab or field data. Set an initial JavaScript budget based on the actual baseline; keep heavy optional editor/3D chunks out of the initial landing-page payload.

Do not optimize by removing essential functionality or reducing readability.

## 6. Responsive and cross-browser review

Review at representative widths, including approximately:

- Small phone: 320–360 px.
- Typical phone: 375–430 px.
- Tablet: 768–1024 px.
- Laptop/desktop: 1280 px and above.

Check navigation, lesson readability, component detail panels, circuit editing, code editor, 3D manipulation, simulation telemetry, dialogs, and account forms. Confirm that mobile drawers do not cover critical controls and that touch targets are usable.

Test current supported browsers available in the development environment. Document unavailable browser/device coverage rather than guessing.

## 7. Accessibility review

Target WCAG 2.2 AA practices where applicable:

- Semantic headings, landmarks, buttons, and form labels.
- Keyboard navigation and visible focus.
- Accessible names for icon-only controls.
- Sufficient text and control contrast.
- Error messages associated with fields and announced when appropriate.
- No color-only status indicators.
- Reduced-motion support.
- Reasonable focus management in dialogs/drawers.
- Alternative non-3D textual information for important component/robot data.

Complex canvas interactions may have limitations; document them and provide accessible property lists or alternative controls where practical.

## 8. Security review

- Search for accidentally committed secrets, tokens, and privileged keys.
- Confirm Supabase service-role/database credentials are not exposed in client bundles.
- Review RLS policies and user ownership enforcement.
- Validate imported circuit, code, and robot JSON with size/count limits.
- Confirm arbitrary user code is not executed unsafely.
- Review XSS risks in user-generated lesson notes/project names/descriptions.
- Review dependency vulnerabilities using available package-manager tooling.
- Check external links and safe navigation behavior.
- Ensure logs do not expose passwords, access tokens, or private project content.

Do not automatically upgrade all dependencies to latest versions. Review compatibility and breaking changes. Apply focused updates and rerun regression tests.

## 9. Reliability and error handling

Verify:

- Loading, empty, unsupported, error, and retry states exist for important features.
- A failed simulation does not leave the UI stuck in running state.
- Reset/stop cleans up timers, animation loops, and subscriptions.
- A malformed import does not crash the whole app.
- Offline/cloud failures do not silently erase local work.
- Save status is accurate and errors are visible.
- Route changes clean up editors, canvases, workers, and Three.js resources.

## 10. Release preparation

- Verify production environment variable names and `.env.example` placeholders.
- Verify the Vercel build command, output directory, SPA route fallback behavior, and deployment configuration as applicable.
- Confirm no secrets are committed.
- Confirm database migrations are documented and have a safe apply/backup procedure.
- Add/update README with setup, local development, tests, environment setup, architecture overview, and known limitations.
- Create a concise release checklist and release notes.
- Do not deploy or modify production resources without explicit user approval.

## 11. Acceptance criteria

Phase 9 is complete only when:

- All prior phases have been audited and critical cross-feature failures are resolved.
- Type check, lint, test suite, and production build pass, or remaining pre-existing/environmental failures are clearly identified.
- The critical end-to-end flows have documented pass/fail results.
- Circuit and robotics simulations have regression coverage for their claimed capabilities.
- No unsafe arbitrary code execution path is present.
- Supabase RLS and frontend secret exposure have been reviewed.
- Major phone/tablet/desktop layouts are usable.
- Heavy editors and 3D assets are not unnecessarily loaded on the initial route.
- Accessibility issues with significant user impact are fixed or documented with alternatives.
- Performance results are measured and reported with conditions; no fabricated metrics.
- README, environment example, migrations instructions, known limitations, and deployment checklist are current.
- The app produces a valid production build ready for user-reviewed deployment.

## 12. Final report and stop condition

Provide an executive summary; phase-by-phase audit; key fixes; performance measurements and test conditions; accessibility/security findings; commands run and results; remaining risks; deployment steps; environment variables; and a final go/no-go recommendation. **Do not deploy or modify production infrastructure unless separately authorized. Stop after Phase 9.**
