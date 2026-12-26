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
# PHASE 7 — ROBOTICS SIMULATION

**Recommended agent: OpenAI Codex**  
**Role in this phase: simulation-engine lead for simplified robot kinematics, sensor models, deterministic execution, and program-to-robot integration.**

## 1. Mission

Turn supported robot assemblies from Phase 6 into interactive educational simulations. A learner must be able to select a supported robot, run/pause/step/reset a simulation, observe robot movement and sensor values, and connect a supported program from Phase 5 to the simulated robot.

The simulator must be honest about its fidelity: this is a simplified educational simulator, not a validated robotics/physics package or a digital twin of real hardware.

## 2. Scope and boundaries

### In scope

- Modular robotics simulation engine, separate from React and Three.js presentation.
- Import/consume Phase 6's plain typed robot assembly description.
- Differential-drive movement for 2WD.
- Simplified 4WD/skid-steer behavior using left/right wheel groups.
- Motor speed and direction state.
- Basic distance sensor and obstacle detection model.
- Line sensor sampling against a simulated track.
- Servo position and simple articulated joint visualization for a basic arm.
- Simulation controls, status, telemetry, and debugging view.
- Integration adapter for Phase 5 supported program operations.
- Deterministic tests and reproducible scenarios.

### Out of scope

- Full rigid-body dynamics, deformable physics, realistic tire friction, or certified collision response.
- SLAM, full navigation stack, advanced autonomy, or machine-learning training.
- Real robot hardware control, ROS bridge, or remote device access.
- Claims of industrial-grade accuracy.

## 3. Supported initial scenarios

1. **2WD differential-drive robot** — left/right motor speeds control linear and angular motion.
2. **4WD educational robot** — approximate skid-steer using average left-side and right-side wheel speeds.
3. **Line follower** — IR line sensor array reads a configurable track surface and drives steering logic.
4. **Obstacle avoiding robot** — distance sensor reports obstacles in its supported field of view.
5. **Basic servo arm** — bounded servo angle drives a simple joint visualization.

A template is supported only when its assembly contains the required compatible components and connector metadata. Display missing parts before the user starts.

## 4. Simulation architecture

Keep simulation domain logic framework-independent:

- `RobotSimulationWorld`: world configuration, track, obstacle definitions, and coordinate units.
- `RobotSimulationState`: timestamp, pose, motor states, sensor readings, servo joint values, run status.
- `RobotAssemblyConfig`: normalized input generated from Phase 6's assembly document.
- `RobotSimulationEngine`: deterministic update/tick function.
- `RobotSensorModel`: interface for distance and line sensors.
- `RobotActuatorModel`: interface for motors and servos.
- `RobotProgramAdapter`: bridge to Phase 5's constrained educational instruction model.
- `RobotTelemetryEvent`: timestamped sensor, actuator, warning, or debug output.

Do not let the React component or Three.js render loop contain the core kinematics calculations. Use a fixed simulation timestep or controlled deterministic stepping. Rendering may interpolate between simulation states, but the authoritative simulation state must remain separate.

## 5. Differential-drive kinematics

Use a documented coordinate convention, length unit, wheel radius, and wheel separation. For left and right wheel linear velocities `vL` and `vR`, use:

- linear velocity: `v = (vR + vL) / 2`
- angular velocity: `omega = (vR - vL) / wheelBase`
- update heading and pose using a numerically stable integration method over a bounded timestep.

Document sign convention and orientation in tests. Clamp motor commands to configured limits. Do not silently allow impossible speeds or invalid geometry. When dimensions are unknown/approximate, use visible default assumptions that users can edit and label as illustrative.

For 4WD, approximate the two wheels/motors on each side as a left and right drive group unless a better model is explicitly implemented. State this simplification.

## 6. Sensor and obstacle models

### Distance sensor

- Use ray/segment intersection or a clearly documented simplified field-of-view model against defined obstacles.
- Return distance, out-of-range, and invalid/no-echo states distinctly.
- Respect configured maximum range and field of view if metadata exists; otherwise use explicit illustrative defaults.

### Line sensor

- Define a track surface with line/background contrast and configurable sensor positions.
- Determine each sensor's reading from its position relative to the track.
- Provide both raw readings and a simple digital threshold result when supported.

### Servo

- Clamp to configured angular range when verified; use labeled defaults for educational models.
- Update the corresponding joint in the 3D visualization through a typed event/state mapping.

### Obstacles

- Provide simple editable obstacle objects in the simulation scene.
- Collision/avoidance is simplified; do not present it as a full physics collision model.

## 7. Simulation UI

Provide:

- Run, Pause, Step, Reset controls.
- Speed/time-scale control with safe bounds.
- Simulation status and elapsed time.
- 3D robot viewport reusing Phase 6 scene assets where possible.
- Sensor telemetry panel with current values and units.
- Motor/servo state panel.
- Track/obstacle editor or a small set of editable scenario presets.
- Program/debug output connected to the Phase 5 adapter.

On mobile, use collapsible panels and keep the viewport usable. Avoid forcing multiple dense telemetry panels beside a small viewport.

## 8. Program integration

Connect only supported program instructions from Phase 5. The program must control virtual actuator endpoints and read supported sensor endpoints through a typed interface. Do not evaluate raw source code inside the simulator. Respect Phase 5 execution budgets, cancellation, and unsupported-operation diagnostics.

If Phase 5 currently supports only a subset of Arduino-style behavior, expose exactly that subset and clearly mark unsupported blocks/API calls. Add at least one end-to-end example (for example, a simple obstacle-avoidance behavior) only if the required blocks, sensors, motors, and adapter operations are implemented.

## 9. Determinism, reset, and safety

- Simulation must pause, stop, reset, and step predictably.
- Prevent runaway loops or unbounded telemetry.
- Use bounded timestep and maximum simulation duration/step count where appropriate.
- Reset must restore a known initial world and robot state.
- Seed any randomness and allow repeatable tests; prefer deterministic sensor models initially.
- Label the simulator as educational and not a substitute for testing real robot hardware in a controlled environment.

## 10. Acceptance criteria

Phase 7 is complete only when:

- A valid Phase 6 assembly can be loaded into the simulator.
- At least one 2WD differential-drive robot moves and turns according to motor commands.
- Supported 4WD, distance sensor, line sensor, obstacle, and servo behaviors work as described, or are clearly marked as not yet supported.
- Run/pause/step/reset are reliable.
- Telemetry matches actual simulation state and carries units.
- A supported Phase 5 program can control an actuator and read a sensor end-to-end.
- Unsupported hardware and code paths are reported honestly.
- Core kinematics/sensor logic is covered by deterministic unit tests.
- UI remains usable on phone, tablet, and desktop.
- Type check, lint, tests, and production build pass, or pre-existing failures are documented.

## 11. Final report and stop condition

Report the models implemented, coordinate convention/units, explicit assumptions, unsupported physics, Phase 5 integration subset, Phase 6 assembly fields consumed, tests/results, and limitations. **Stop after Phase 7. Do not start Phase 8.**
