# Robotics Lab: Smart Electronics Workbench

Robotics Lab opens with a procedural 3D model of a modern electronics workbench. A **MODEL** selector switches between this workbench and the original **Robot 2WD** assembly. The desk is a visual design template for exploring proportions and placement; it is not a Tinkercad project file or a manufacturing drawing.

## Workbench dimensions

All stored dimensions use meters. The workbench inspector displays Tinkercad-style coordinates in millimeters: X runs left to right, Y runs front to back, and Z is vertical. The scene renderer maps those axes to Three.js X, Z, and Y respectively. Initial positions are reported from the lower corner of each component. The initial template uses the tabletop as the assembly root, centered at (600, 325, 737.5) mm in scene coordinates.

| Part | Dimensions / quantity | Initial placement or detail |
| --- | --- | --- |
| Tabletop | 1200 × 650 × 25 mm | Lower corner (0, 0, 725) mm; walnut finish; rounded corners |
| Legs | 50 × 50 × 725 mm, four | Tinkercad X × Y × Z; front/back corners; 40 mm edge inset |
| Foot pads | 50 mm diameter × 8 mm, four | Under the legs |
| Long rails | 1020 × 35 × 80 mm, two | Tinkercad X × Y × Z; under the tabletop |
| Side rails | 35 × 470 × 80 mm, two | Tinkercad X × Y × Z; between the leg pairs |
| Drawer | 420 × 350 × 100 mm | Lower corner (390, 12, 600) mm; front pull handle |
| Cable tray | 900 × 100 × 45 mm | Under the rear of the tabletop |
| Cable grommets | 60 mm diameter, two | Rear left and right |
| Monitor riser | 1000 × 180 × 20 mm | Lower corner (100, 460, 850) mm |
| Riser supports | 40 × 160 × 100 mm, two | Near each end of the riser |
| Monitor | 520 mm wide × 300 mm tall × 35 mm deep | Bezel, dark display, stand post, and 200 × 120 × 10 mm base |
| Keyboard | 450 × 150 × 18 mm | Center computer area; modeled key rows |
| Mouse and mat | 110 × 75 × 35 mm; mat 250 × 200 × 3 mm | Right side of keyboard |
| Electronics mat | 280 × 220 × 3 mm | Left side of the desk |
| Breadboard | 165 × 55 × 10 mm | Hole pattern, power rails, and terminal strips |
| Arduino Uno | 75 × 55 × 3 mm | USB port, barrel jack, IC, and pin headers |
| ESP32 DevKit | 55 × 28 × 3 mm | USB port, module, antenna, and pin headers |
| Organizer | 250 × 100 × 45 mm | Three bays for small parts |
| Desk lamp | Base Ø100 mm; 200 mm stem; 130 mm arm; 130 × 60 × 25 mm head | Right rear; black frame and light diffuser |
| Control panel | 140 × 55 × 12 mm | Right front; display, two buttons, rotary encoder, and LED |
| Accessories | Pencil/tool cup, mug, screwdriver, jumper lead, USB cable, sensor PCB, notebook | Kept around the outside of the main work areas |

The initial layout follows the supplied placement reference for the tabletop, legs, drawer, riser, supports, keyboard, electronics area, mouse mat, and control panel. Colors use walnut brown, matte black, graphite, white, blue PCB, and teal accents.

## Editing and storage

- Use the **Geser** and **Putar** tools with the viewport gizmo, or edit position and rotation in the inspector.
- Workbench position fields use millimeters and Tinkercad axis order. The displayed position is based on each part's unrotated bounding box and its direct parent translation.
- Snap is 5 mm when enabled. Turn it off for 1 mm inspector steps.
- Select a component in the scene or hierarchy to edit it. Duplicate copies the selected part; delete also removes its descendants.
- The **MODEL** selector saves the active assembly in browser local storage before switching templates. **Simpan** writes the active assembly locally; **Ekspor** downloads JSON and **Buka** imports a validated JSON assembly.
- Robot 2WD remains the only template linked to the robot simulator. Workbench parts are visual fixtures and do not become motors or sensors in the simulator contract.

## Visual and simulation limits

The model uses procedural Three.js geometry and approximate materials. The cable grommets are modeled as dark openings with trim; they are not boolean cuts through the tabletop. Cable routing, internal drawer construction, PCB markings, component holes, and mechanical attachment strengths are not validated. Moving or rotating pieces can create overlaps; there is no collision solver. Workbench dimensions are intended for visual planning and learning, not fabrication. The Robot 2WD template keeps its separate educational kinematics simulator.
