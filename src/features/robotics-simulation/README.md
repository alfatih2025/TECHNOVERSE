# Robotics simulation module

`RobotSimulationEngine` is plain TypeScript and does not depend on React, Three.js, or browser APIs. It accepts Phase 6's exported `RobotSimulationConfig` (`exportRobotSimulationConfig(document)`) and a world with obstacles and an optional line track. The React panel accepts the same config through its `config` prop.

## Model convention

All dimensions are metres, speeds are metres/second, and angles are radians internally. Phase 6's assembly coordinates use `-Z` as forward, `-X` as left, and Y rotation as yaw. The adapter maps those values to the engine plane: +X forward, +Y left, heading zero along +X, positive heading counterclockwise. The wheel-group distance is taken from `wheelBaseMeters`; wheel linear speed is derived from each side's motor RPM limit and wheel radius.

At each fixed 0.05-second step, `v = (vL + vR) / 2`, `omega = (vR - vL) / wheelBase`, followed by midpoint-heading integration. A 4WD assembly uses the average wheel-group command on each side, equivalent to the simplified skid-steer model. This is an educational kinematic approximation, not rigid-body physics.

Distance sensors use a bounded forward field with circle obstacles. Their readings distinguish a hit, no echo, and a visible obstacle beyond range. Line sensors return reflectance 0/1 against a horizontal configurable strip. Servo commands are clamped to the assembly's angle limits. Telemetry is capped at 100 entries, and a run is capped at 20,000 steps before reset.

`TypedRobotProgramAdapter` only accepts the constrained operations `drive`, `stop`, `set-servo`, and `debug`. The Phase 5 programming lab does not exist in the current repository, so a source-program execution bridge cannot be connected yet; raw source is never evaluated here.
