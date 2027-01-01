# Release notes — implementation review

## Included

- Electronics circuit workspace with SVG component placement, movement, rotation, duplication, deletion, pin-to-pin wires, diagnostics, undo/redo, local save, and versioned JSON import/export.
- Deterministic digital demo for a direct board D2 → LED anode and LED cathode → board GND connection. The demo does not calculate current, voltage, analog response, or breadboard nets.
- Procedural 3D Robotics Lab with a Smart Electronics Workbench template and the original Robot 2WD assembly template. The workbench includes a proportioned walnut/black desk, computer setup, electronics workspace, storage, lamp, control panel, and accessories, with Tinkercad-style millimeter placement fields.
- Robot assembly editing with selection, local position controls, rotation, snapping, hierarchy, local save, import/export validation, and a plain versioned simulation contract. Only robot assemblies connect to the robot simulator.
- Deterministic differential-drive simulator with a simplified 4WD grouping, fixed bounded steps, distance/line readings, servo bounds, telemetry, and typed instruction boundary.
- Lazy routes for electronics and robotics; the Three.js viewport is lazy-loaded separately from the landing page.
- Domain regression tests for circuit demo behavior, assembly validation/export, and robot kinematics/control.

## Known limitations

- Phases 2, 3, 5, and 8 are absent. The electronics lab therefore uses its own small educational component definitions rather than verified Phase 3 metadata. Phase 5 program execution is not connected.
- The breadboard is currently a visual/catalog component; hole groups, rail splits, and breadboard electrical net mapping are not implemented.
- Circuit wires connect component pins directly. Validation is limited to pin existence, duplicate/same-pin connections, required connections, and unsupported definitions; no analog solver or professional electrical checks are provided.
- Robot dimensions and component details are illustrative. Snapping and attachment records are educational; they are not mechanically certified. The robot simulation has no dynamics, inertia, collision response, or real hardware accuracy.
- The workbench is procedural geometry for visual planning. Cable grommets are visual rings rather than boolean holes, and the model has no collision solver or fabrication validation.
- The initial landing bundle is 90.83 kB gzip. The optional 3D scene is a separate 252.74 kB gzip chunk; Vite reports its minified chunk above 500 kB. It is loaded only when the 3D viewport is opened.
- Browser viewport testing was unavailable in the Termux environment because no Chromium/Chrome executable was installed. Previous domain tests covered the robot/electronics models; the latest workbench update still needs a completed TypeScript check and production build because both commands remained in processing in Termux.
