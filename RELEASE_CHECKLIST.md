# Release preparation checklist

## Verified in this workspace

- [x] `npm run check` — TypeScript passes.
- [x] `npm test` — 6 domain tests pass.
- [x] `npm run build` — production bundle succeeds.
- [x] `npm audit` — 0 known dependency vulnerabilities after updating the test runner.
- [x] Electronics, 3D assembly, and simulation routes are lazy-loaded; the Three.js scene is loaded separately.
- [x] No backend environment variables or secrets are required by the implemented features.
- [x] JSON imports have schema/count/size checks in their corresponding editors.
- [x] Reduced-motion handling remains in the shared stylesheet; canvas features provide non-canvas controls and text summaries.

## Before a production release

- [ ] Implement and audit Phases 2, 3, 5, and 8; then verify all cross-feature contracts and account/data access controls.
- [ ] Replace the Phase 4 provisional component definitions with canonical Phase 3 metadata and implement breadboard hole/net topology.
- [ ] Add browser-driven smoke tests and inspect small phone, tablet, and desktop layouts in a real browser.
- [ ] Profile the 3D scene on representative mobile hardware and reduce its 252.74 kB gzip chunk if it affects target devices.
- [ ] Review Vercel SPA route fallback and production configuration before deployment.
- [ ] Confirm deployment configuration and environment variables with the project owner.

No deployment or infrastructure changes were performed.
