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
# PHASE 5 — PROGRAMMING LAB

**Recommended agent: GitHub Copilot (Agent Mode)**  
**Role in this phase: feature developer for visual programming, code editing, and safe integration with supported virtual hardware.**

## 1. Mission

Create an educational **Programming Lab** where users can write or assemble microcontroller-style programs, understand the generated code, execute only the supported subset through a controlled simulation adapter, and observe output in a virtual Serial Monitor. The lab must integrate with the Phase 4 circuit model rather than inventing a separate hardware state.

## 2. Scope and boundaries

### In scope

- Blockly-based visual programming mode.
- Monaco-based code editor mode.
- Arduino-style C/C++ educational examples.
- JavaScript only for explicitly selected beginner exercises if already supported by the product architecture.
- Supported block-to-code generation.
- Controlled execution adapter for a clearly documented subset of operations.
- Virtual Serial Monitor.
- Connect supported code operations to Phase 4 virtual components and pins.
- Save/open code snippets within local project storage where supported.
- Clear feature support labels and beginner guidance.

### Out of scope

- Arbitrary C/C++ compilation in the browser.
- Arbitrary JavaScript execution in the main application context.
- Real board flashing, USB/serial hardware connection, or cloud compiler service.
- Full implementation of the circuit editor or robotics simulator.
- Cloud user/project sync (Phase 8).

## 3. Programming Lab UX

Provide two clearly labeled modes:

### A. Blocks mode

- Blockly workspace with Start, Digital Write, Digital Read, Analog Read, Delay, Variables, Conditions, Loops, Functions, Sensor Read, Motor Control, Servo Control, and Serial Output blocks as supported by the simulation contract.
- Category toolbox with beginner-friendly names and concise help text.
- Blocks must snap, connect, disconnect, and validate their required inputs.
- Generated code must be readable, formatted, and correspond to the blocks actually present.
- Unsupported blocks must not silently generate no-op behavior; show a clear unsupported status.

### B. Code mode

- Monaco Editor loaded lazily.
- Syntax highlighting for Arduino-style C/C++ and any other language genuinely supported.
- Line numbers, copy, reset, open/save snippet, example selector, and formatting where a safe formatter is available.
- Inline diagnostics for syntax or educational API issues where implemented.
- Do not label syntax highlighting or static checks as compilation.

### C. Shared workspace elements

- Board selector tied to the current Phase 4 circuit.
- Selected circuit/project context.
- Run, Stop, Reset controls only when the active program and circuit are supported.
- Virtual Serial Monitor with timestamps, clear button, auto-scroll, scrollback, and basic filtering.
- Output/status panel that explains compile-like validation versus actual simulation execution.

On mobile, prioritize readable editor dimensions and a toggleable panel layout. Avoid rendering Monaco and Blockly simultaneously if that causes unnecessary memory use; mount the active mode on demand.

## 4. Blockly integration

Create custom blocks only for operations supported by the adapter. Define one canonical mapping from block definitions to the educational program representation and generated code. Avoid duplicating business logic across block generators.

Required initial blocks:

- Program start/setup.
- Digital Write.
- Digital Read.
- Analog Read (only on supported pins/boards).
- Delay.
- Variables and assignment.
- If/else.
- Repeat/while loops with execution limits.
- Function definition/call where feasible.
- Sensor read for explicitly simulated sensor models.
- Servo angle and motor control only when the selected hardware/simulation supports them.
- Serial print/output.

Validate pin names and capabilities against the selected board definition from Phase 3/4. Generate comments or warnings when a block refers to unsupported hardware.

## 5. Code execution safety architecture

This is a critical requirement.

- Never run arbitrary user code through `eval`, `new Function`, or an unrestricted worker in the main app.
- Do not run user-provided native C/C++ in the browser.
- Define a constrained educational program representation or allow-listed instruction/API layer. Parse/validate code only with a maintained parser or deliberately limited grammar; do not pretend a few regular expressions provide a full C++ parser.
- The simulation adapter may execute only known, bounded operations implemented by the project (for example digitalWrite, digitalRead, delay, analogRead for supported models, serial print, supported servo/motor methods).
- Enforce execution limits: maximum loop iterations, time budget, output limit, and cancellation. Detect unsupported statements and return actionable diagnostics.
- If the current architecture cannot safely interpret a user's source code, allow Blocks mode to execute through the known internal representation and keep Code mode as editor/educational example with an explicit “execution not supported for arbitrary source yet” message.
- Keep the adapter isolated behind a typed interface so a future sandboxed compiler/runner service can be added without redesigning the UI.

Do not add a third-party execution service or send user code to a remote service without explicit product requirements, privacy review, and configuration.

## 6. Phase 4 integration contract

Coordinate with the existing Phase 4 simulation interface. The programming layer should submit validated instructions or adapter events to the circuit simulator. It must not directly mutate canvas components or bypass circuit state.

Expected capabilities to consume where available:

- Selected board and its pin capabilities.
- Circuit components and their instance IDs.
- Digital input/output state.
- Supported analog input sources.
- Sensor and actuator simulation endpoints.
- Simulation lifecycle (start/stop/reset).
- Serial/event output channel.

If current names differ, adapt through a small typed integration service. Document any missing Phase 4 capability rather than inventing it.

## 7. Virtual Serial Monitor

Implement a reusable serial event stream with:

- Timestamp and message.
- Severity/type where useful (log, warning, error).
- Clear and pause/auto-scroll controls.
- Bounded in-memory history to avoid unbounded memory growth.
- Accessible empty/error states.

Serial output must originate from actual supported simulation execution, not mock text presented as a real program result.

## 8. Learning examples

Provide a modest but meaningful initial example set, such as:

1. Blink an LED.
2. Button-controlled LED.
3. Read an analog input (only with a compatible board/input).
4. Print sensor values for a supported simulated sensor.
5. Control a servo if that component is supported by the current simulator.

For every example include: objective, required components, wiring prerequisite, code/blocks, what the learner should observe, and known limitations. Link to relevant Learning Center lessons when available.

## 9. Persistence and integration

- Save source text and Blockly workspace state in the existing local project format or a compatible snippet model.
- Add schema versions for stored Blockly/code data.
- Preserve existing circuit data when saving code.
- Do not implement cloud sync here; maintain a clean persistence interface so Phase 8 can add it.

## 10. Acceptance criteria

Phase 5 is complete only when:

- Both Blocks and Code modes are accessible and work on supported screen sizes.
- Required blocks generate readable code that matches the visual program.
- At least the initial supported block programs can run through the controlled adapter and affect Phase 4 virtual hardware correctly.
- Unsupported language statements and hardware operations are reported honestly.
- The app does not execute arbitrary user code in the main context.
- Serial output reflects actual simulated events, is bounded, and can be cleared.
- Examples explain wiring, expected behavior, and limitations.
- Code/blocks can be saved and restored without damaging circuit data.
- Tests cover block generation, supported instructions, execution limits, cancellation, serial output, and Phase 4 integration.
- Type check, lint, tests, and production build pass, or pre-existing failures are documented.

## 11. Final report and stop condition

Report supported languages and exact execution subset, unsupported constructs, Blockly blocks, Phase 4 integration points, examples, safety controls, changed files, tests/results, and limitations. **Stop after Phase 5. Do not start Phase 6.**
