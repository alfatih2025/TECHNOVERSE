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
# PHASE 4 — VIRTUAL ELECTRONICS LAB

**Recommended agent: OpenAI Codex**  
**Role in this phase: implementation lead for the circuit editor, wiring model, and deterministic virtual-device simulation foundation.**

## 1. Mission

Build the first genuinely interactive **Virtual Electronics Lab**. Users must be able to place supported electronic components on a workspace, move and rotate them, connect pins with wires, receive useful connection feedback, save a circuit locally, and run a small set of clearly defined virtual-device demonstrations.

This is an educational circuit workspace, not a claim of full analog electronics or SPICE simulation. The visual circuit and the underlying electrical connection model must represent the same circuit.

## 2. Scope and boundaries

### In scope

- Circuit workspace route/page integrated into the existing application shell.
- Component palette sourced from the Phase 3 Component Library data, not a second hardcoded catalog.
- 2D canvas or SVG-based circuit editor.
- Placement, selection, movement, rotation, duplication, deletion, zoom, and pan.
- Pin-aware wire creation and editing.
- Breadboard representation with correct connected-hole groups and power rails for the supported breadboard model.
- Basic circuit validation and human-readable diagnostics.
- Local circuit save/load and versioned JSON export/import where safe.
- Initial deterministic digital and virtual-device simulation adapter.
- Undo/redo for supported editing operations.

### Out of scope

- Full SPICE/analog circuit solver.
- Full Arduino C++ compiler or execution engine (Phase 5 designs the programming adapter).
- Physical hardware connectivity or USB flashing.
- Cloud project synchronization and user accounts (Phase 8).
- Robot simulation (Phase 7).

## 3. Workspace experience

### Desktop layout

- Top toolbar: project title, Save, Undo, Redo, Run, Stop, Reset, zoom controls, and help.
- Left panel: searchable component palette with categories.
- Center: circuit canvas and optional breadboard view.
- Right panel: selected component properties, pin information, and validation messages.
- Bottom panel: collapsible simulation console/status area.

### Mobile layout

Do not force all desktop panels into a narrow screen. Use a full-width canvas with compact toolbar and accessible bottom sheets/drawers for components, properties, and console. Ensure drag operations do not conflict with page scrolling; provide an alternate tap-to-place/tap-to-connect interaction where practical.

### Core interactions

1. Add a supported component from the palette.
2. Select, move, rotate, duplicate, and delete it.
3. Select a source pin and destination pin to create a wire.
4. Edit or remove a wire and optionally change its visual color.
5. Zoom and pan without losing selection state.
6. Undo and redo supported actions.
7. Save, reopen, export, and import compatible circuits.
8. Run, pause/stop, and reset supported simulations.

All buttons must have a working behavior or be visibly disabled with an explanation.

## 4. Circuit domain model

Create or extend typed domain models for:

- `CircuitDocument`: id, schemaVersion, name, description, boardId, components, wires, breadboard placements, viewport, createdAt, updatedAt.
- `PlacedComponent`: instanceId, componentDefinitionId, position, rotation, properties, pin mapping.
- `CircuitPinReference`: componentInstanceId and pinId.
- `CircuitWire`: id, from, to, color/style, route points if supported.
- `BreadboardPlacement`: component/pin-to-hole mapping.
- `CircuitValidationIssue`: severity, code, related component/pins, short message, beginner-friendly explanation, suggested fix.
- `SimulationStatus`: idle/running/paused/stopped/error, elapsed time, active adapter.

Reuse the Phase 3 component metadata as the canonical source for pin definitions and capabilities. Do not copy pinout data into multiple unrelated places. If the current Phase 3 schema lacks fields needed by the editor, extend it compatibly and explain the migration.

Persist circuit documents as versioned JSON. Validate imported documents at runtime, reject unsupported schema versions safely, and never trust imported IDs or arbitrary executable fields.

## 5. Wiring and electrical validation

Implement a connection graph separate from canvas rendering. The renderer displays connections; it must not be the source of truth for circuit topology.

At minimum, validate:

- Pins that do not exist on the selected component variant.
- Missing required power/ground connections where the component definition supplies those requirements.
- Unsupported pin modes (for example, input-only pins used as outputs where the exact selected board definition confirms that restriction).
- Declared voltage incompatibilities when both sides have verified voltage metadata.
- Duplicate or invalid connections according to the supported circuit model.
- Incomplete circuits for examples that require a closed path.
- Unsupported component/simulation combinations.

Do not invent universal electrical rules where the component or board metadata is incomplete. Mark the result as **unknown/not validated** rather than guessing. Explain that a validation warning is not a substitute for a professional electrical design review.

Example diagnostic: “This board pin is input-only in the selected board definition. Choose an output-capable pin for the LED control signal.”

## 6. Breadboard model

Represent the supported breadboard topology explicitly:

- Terminal strips grouped by electrically common rows/columns according to the selected breadboard layout.
- Center separation channel.
- Positive and negative power rails, including any rail split in the selected model.
- Hole identifiers and a mapping from hole to electrical net.

A wire connected to one hole must update the same electrical net shown by the editor. Do not merely draw colored traces over a decorative board. Document exactly which breadboard layout is modeled and its limitations.

## 7. Initial simulation capabilities

Create a modular simulation interface so simulation logic is independent from React components and canvas rendering. Start with a small reliable subset, such as:

- LED on/off behavior driven by a supported digital output.
- Button input and button-controlled LED.
- Digital read/write and deterministic time-based events.
- A simple potentiometer/analog input value source if the selected board/simulation model supports it.
- Serial event output placeholder that can be consumed by Phase 5.

Where feasible, define typed adapters for later supported sensor and actuator models: DHT22, HC-SR04, PIR, LDR, servo, and basic DC motor. Do not label a component as simulated until its input/output behavior is actually implemented and tested.

Simulation requirements:

- Deterministic time-step/event scheduling.
- Run, stop, reset, and error state handling.
- No direct dependency on React rendering cycles for electrical state updates.
- Clear distinction between wiring validation, digital logic, virtual sensor/actuator behavior, analog solving, and SPICE simulation.
- Tests for each claimed supported example.

## 8. UX and educational guidance

Include first-use guidance or an empty-state walkthrough: add a board, add an LED and resistor, connect pins, inspect validation, then run a supported example. Use concise labels and tooltips. Provide clear feedback for invalid connections, unsupported devices, and simulation errors.

Do not silently discard unsaved edits. Warn before destructive actions and support keyboard shortcuts where appropriate.

## 9. Performance and reliability

- Keep the editor responsive with a moderate number of components and wires.
- Avoid rerendering the entire canvas for every pointer movement; use memoization or a suitable rendering strategy.
- Keep pointer hit targets usable on touchscreens.
- Lazy-load the lab route and heavy visualization dependencies if that matches the existing app architecture.
- Avoid adding a large canvas library unless it provides a clear benefit and is compatible with the existing stack.

## 10. Acceptance criteria

Phase 4 is complete only when:

- The lab is reachable from the existing navigation.
- A user can add, move, rotate, duplicate, and delete supported components.
- A user can connect actual defined pins and see the matching wire.
- Circuit topology and visual wires remain synchronized.
- Breadboard hole connectivity reflects the documented model.
- Validation catches at least the explicitly supported error cases and explains fixes.
- One or more initial virtual demonstrations run deterministically and can be reset.
- Save/load and compatible export/import round-trip without losing circuit structure.
- Imported data is validated and malformed files fail safely.
- Desktop and mobile workflows are usable.
- Type check, tests, lint, and production build pass, or any pre-existing failures are clearly separated from phase regressions.

## 11. Final report and stop condition

Report: workspace features, supported component types, validation rules, simulation capabilities and exclusions, persistence format/version, key files changed, tests run/results, known limitations, and any required Phase 5 integration contract. **Stop after Phase 4. Do not start Phase 5.**
