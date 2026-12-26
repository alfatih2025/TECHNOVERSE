# TECHNOVERSE — PHASE 3 DEVELOPMENT PROMPT

## COMPONENT LIBRARY — ELECTRONIC COMPONENT ENCYCLOPEDIA

> **Execution target:** GitHub Copilot Agent Mode  
> **Project:** TECHNOVERSE — Interactive Virtual Engineering Laboratory  
> **Phase:** 3 of 9  
> **Primary deliverable:** A functional, searchable, data-driven electronic component encyclopedia.

---

# 1. ROLE AND OBJECTIVE

Act as a senior frontend engineer, software architect, electronics engineer, and technical documentation specialist working on the existing TECHNOVERSE repository.

Your task is to implement **PHASE 3 — COMPONENT LIBRARY** only.

The Component Library is a technical reference center where learners can discover electronic components, understand their purpose, inspect their specifications and pinouts, learn how to connect them, and find trustworthy datasheets.

The feature must be useful to a beginner while maintaining technical accuracy for more advanced users.

This is not a static product gallery. Search, filters, component selection, tabs, pinout views, documentation links, and related-component navigation must work.

## Product identity

- Name: TECHNOVERSE
- Tagline: Explore. Build. Program. Innovate.
- Visual direction: professional engineering interface; dark navy surfaces, blue/cyan accents, readable typography, subtle borders, restrained effects.
- General principle: functionality and technical clarity take priority over decoration.

---

# 2. MANDATORY PRE-IMPLEMENTATION INSPECTION

Before changing files, inspect the existing repository and Phase 1 / Phase 2 implementation.

Determine:

1. Existing framework, package manager, scripts, and dependency versions.
2. Existing routing and navigation conventions.
3. Existing design tokens, typography, colors, cards, buttons, dialogs, tabs, and responsive components.
4. Existing `Component Library` route/page, if any.
5. Existing TypeScript conventions and data models.
6. Existing Learning Center links to components or component IDs.
7. Existing test and lint setup.

Then provide a short implementation plan and proceed with the implementation.

**Do not rebuild the application foundation. Do not replace the established design system. Do not overwrite working Phase 1 or Phase 2 functionality.** Reuse existing components and conventions wherever possible.

If a component page or route already exists, extend it rather than creating a duplicate.

---

# 3. PHASE 3 SCOPE

Implement the following capabilities:

- Scalable component data model.
- Categorized initial component catalog.
- Component search.
- Category and technical filters.
- Component cards and list/grid presentation.
- Dedicated component detail panel or detail page.
- Technical specification display.
- Pinout visualization and pin descriptions.
- Wiring / connection documentation.
- Datasheet and reference links.
- Related components.
- Clear simulation-support status.
- Responsive desktop, tablet, and mobile layouts.

Do not implement the virtual circuit editor, live wiring simulation, code execution, robotics assembly, or 3D robot builder in this phase. Those belong to later phases.

---

# 4. INFORMATION ARCHITECTURE

Add or complete the Component Library page within the existing application navigation.

Suggested page structure:

1. **Page header**
   - Title: Component Library
   - Short explanation: Explore electronic components, understand their specifications, and learn how to connect them.
   - Display total component count based on the actual loaded catalog, not a hardcoded number.

2. **Search and filter area**
   - Search field with clear button.
   - Category selector or category chips.
   - Advanced filters in a responsive drawer or collapsible panel.
   - Active filter chips.
   - Clear-all-filters action.
   - Result count and empty state.

3. **Category navigation**
   - Microcontrollers
   - Sensors
   - Actuators
   - Electronic Components
   - Motor Drivers
   - Communication Modules
   - Power Modules (only when actual entries are available; do not create empty fake content)

4. **Component results**
   - Responsive card grid or list.
   - Each card shows name, category, short purpose, image/icon, key voltage information when verified, and simulation status.
   - Clicking a card opens its detail page or a well-designed detail panel using the established routing/modal patterns.

5. **Component details**
   Use clear tabs or sections:
   - Overview
   - Specifications
   - Pinout
   - Wiring Guide
   - Example Code
   - Datasheet & References

   Hide a tab only when the information is genuinely unavailable; alternatively show a clear “Documentation not available yet” state. Never fill missing information with invented data.

---

# 5. INITIAL COMPONENT CATALOG

Create a useful initial catalog from the component groups below. The list is the required starting inventory, not a reason to invent unsupported specifications.

## A. Microcontrollers / Development Boards

- Arduino Uno
- Arduino Nano (identify the board variant when specifications differ)
- Arduino Mega 2560
- Arduino Leonardo
- ESP8266 NodeMCU development board
- ESP32 DevKit development board (identify the specific board/module variant)
- ESP32-WROOM module (identify the exact module variant)
- ESP32-S3 development board (identify the exact variant)
- Raspberry Pi Pico (distinguish original Pico from Pico W when relevant)

## B. Sensors

### Environmental
- DHT11
- DHT22 / AM2302
- BME280
- BMP180
- BMP280
- DS18B20
- SHT31

### Distance
- HC-SR04
- VL53L0X

### Motion / Inertial
- PIR motion sensor module (identify module variant if relevant)
- MPU6050 module

## C. Actuators and Outputs

- Servo motor (document a representative model, such as SG90, as a distinct variant)
- DC motor (representative educational motor; do not imply all DC motors share one rating)
- Stepper motor (representative model, clearly identify it)
- Relay module (identify channel count and coil / logic variant)
- Buzzer (active and passive types must not be conflated)
- LED (representative through-hole LED)
- RGB LED (common-anode and common-cathode variants must be distinct where supported)
- Water pump (representative model only; electrical rating must be variant-specific)
- Solenoid (representative model only; electrical rating must be variant-specific)
- Cooling fan (representative model only; electrical rating must be variant-specific)

## D. Electronic Components

- Resistor
- Potentiometer
- Capacitor (electrolytic and ceramic types should be distinguishable)
- Diode
- Zener diode
- Transistor (identify NPN / PNP and a representative part number)
- MOSFET (identify N-channel / P-channel and a representative part number)
- Photoresistor / LDR
- Push button
- Tactile switch
- Breadboard
- Jumper wires
- Power supply module (identify the exact module variant)

## E. Motor Drivers

- L298N module
- L293D driver IC/module (identify which form is documented)
- TB6612FNG module
- A4988 stepper driver module
- DRV8825 stepper driver module

## F. Communication Modules

- HC-05 Bluetooth module
- HC-06 Bluetooth module
- NRF24L01 module (distinguish antenna variants if included)
- LoRa module (must specify an actual model/frequency variant; “LoRa module” alone is not a sufficient technical identity)
- GPS module (use a named representative model, such as NEO-6M, if documented)
- Wi-Fi module (use an identifiable module/board model; do not duplicate ESP boards without a clear distinction)

A component may be marked “coming soon” only when it is intentionally listed as unavailable and is not counted as a fully documented catalog entry. Prefer implementing fewer complete entries over many empty cards.

---

# 6. DATA MODEL AND ARCHITECTURE

Use a centralized, typed, data-driven catalog. The UI must not contain hardcoded component-specific content scattered across page components.

Adapt names and paths to the existing project architecture. A possible organization is:

```text
src/
  features/
    component-library/
      components/
        ComponentLibraryPage.tsx
        ComponentCard.tsx
        ComponentSearch.tsx
        ComponentFilters.tsx
        ComponentDetailPanel.tsx
        ComponentSpecifications.tsx
        ComponentPinout.tsx
        ComponentWiringGuide.tsx
        ComponentStatusBadge.tsx
      data/
        components.ts
        categories.ts
      hooks/
        useComponentSearch.ts
        useComponentFilters.ts
      types/
        component.ts
      utils/
        componentSearch.ts
        componentFilters.ts
```

This is a suggested structure only. Follow the repository’s established feature structure if one already exists.

## Required component data fields

Every catalog record should support the following fields, using nullable / optional values where information is not available:

```ts
interface Component {
  id: string;
  slug: string;
  name: string;
  category: ComponentCategory;
  subcategory?: string;
  manufacturer?: string;
  model?: string;
  variant?: string;
  shortDescription: string;
  description: string;
  image?: string;
  icon?: string;
  model3dReference?: string;

  specifications: TechnicalSpecification[];
  operatingVoltage?: ElectricalRange;
  inputVoltage?: ElectricalRange;
  outputVoltage?: ElectricalRange;
  currentRange?: ElectricalRange;
  powerRating?: string;
  logicVoltage?: string;
  communicationProtocols?: string[];
  interfaces?: string[];
  compatibleControllers?: string[];

  pins?: ComponentPin[];
  wiringInstructions?: WiringInstruction[];
  exampleCode?: CodeExample[];
  applications?: string[];
  advantages?: string[];
  limitations?: string[];
  safetyNotes?: string[];

  datasheetUrl?: string;
  referenceUrls: ReferenceLink[];
  simulationStatus: SimulationStatus;
  documentationStatus: DocumentationStatus;
  tags: string[];
}
```

Define the supporting types (`ComponentCategory`, `TechnicalSpecification`, `ElectricalRange`, `ComponentPin`, `WiringInstruction`, `CodeExample`, `ReferenceLink`, `SimulationStatus`, and `DocumentationStatus`) with appropriate TypeScript types.

Use structured numeric values and units for filterable properties when possible. Do not store every specification as an unstructured paragraph.

A specification should be able to carry:
- Label / property name.
- Value.
- Unit (when applicable).
- Conditions or notes (when needed).
- Source reference ID or URL.

A pin record should support:
- Pin label.
- Pin type / direction.
- Function.
- Electrical level / voltage note when known.
- Alternate functions when relevant.
- Safety or connection note.

## Data quality rules

- Identify exact board, chip, and breakout-module variants. They are not interchangeable.
- Distinguish bare ICs from breakout boards and complete development boards.
- Distinguish supply voltage, logic voltage, and signal voltage.
- Distinguish absolute maximum ratings from recommended operating conditions.
- Never assume that every GPIO pin is 5 V tolerant.
- Never imply a sensor can be powered directly from a controller pin.
- Never infer pin order from a generic image; use an authoritative pinout for the exact variant.
- Use “unknown” / omit the value when a reliable value cannot be confirmed.
- Do not silently combine specifications from multiple variants into one record.

---

# 7. TECHNICAL ACCURACY AND SOURCES

Technical correctness is a core product requirement.

For every component with technical specifications, pinout information, or wiring instructions:

1. Prefer the official manufacturer datasheet or official product documentation.
2. Use reputable documentation for development boards and breakout modules when the manufacturer datasheet does not cover the complete board.
3. Store source links alongside the relevant data where practical.
4. Identify the exact part / module / board revision whenever possible.
5. Record the date or version of the documentation if it is available.
6. Clearly distinguish verified specifications from explanatory notes.

Do not invent:
- Operating voltage or current range.
- GPIO pin mappings.
- ADC resolution or pin availability.
- Communication interface capabilities.
- Maximum load current.
- Motor or pump ratings.
- Datasheet URLs.
- Manufacturer names.

If a value cannot be verified during implementation, leave it unavailable and flag the entry for documentation review. Do not present a guessed value as fact.

A datasheet button must open the actual reference URL in a new tab with safe link attributes. If the datasheet link is not available, show “Datasheet not available” rather than a fake button.

---

# 8. COMPONENT SEARCH AND FILTERING

Implement real client-side search over the loaded catalog.

## Search behavior

Search should match, at minimum:
- Component name.
- Model / variant.
- Category / subcategory.
- Manufacturer when available.
- Description.
- Tags.
- Communication protocol.

Search should be case-insensitive and tolerant of leading/trailing spaces. Debounce only if needed; do not add noticeable input delay.

## Filters

Support these filters where data exists:

- Component category.
- Manufacturer.
- Operating voltage range.
- Communication protocol / interface.
- Compatible microcontroller.
- Simulation availability.
- Documentation availability.

Filters must compose correctly (AND behavior across selected filter groups, and a sensible multi-select behavior within a group).

Requirements:
- Search and filters work together.
- Active filters are visible.
- Each active filter can be removed independently.
- “Clear all” resets search and filters.
- Result count updates correctly.
- Empty state explains that no matching components were found and provides a reset action.
- Do not display filter choices that have no corresponding data unless there is a clear disabled state.

Avoid overly complex filtering logic in the page component. Put reusable logic in a hook or utility and test it.

---

# 9. COMPONENT CARDS AND DETAIL EXPERIENCE

## Component card

Each card should present:
- Component image or clear technical placeholder illustration.
- Name and identifiable model / variant.
- Category label.
- One- or two-sentence description.
- One or two verified key facts (for example interface or voltage, only when documented).
- Simulation status badge.
- Button or accessible click target to view details.

Do not use arbitrary stock photos that could misrepresent a board or module. When an exact asset is unavailable, use a clean schematic-style SVG / icon treatment with the component name.

## Detail view

The detail experience should contain:

### Overview
- What the component is.
- What it does.
- How it works at a conceptual level.
- Typical use cases.
- Important limitations.

### Specifications
- Display structured specifications with labels and units.
- Highlight supply voltage, logic voltage, current, and interface only when verified and relevant.
- Explain differences between similar electrical ratings when confusion is likely.

### Related components
- Show relevant compatible or alternative components based on explicit relationships or shared tags.
- Do not claim compatibility based solely on similar names.

### Navigation
- Support direct links to detail pages when routing conventions permit.
- Browser back should work naturally.
- Refreshing a detail URL should not break the application.
- Provide a clear return-to-library action.

---

# 10. PINOUT VISUALIZATION

Create an understandable pinout view for components that have documented pins.

Requirements:
- Use a clean, readable, scalable diagram (SVG or HTML/CSS is acceptable).
- Display pin labels and short functions.
- Provide a legend for power, ground, input, output, communication, and special-function pins where applicable.
- Selecting or focusing a pin should reveal its full description.
- On mobile, the diagram must remain readable; allow horizontal scrolling or a stacked representation when necessary.
- Provide a text-based pin table as an accessible alternative.
- Do not rely on color alone to communicate pin type.
- Do not create a generic pin layout for all boards. Each diagram must be driven by data for the exact documented variant.

When no verified pinout data exists, show a clear “Pinout documentation not available for this variant” state.

---

# 11. WIRING GUIDE

Provide practical, beginner-friendly connection guidance when the component has a documented wiring example.

Each wiring guide should support:
- Required controller / board and component variant.
- Required additional components (if any).
- Connection table: controller pin → component pin → purpose.
- Power and ground notes.
- Logic-level / voltage compatibility warnings.
- Step-by-step connection instructions.
- Common wiring mistakes.
- Basic verification checklist.

For this phase, wiring guides are documentation only. They do not create wires on the Virtual Electronics Lab canvas. That interactive editor belongs to Phase 4.

Do not recommend connecting a load directly to a GPIO when a driver, transistor, relay, or separate power supply is required. Include safe power / common-ground notes where applicable.

---

# 12. EXAMPLE CODE

Where practical, include a small, readable example program for the documented board / component combination.

Requirements:
- Label the target board and required library (if any).
- Explain the key pins and logic.
- Include comments that teach rather than clutter.
- Include a brief expected behavior section.
- Do not imply that the code has been compiled or tested on hardware unless it actually has.
- Do not implement arbitrary browser execution of user code in Phase 3.

If no trustworthy example is ready, omit the code section or mark it as planned. Do not create code that uses invented pin mappings.

---

# 13. SIMULATION SUPPORT STATUS

The Component Library must communicate the distinction between documented components and components supported by a simulator.

Use a small, consistent status set, for example:

- `supported`: an actual simulation implementation exists.
- `planned`: support is intended for a later phase.
- `informational`: the entry is reference documentation only.
- `not-supported`: no simulation support is planned / available.

During Phase 3, do not mark a component as supported unless a real simulation implementation already exists in the repository and has been verified.

Most catalog records should initially be `planned` or `informational`, depending on the existing simulator state. Make this status visible in cards and detail pages.

Do not simulate or fabricate sensor readings in the Component Library.

---

# 14. VISUAL DESIGN AND RESPONSIVENESS

Follow the existing TECHNOVERSE design system from Phase 1.

Keep the interface:
- Professional and engineering-oriented.
- Consistent with the existing navigation and layout.
- Visually clear, with strong information hierarchy.
- Lightweight, avoiding unnecessary 3D scenes and large assets.
- Accessible with keyboard navigation and visible focus states.

Responsive behavior:

### Desktop
- Use a spacious grid for component cards.
- Keep search and filter controls easy to reach.
- Detail pages may use a two-column layout where useful.

### Tablet
- Reduce grid columns appropriately.
- Keep detail tabs and specifications readable.
- Prevent filters from crowding the content.

### Mobile
- Use a single-column card layout where appropriate.
- Convert advanced filters into a drawer or collapsible section.
- Make cards and actions touch-friendly.
- Ensure diagrams and specification tables do not overflow the viewport.
- Avoid tiny pin labels and dense multi-column tables.

Do not introduce heavy animation libraries solely for this phase. Prefer existing UI utilities and lightweight CSS transitions.

---

# 15. ACCESSIBILITY AND USER EXPERIENCE

- Use semantic headings and landmarks.
- All buttons and interactive controls need accessible names.
- Search must have a visible label or accessible label.
- Cards must be keyboard accessible.
- Detail tabs must support keyboard interaction if implemented as tabs.
- Provide visible focus indicators.
- Provide text labels in addition to status colors.
- Ensure adequate text contrast.
- Respect reduced-motion preferences.
- Do not communicate critical warnings through color alone.

Include useful loading, error, empty, and unavailable-data states. Since the initial catalog is local data, do not add fake loading skeletons that serve no functional purpose.

---

# 16. PERFORMANCE AND MAINTAINABILITY

- Keep catalog data separate from presentation components.
- Use stable IDs and slugs.
- Avoid repeated full-catalog processing on every render when unnecessary.
- Use memoization only when there is a demonstrated need; do not over-optimize prematurely.
- Avoid large images and unnecessary external network requests.
- Lazy-load detail views only if the current architecture benefits from it.
- Do not install a new state-management or UI library if the repository already has an appropriate solution.
- Avoid duplicate dependencies and unnecessary abstractions.
- Keep components focused and reasonably small.
- Use TypeScript types instead of `any` wherever practical.

---

# 17. TESTING AND ACCEPTANCE CRITERIA

Before declaring Phase 3 complete, run the repository’s existing checks and fix errors introduced by this phase.

At minimum, verify:

## Catalog and data
- Every visible component has a unique stable ID and slug.
- Categories are assigned correctly.
- Detail navigation opens the correct component.
- Missing specifications are represented honestly.
- No unsupported datasheet link or fabricated pinout is displayed.

## Search and filtering
- Search by name works.
- Search by model / variant works.
- Search by descriptive keyword works.
- Category filtering works.
- Multiple filter groups combine correctly.
- Clear-all resets the state.
- Empty search results show a useful empty state.

## Detail experience
- Overview and available sections render correctly.
- Specification units are visible.
- Pinout diagram corresponds to the selected exact variant.
- Pin table remains available as a text alternative.
- External datasheet links open safely.
- Back navigation and direct detail URL work when applicable.

## Responsive behavior
- Inspect the page at mobile, tablet, and desktop widths.
- No horizontal overflow except intentional scrollable diagrams/tables.
- Search, filters, cards, and detail content remain usable on touch screens.

## Regression checks
- Homepage still works.
- Main navigation still works.
- Learning Center routes and content still work.
- Existing learning progress behavior remains intact.
- No major styling regressions are introduced.

Add unit tests for filtering/search utilities if the project has a test framework. Do not install a large testing stack solely for this phase; use the repository’s existing tools.

---

# 18. STRICT IMPLEMENTATION RULES

1. Do not implement Phase 4 or later features.
2. Do not build a fake circuit simulator inside the Component Library.
3. Do not mark unsupported components as simulation-ready.
4. Do not invent electrical specifications, datasheets, or pinouts.
5. Do not mix specifications from different hardware variants.
6. Do not claim code has been compiled or hardware-tested if it has not.
7. Do not use arbitrary stock imagery that misidentifies components.
8. Do not replace existing application layout or navigation without a strong reason.
9. Do not delete or break working Learning Center functionality.
10. Do not hardcode API keys or add an unnecessary backend.
11. Do not add Supabase integration in this phase; cloud persistence is reserved for Phase 8 unless already required by the existing architecture.
12. Do not add unnecessary dependencies.
13. Do not leave major controls as decorative, nonfunctional UI.
14. Do not use placeholder records to inflate the component count.
15. Be transparent about incomplete or unverified documentation.

---

# 19. IMPLEMENTATION WORKFLOW

Follow this workflow:

1. Inspect the repository and summarize the relevant current architecture.
2. Confirm how the Component Library route and navigation are currently implemented.
3. Present a concise technical plan.
4. Define or refine the typed component data model.
5. Build the initial catalog with accurate, source-backed records.
6. Implement the component listing, search, filters, and empty states.
7. Implement the component detail experience.
8. Add pinout visualization and text pin tables for documented variants.
9. Add wiring documentation and trustworthy reference links where available.
10. Add simulation-status labels.
11. Verify responsive behavior and accessibility.
12. Run tests, lint, type checks, and production build using the project’s existing scripts.
13. Fix regressions and report any data that remains unverified.

Do not stop after writing a plan. Implement Phase 3 in the repository.

---

# 20. COMPLETION REPORT

When Phase 3 is complete, provide a concise but specific report containing:

- Features implemented.
- Component categories and the number of fully documented records actually included.
- Files created or modified.
- Search and filter behavior implemented.
- Which components have verified pinout information.
- Which components have wiring guides and example code.
- Datasheet / reference coverage and any missing sources.
- Simulation support statuses used.
- Tests, type checks, lint, and build results.
- Known limitations and follow-up work.
- Exact commands to run the project locally.

Do not claim that Phase 3 is complete if major acceptance criteria fail. Clearly identify anything that remains incomplete.

After reporting Phase 3, **stop and wait for the next instruction**. Do not automatically start Phase 4.

---

# FINAL PRODUCT PRINCIPLE

A component entry must help a learner answer five questions:

1. What is this component?
2. What does it do?
3. What are its important technical limits and specifications?
4. How do I identify its pins and connect it correctly?
5. Where can I find its authoritative documentation?

Build the Component Library as a reliable engineering reference, not simply a collection of attractive cards.

**Start by inspecting the existing TECHNOVERSE repository, then implement PHASE 3 only.**
