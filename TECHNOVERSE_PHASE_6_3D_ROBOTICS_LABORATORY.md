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
# PHASE 6 — 3D ROBOTICS LABORATORY

**Recommended agent: OpenAI Codex**  
**Role in this phase: technical lead for the 3D scene, assembly data model, transform system, and touch-friendly manipulation.**

## 1. Mission

Build a usable **3D Robotics Laboratory** where learners can select robot parts, assemble a robot, inspect component properties, reposition and rotate parts, connect parts through defined attachment points, inspect the assembly hierarchy, and save/load a robot design.

This phase is a 3D design/assembly environment. Robot behavior simulation is Phase 7. Keep the 3D assembly model independent of the future motion/physics engine.

## 2. Scope and boundaries

### In scope

- Dedicated Robotics Laboratory route and workspace.
- React Three Fiber/Three.js/Drei integration (reuse installed compatible versions where present).
- Lazy-loaded 3D scene.
- Component palette and model metadata.
- Low-poly procedural models or optimized glTF assets.
- Selection, move, rotate, supported scaling, duplicate, delete.
- Snap points and attachment compatibility rules.
- Scene hierarchy and component properties.
- Camera orbit, zoom, pan, grid, axes, and reset camera.
- Save/load and versioned robot assembly document.
- Responsive desktop and touch controls.

### Out of scope

- Physics-accurate collision simulation.
- Robot movement/AI simulation (Phase 7).
- Live hardware communication.
- Cloud project synchronization (Phase 8).
- Full mechanical CAD, dimensionally certified engineering drawings, or manufacturing export.

## 3. Workspace design

### Desktop

- Main 3D viewport.
- Left panel: robot component catalog organized by category.
- Right panel: selected-part properties and attachment options.
- Optional hierarchy panel listing the robot root and child components.
- Toolbar: Select, Move, Rotate, supported Scale, Snap, Grid, Camera Reset, Undo/Redo, Save.

### Mobile/tablet

- Viewport receives priority screen area.
- Component palette and properties appear in drawer/bottom sheet.
- Provide clear touch gestures and large control targets.
- Do not require keyboard shortcuts or hover to perform core actions.

## 4. Initial robot component catalog

Seed the catalog with clearly labeled educational models:

### Controllers

- Arduino Uno.
- Arduino Nano.
- ESP32 DevKit.

### Chassis and frames

- 2WD chassis.
- 4WD chassis.
- Basic modular frame/custom frame primitive.

### Motors and motion

- DC gear motor.
- Servo motor.
- Stepper motor.
- Wheels.

### Sensors

- Ultrasonic distance sensor.
- IR sensor.
- Line tracking sensor array.
- MPU6050 module.

### Mechanical and mounting

- Brackets, mounting plates, simple gears, screws/standoffs, and sensor mounts.

Each model must have metadata for dimensions (when verified or explicitly nominal), origin/pivot, local coordinate system, model reference, category, display name, supported attachment points, and optional compatibility information. If dimensions are illustrative rather than manufacturer-verified, label them “approximate educational model.”

## 5. 3D asset and rendering rules

- Prefer simple procedural low-poly models for generic educational parts.
- Use optimized glTF assets where high-quality assets are available and licensing permits use.
- Do not download random copyrighted CAD models or ship large files without license review.
- Keep geometry/material counts reasonable; reuse geometries/materials where possible.
- Use instancing for repeated small parts where appropriate.
- Provide loading placeholders and recoverable asset errors.
- Do not load the 3D engine or every model on the homepage.
- Respect reduced motion and provide a lower-quality rendering mode for weaker devices.

## 6. Assembly data model

Create a typed, versioned `RobotAssemblyDocument` containing:

- id, schemaVersion, name, description.
- root assembly/chassis reference.
- parts array: unique instanceId, catalog componentId, parentId, local position, local rotation, optional supported scale, properties, attachment point used.
- attachment links: source instance/connector, target instance/connector, compatibility status.
- camera/viewport preferences only if useful; do not make them required for a valid design.
- createdAt and updatedAt.

Maintain a clear separation between catalog definitions (immutable metadata) and placed instances (user transforms/properties). Persist local coordinates relative to parent so moving a parent preserves child alignment. Validate imported JSON, cap object counts and file size, reject unsupported schema versions safely, and never load executable payloads.

## 7. Manipulation and snapping

- Selection must work by pointer/touch raycasting and have a visible selection outline/highlight.
- Transform controls must work in world/local coordinates and communicate which mode is active.
- Snap-to-grid should be optional and configurable.
- Attachment snap points must be distinct from generic grid snapping.
- Only snap when connector types/compatibility metadata allow it, or clearly label an unverified connection as manual/visual-only.
- Avoid accidental orbit while dragging a selected component; implement deliberate pointer capture and touch gesture arbitration.
- Undo/redo should cover supported scene edits if feasible; otherwise document scope and do not show nonfunctional buttons.

## 8. Assembly hierarchy and validation

Show parent/child relationships and allow safe selection from the hierarchy. Warn about disconnected parts, invalid parent references, duplicate IDs, or incompatible attachment types. Do not pretend the assembly is structurally or mechanically certified. Present the model as an educational visualization only.

## 9. Saving and Phase 7 integration

Save/load designs using local persistence consistent with earlier phases. Use a versioned data adapter so Phase 8 can later sync these documents to Supabase.

Define a stable export function that Phase 7 can consume to inspect robot type, chassis, motor locations/configuration, sensor positions/orientations, and controller selection. Phase 7 should not depend on the React scene graph; export a plain typed assembly description.

Initial templates may include a 2WD obstacle-avoiding robot, 2WD line follower, and a simple servo arm. Templates must be editable, and all template parts must exist in the catalog.

## 10. Acceptance criteria

Phase 6 is complete only when:

- The Robotics Laboratory opens reliably and the 3D engine is lazy-loaded.
- User can add, select, move, rotate, and remove supported parts.
- Camera controls work with mouse and touch.
- Snap points and hierarchy reflect actual assembly data.
- Parent transforms preserve child relationships.
- Save/load round-trips a robot design.
- Invalid or maliciously malformed import data is rejected safely.
- At least one editable robot template loads correctly.
- Scene quality adapts to weaker/mobile devices and has loading/error states.
- Tests cover the assembly model, transforms, snapping compatibility, serialization, and import validation.
- Type check, lint, tests, and production build pass, or existing failures are documented.

## 11. Final report and stop condition

Report the renderer approach, asset sources/licensing, supported component models, transform/snap behavior, assembly schema version, local persistence path, Phase 7 export contract, tests/results, and known limitations. **Stop after Phase 6. Do not start Phase 7.**
