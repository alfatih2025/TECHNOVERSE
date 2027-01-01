export type Vec3 = [number, number, number];
export type ComponentKind = 'controller' | 'chassis' | 'motor' | 'wheel' | 'distance-sensor' | 'line-sensor' | 'servo' | 'mount' | 'fixture';
export type DriveType = 'differential-2wd' | 'skid-steer-4wd' | 'none';

export interface CatalogComponent {
  id: string;
  name: string;
  kind: ComponentKind;
  category: string;
  color: string;
  sizeMeters: Vec3;
  nominalNote: string;
  connectorType: string;
  motorSide?: 'left' | 'right' | 'other';
  maxRpm?: number;
  sensorRangeMeters?: number;
  servoLimitsRadians?: [number, number];
}

export interface RobotAssemblyPart {
  instanceId: string;
  componentId: string;
  parentId: string | null;
  positionMeters: Vec3;
  rotationRadians: Vec3;
  scale: Vec3;
  attachmentPointId?: string;
  properties: Record<string, number | string | boolean>;
}

export interface AttachmentLink {
  sourceInstanceId: string;
  sourceConnectorId: string;
  targetInstanceId: string;
  targetConnectorId: string;
  compatibility: 'compatible' | 'visual-only';
}

export interface RobotAssemblyDocument {
  id: string;
  schemaVersion: 1;
  name: string;
  description: string;
  rootPartId: string;
  driveType: DriveType;
  parts: RobotAssemblyPart[];
  attachmentLinks: AttachmentLink[];
  createdAt: string;
  updatedAt: string;
}

/** Framework-independent, unit-explicit input contract for Phase 7. */
export interface RobotSimulationConfig {
  schemaVersion: 1;
  assemblyId: string;
  name: string;
  driveType: DriveType;
  wheelBaseMeters: number;
  wheelRadiusMeters: number;
  controllerId: string | null;
  motors: Array<{ id: string; side: 'left' | 'right' | 'other'; maxRpm: number }>;
  sensors: Array<{
    id: string;
    kind: 'distance' | 'line';
    positionMeters: Vec3;
    headingRadians: number;
    maxRangeMeters: number | null;
  }>;
  servos: Array<{ id: string; positionMeters: Vec3; minAngleRadians: number; maxAngleRadians: number }>;
}

export const CATALOG: CatalogComponent[] = [
  { id: 'chassis-2wd', name: '2WD chassis', kind: 'chassis', category: 'Frame', color: '#2587a6', sizeMeters: [0.18, 0.035, 0.13], nominalNote: 'Approximate educational model', connectorType: 'frame' },
  { id: 'chassis-4wd', name: '4WD chassis', kind: 'chassis', category: 'Frame', color: '#2587a6', sizeMeters: [0.22, 0.035, 0.16], nominalNote: 'Approximate educational model', connectorType: 'frame' },
  { id: 'uno', name: 'Arduino Uno', kind: 'controller', category: 'Controller', color: '#238b79', sizeMeters: [0.068, 0.018, 0.053], nominalNote: 'Illustrative educational model', connectorType: 'frame' },
  { id: 'nano', name: 'Arduino Nano', kind: 'controller', category: 'Controller', color: '#238b79', sizeMeters: [0.045, 0.012, 0.018], nominalNote: 'Illustrative educational model', connectorType: 'frame' },
  { id: 'esp32', name: 'ESP32 DevKit', kind: 'controller', category: 'Controller', color: '#7255a8', sizeMeters: [0.055, 0.014, 0.028], nominalNote: 'Illustrative educational model', connectorType: 'frame' },
  { id: 'dc-motor-left', name: 'DC gear motor · left', kind: 'motor', category: 'Motion', color: '#d08337', sizeMeters: [0.045, 0.035, 0.03], nominalNote: 'Illustrative model; speed is a simulator assumption', connectorType: 'frame', motorSide: 'left', maxRpm: 120 },
  { id: 'dc-motor-right', name: 'DC gear motor · right', kind: 'motor', category: 'Motion', color: '#d08337', sizeMeters: [0.045, 0.035, 0.03], nominalNote: 'Illustrative model; speed is a simulator assumption', connectorType: 'frame', motorSide: 'right', maxRpm: 120 },
  { id: 'wheel', name: 'Wheel', kind: 'wheel', category: 'Motion', color: '#29384c', sizeMeters: [0.026, 0.064, 0.064], nominalNote: 'Approximate educational model', connectorType: 'axle' },
  { id: 'ultrasonic', name: 'Ultrasonic distance sensor', kind: 'distance-sensor', category: 'Sensor', color: '#5c83b7', sizeMeters: [0.045, 0.018, 0.014], nominalNote: 'Range shown is an illustrative simulator default', connectorType: 'frame', sensorRangeMeters: 2 },
  { id: 'line-array', name: 'Line sensor array', kind: 'line-sensor', category: 'Sensor', color: '#826ab4', sizeMeters: [0.055, 0.012, 0.018], nominalNote: 'Illustrative educational model', connectorType: 'frame' },
  { id: 'servo', name: 'Servo motor', kind: 'servo', category: 'Motion', color: '#cf596b', sizeMeters: [0.04, 0.028, 0.022], nominalNote: 'Illustrative educational model', connectorType: 'frame', servoLimitsRadians: [-1.047, 1.047] },
  { id: 'sensor-mount', name: 'Sensor mount', kind: 'mount', category: 'Mechanical', color: '#8696a5', sizeMeters: [0.04, 0.025, 0.025], nominalNote: 'Visual-only mounting part', connectorType: 'frame' },
  { id: 'desk-top', name: 'Walnut desktop · 1200 × 650 mm', kind: 'fixture', category: 'Workbench · Structure', color: '#795238', sizeMeters: [1.2, 0.025, 0.65], nominalNote: 'Walnut top, rounded 8 mm corners', connectorType: 'desk-frame' },
  { id: 'desk-leg', name: 'Steel desk leg · 725 mm', kind: 'fixture', category: 'Workbench · Structure', color: '#20262b', sizeMeters: [0.05, 0.725, 0.05], nominalNote: 'Matte black square tube', connectorType: 'desk-frame' },
  { id: 'desk-foot', name: 'Protective leveling foot', kind: 'fixture', category: 'Workbench · Structure', color: '#111518', sizeMeters: [0.05, 0.008, 0.05], nominalNote: 'Black foot pad, 50 mm diameter', connectorType: 'desk-frame' },
  { id: 'desk-rail-long', name: 'Long desk reinforcement rail', kind: 'fixture', category: 'Workbench · Structure', color: '#242a2f', sizeMeters: [1.02, 0.08, 0.035], nominalNote: 'Graphite steel support', connectorType: 'desk-frame' },
  { id: 'desk-rail-side', name: 'Side desk reinforcement rail', kind: 'fixture', category: 'Workbench · Structure', color: '#242a2f', sizeMeters: [0.035, 0.08, 0.47], nominalNote: 'Graphite steel support', connectorType: 'desk-frame' },
  { id: 'desk-drawer', name: 'Graphite utility drawer', kind: 'fixture', category: 'Workbench · Storage', color: '#343a3f', sizeMeters: [0.42, 0.1, 0.35], nominalNote: 'Front mounted, 420 × 350 × 100 mm', connectorType: 'drawer' },
  { id: 'drawer-handle', name: 'Drawer pull handle', kind: 'fixture', category: 'Workbench · Storage', color: '#111518', sizeMeters: [0.11, 0.015, 0.012], nominalNote: 'Horizontal black metal pull', connectorType: 'drawer' },
  { id: 'cable-tray', name: 'Under-desk cable tray', kind: 'fixture', category: 'Workbench · Storage', color: '#161b1f', sizeMeters: [0.9, 0.045, 0.1], nominalNote: 'Rear cable and adapter management', connectorType: 'desk-frame' },
  { id: 'cable-grommet', name: '60 mm cable grommet', kind: 'fixture', category: 'Workbench · Structure', color: '#252b30', sizeMeters: [0.06, 0.004, 0.06], nominalNote: 'Pair of tidy rear tabletop pass-throughs', connectorType: 'desk-top' },
  { id: 'monitor-riser', name: 'Walnut monitor riser · 1000 mm', kind: 'fixture', category: 'Workbench · Computer', color: '#795238', sizeMeters: [1, 0.02, 0.18], nominalNote: 'Raised rear display shelf', connectorType: 'desk-frame' },
  { id: 'riser-support', name: 'Monitor riser support', kind: 'fixture', category: 'Workbench · Computer', color: '#252b30', sizeMeters: [0.04, 0.1, 0.16], nominalNote: 'Pair of steel shelf supports', connectorType: 'desk-frame' },
  { id: 'monitor-bezel', name: '27 inch monitor housing', kind: 'fixture', category: 'Workbench · Computer', color: '#151b21', sizeMeters: [0.52, 0.3, 0.035], nominalNote: 'Black 520 × 300 mm display', connectorType: 'vesa' },
  { id: 'monitor-stand-base', name: 'Monitor stand base', kind: 'fixture', category: 'Workbench · Computer', color: '#222a31', sizeMeters: [0.2, 0.01, 0.12], nominalNote: 'Low profile weighted base', connectorType: 'vesa' },
  { id: 'monitor-stand-post', name: 'Monitor stand post', kind: 'fixture', category: 'Workbench · Computer', color: '#313b43', sizeMeters: [0.05, 0.1, 0.05], nominalNote: 'Steel display support', connectorType: 'vesa' },
  { id: 'keyboard', name: 'Compact workstation keyboard', kind: 'fixture', category: 'Workbench · Computer', color: '#242a30', sizeMeters: [0.45, 0.018, 0.15], nominalNote: 'Graphite keyboard with sculpted key caps', connectorType: 'usb' },
  { id: 'mousepad', name: 'Dark grey mouse mat', kind: 'fixture', category: 'Workbench · Computer', color: '#343a3f', sizeMeters: [0.25, 0.003, 0.2], nominalNote: '250 × 200 mm desk mat', connectorType: 'surface' },
  { id: 'mouse', name: 'Wireless ergonomic mouse', kind: 'fixture', category: 'Workbench · Computer', color: '#151b20', sizeMeters: [0.11, 0.035, 0.075], nominalNote: 'Black shell with center scroll wheel', connectorType: 'usb' },
  { id: 'electronics-mat', name: 'ESD electronics work mat', kind: 'fixture', category: 'Workbench · Electronics', color: '#343a40', sizeMeters: [0.28, 0.003, 0.22], nominalNote: 'Dark anti-static work surface', connectorType: 'surface' },
  { id: 'breadboard', name: 'Solderless breadboard', kind: 'fixture', category: 'Workbench · Electronics', color: '#edf0ec', sizeMeters: [0.165, 0.01, 0.055], nominalNote: 'Power rails and terminal strips', connectorType: 'electronics' },
  { id: 'uno-board', name: 'Arduino Uno development board', kind: 'fixture', category: 'Workbench · Electronics', color: '#2675a8', sizeMeters: [0.075, 0.003, 0.055], nominalNote: 'USB, barrel jack, headers and main IC', connectorType: 'electronics' },
  { id: 'esp32-board', name: 'ESP32 DevKit development board', kind: 'fixture', category: 'Workbench · Electronics', color: '#27394a', sizeMeters: [0.055, 0.003, 0.028], nominalNote: 'PCB antenna, headers and USB port', connectorType: 'electronics' },
  { id: 'organizer', name: 'Three bay component organizer', kind: 'fixture', category: 'Workbench · Storage', color: '#59636b', sizeMeters: [0.25, 0.045, 0.1], nominalNote: 'Resistors, sensors and jumper storage', connectorType: 'storage' },
  { id: 'desk-lamp-base', name: 'LED task lamp base', kind: 'fixture', category: 'Workbench · Lighting', color: '#20262b', sizeMeters: [0.1, 0.012, 0.1], nominalNote: 'Weighted circular lamp base', connectorType: 'lamp' },
  { id: 'desk-lamp-stem', name: 'LED task lamp stem', kind: 'fixture', category: 'Workbench · Lighting', color: '#20262b', sizeMeters: [0.018, 0.2, 0.018], nominalNote: 'Matte black vertical arm', connectorType: 'lamp' },
  { id: 'desk-lamp-arm', name: 'LED task lamp arm', kind: 'fixture', category: 'Workbench · Lighting', color: '#20262b', sizeMeters: [0.13, 0.016, 0.016], nominalNote: 'Adjustable horizontal arm', connectorType: 'lamp' },
  { id: 'desk-lamp-head', name: 'LED task lamp head', kind: 'fixture', category: 'Workbench · Lighting', color: '#20262b', sizeMeters: [0.13, 0.025, 0.06], nominalNote: 'Black shade with soft LED diffuser', connectorType: 'lamp' },
  { id: 'control-panel', name: 'Smart workstation control panel', kind: 'fixture', category: 'Workbench · Controls', color: '#252c32', sizeMeters: [0.14, 0.012, 0.055], nominalNote: 'LCD, two keys, encoder and status LED', connectorType: 'electronics' },
  { id: 'pencil-cup', name: 'Perforated tool cup', kind: 'fixture', category: 'Workbench · Accessories', color: '#3d484f', sizeMeters: [0.075, 0.09, 0.075], nominalNote: 'Organizes pens and small tools', connectorType: 'surface' },
  { id: 'desk-mug', name: 'Ceramic desk mug', kind: 'fixture', category: 'Workbench · Accessories', color: '#e4e2dc', sizeMeters: [0.075, 0.085, 0.075], nominalNote: 'Compact workshop cup', connectorType: 'surface' },
  { id: 'screwdriver', name: 'Precision screwdriver', kind: 'fixture', category: 'Workbench · Accessories', color: '#dc7544', sizeMeters: [0.018, 0.12, 0.018], nominalNote: 'Small electronics hand tool', connectorType: 'surface' },
  { id: 'jumper-wire', name: 'Teal jumper lead', kind: 'fixture', category: 'Workbench · Accessories', color: '#18a9ad', sizeMeters: [0.11, 0.012, 0.035], nominalNote: 'Short tidy electronics lead', connectorType: 'electronics' },
  { id: 'usb-cable', name: 'USB cable', kind: 'fixture', category: 'Workbench · Accessories', color: '#30383f', sizeMeters: [0.18, 0.012, 0.04], nominalNote: 'Cable routed behind the display stand', connectorType: 'usb' },
  { id: 'small-pcb', name: 'Prototype sensor PCB', kind: 'fixture', category: 'Workbench · Electronics', color: '#278f79', sizeMeters: [0.05, 0.003, 0.04], nominalNote: 'Small populated green circuit board', connectorType: 'electronics' },
  { id: 'notebook', name: 'Workshop notebook', kind: 'fixture', category: 'Workbench · Accessories', color: '#426875', sizeMeters: [0.14, 0.012, 0.19], nominalNote: 'Compact project notes book', connectorType: 'surface' },
];

const now = () => new Date().toISOString();
const part = (componentId: string, positionMeters: Vec3, parentId: string | null, index: number): RobotAssemblyPart => ({
  instanceId: `${componentId}-${index}`,
  componentId,
  parentId,
  positionMeters,
  rotationRadians: [0, 0, 0],
  scale: [1, 1, 1],
  properties: {},
});

export function createStarterAssembly(): RobotAssemblyDocument {
  const chassis = part('chassis-2wd', [0, 0.06, 0], null, 1);
  const parts = [
    chassis,
    part('uno', [0, 0.028, 0], chassis.instanceId, 1),
    part('dc-motor-left', [-0.04, -0.01, 0.075], chassis.instanceId, 1),
    part('dc-motor-right', [0.04, -0.01, 0.075], chassis.instanceId, 1),
    part('wheel', [-0.09, -0.03, 0.035], chassis.instanceId, 1),
    part('wheel', [0.09, -0.03, 0.035], chassis.instanceId, 2),
    part('ultrasonic', [0, 0.035, -0.075], chassis.instanceId, 1),
  ];
  return {
    id: 'assembly-starter-2wd', schemaVersion: 1, name: 'Obstacle rover',
    description: 'An editable 2WD educational assembly. Dimensions and simulator values are illustrative.',
    rootPartId: chassis.instanceId, driveType: 'differential-2wd', parts, attachmentLinks: [], createdAt: now(), updatedAt: now(),
  };
}

/** A proportioned electronics workbench template. Dimensions are authored in meters. */
export function createWorkbenchAssembly(): RobotAssemblyDocument {
  const root = part('desk-top', [0.6, 0.7375, 0.325], null, 1);
  const specs: Array<[string, Vec3]> = [
    ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [
      ['desk-leg', [x * 0.535, -0.375, z * 0.26] as Vec3],
      ['desk-foot', [x * 0.535, -0.7335, z * 0.26] as Vec3],
    ] as Array<[string, Vec3]>)),
    ['desk-rail-long', [0, -0.0525, -0.245]], ['desk-rail-long', [0, -0.0525, 0.245]],
    ['desk-rail-side', [-0.51, -0.0525, 0]], ['desk-rail-side', [0.51, -0.0525, 0]],
    ['desk-drawer', [0, -0.0875, -0.138]], ['drawer-handle', [0, -0.0875, -0.257]],
    ['cable-tray', [0, -0.16, 0.2]],
    ['cable-grommet', [-0.45, 0.0145, 0.22]], ['cable-grommet', [0.45, 0.0145, 0.22]],
    ['monitor-riser', [0, 0.1225, 0.225]], ['riser-support', [-0.43, 0.0625, 0.225]], ['riser-support', [0.43, 0.0625, 0.225]],
    ['monitor-stand-base', [0.02, 0.1375, 0.205]], ['monitor-stand-post', [0.02, 0.1925, 0.205]], ['monitor-bezel', [0.02, 0.3625, 0.205]],
    ['keyboard', [0, 0.0215, -0.185]], ['mousepad', [0.375, 0.014, -0.155]], ['mouse', [0.375, 0.03, -0.155]],
    ['electronics-mat', [-0.39, 0.014, -0.045]], ['breadboard', [-0.45, 0.0205, -0.055]],
    ['uno-board', [-0.31, 0.0165, -0.085]], ['esp32-board', [-0.31, 0.0165, -0.015]],
    ['organizer', [-0.36, 0.0375, 0.205]],
    ['desk-lamp-base', [0.48, 0.0125, 0.205]], ['desk-lamp-stem', [0.48, 0.1185, 0.205]],
    ['desk-lamp-arm', [0.415, 0.222, 0.205]], ['desk-lamp-head', [0.35, 0.2425, 0.205]],
    ['control-panel', [0.48, 0.0185, -0.255]],
    ['pencil-cup', [-0.53, 0.0575, 0.21]], ['desk-mug', [0.51, 0.055, -0.02]],
    ['screwdriver', [-0.52, 0.0725, 0.08]], ['jumper-wire', [-0.34, 0.0295, -0.085]],
    ['usb-cable', [0.1, -0.035, 0.26]], ['small-pcb', [-0.45, 0.014, 0.015]],
    ['notebook', [0.18, 0.021, 0.01]],
  ];
  const parts = [root, ...specs.map(([componentId, positionMeters], index) => part(componentId, positionMeters, root.instanceId, index + 1))];
  return {
    id: 'smart-electronics-workbench', schemaVersion: 1, name: 'Modern Smart Electronics Workbench',
    description: 'A proportioned walnut and matte-black electronics desk with computer, prototyping, storage, lighting and control zones.',
    rootPartId: root.instanceId, driveType: 'none', parts, attachmentLinks: [], createdAt: now(), updatedAt: now(),
  };
}

export function validateAssembly(value: unknown): RobotAssemblyDocument {
  if (!value || typeof value !== 'object') throw new Error('File robot tidak berisi dokumen yang valid.');
  const doc = value as Partial<RobotAssemblyDocument>;
  if (doc.schemaVersion !== 1) throw new Error('Versi file robot ini belum didukung.');
  if (!Array.isArray(doc.parts) || doc.parts.length > 100) throw new Error('Jumlah komponen tidak valid (maksimal 100).');
  if (typeof doc.id !== 'string' || typeof doc.name !== 'string' || !['differential-2wd', 'skid-steer-4wd', 'none'].includes(String(doc.driveType))) throw new Error('Informasi utama assembly tidak lengkap.');
  const ids = new Set<string>();
  for (const item of doc.parts) {
    if (!item || typeof item.instanceId !== 'string' || !item.instanceId || ids.has(item.instanceId) || !CATALOG.some((c) => c.id === item.componentId)) throw new Error('Ada komponen tidak dikenal atau ID ganda.');
    ids.add(item.instanceId);
    if (!Array.isArray(item.positionMeters) || item.positionMeters.length !== 3 || !item.positionMeters.every((n) => typeof n === 'number' && Number.isFinite(n)) || !Array.isArray(item.rotationRadians) || item.rotationRadians.length !== 3 || !item.rotationRadians.every((n) => typeof n === 'number' && Number.isFinite(n)) || !Array.isArray(item.scale) || item.scale.length !== 3 || !item.scale.every((n) => typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= 100) || !item.properties || typeof item.properties !== 'object' || Array.isArray(item.properties) || Object.keys(item.properties).length > 30 || !Object.values(item.properties).every((v) => ['string', 'number', 'boolean'].includes(typeof v) && (typeof v !== 'number' || Number.isFinite(v)))) throw new Error('Transformasi atau properti komponen tidak valid.');
  }
  const emptyRoot = doc.parts.length === 0 && doc.rootPartId === '';
  if ((!emptyRoot && !ids.has(doc.rootPartId ?? '')) || doc.parts.some((item) => item.parentId !== null && (typeof item.parentId !== 'string' || !ids.has(item.parentId)))) throw new Error('Referensi parent atau root assembly tidak valid.');
  if (!emptyRoot) {
    const root = doc.parts.find((item) => item.instanceId === doc.rootPartId);
    if (root?.parentId !== null) throw new Error('Root assembly tidak boleh memiliki parent.');
    for (const item of doc.parts) {
      const seen = new Set<string>();
      let cursor: RobotAssemblyPart | undefined = item;
      while (cursor && cursor.instanceId !== doc.rootPartId) {
        if (seen.has(cursor.instanceId) || cursor.parentId === null) throw new Error('Struktur parent assembly mengandung siklus atau bagian terputus.');
        seen.add(cursor.instanceId);
        cursor = doc.parts.find((part) => part.instanceId === cursor?.parentId);
      }
    }
  }
  if (!Array.isArray(doc.attachmentLinks) || doc.attachmentLinks.some((link) => !link || !ids.has(link.sourceInstanceId) || !ids.has(link.targetInstanceId) || typeof link.sourceConnectorId !== 'string' || typeof link.targetConnectorId !== 'string' || !['compatible', 'visual-only'].includes(link.compatibility))) throw new Error('Data konektor tidak valid.');
  return doc as RobotAssemblyDocument;
}

function rotateVector([x, y, z]: Vec3, [rx, ry, rz]: Vec3): Vec3 {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // Three.js Euler XYZ applies the local Z, then Y, then X rotations to a point.
  const x1 = x * cz - y * sz, y1 = x * sz + y * cz, z1 = z;
  const x2 = x1 * cy + z1 * sy, y2 = y1, z2 = -x1 * sy + z1 * cy;
  return [x2, y2 * cx - z2 * sx, y2 * sx + z2 * cx];
}

function worldTransform(doc: RobotAssemblyDocument, item: RobotAssemblyPart) {
  let position: Vec3 = [0, 0, 0];
  let forward: Vec3 = [0, 0, -1];
  let cursor: RobotAssemblyPart | undefined = item;
  while (cursor) {
    const rotated = rotateVector(position, cursor.rotationRadians);
    position = [cursor.positionMeters[0] + rotated[0], cursor.positionMeters[1] + rotated[1], cursor.positionMeters[2] + rotated[2]];
    forward = rotateVector(forward, cursor.rotationRadians);
    cursor = cursor.parentId === null ? undefined : doc.parts.find((part) => part.instanceId === cursor?.parentId);
  }
  // Phase 7 maps world -Z to forward and world -X to left.
  return { position, yaw: Math.atan2(-forward[0], -forward[2]) };
}

export function exportRobotSimulationConfig(document: RobotAssemblyDocument): RobotSimulationConfig {
  const doc = validateAssembly(document);
  const byId = new Map(CATALOG.map((component) => [component.id, component]));
  const motors = doc.parts.flatMap((item) => {
    const component = byId.get(item.componentId);
    return component?.kind === 'motor' ? [{ id: item.instanceId, side: component.motorSide ?? 'other', maxRpm: component.maxRpm ?? 60 }] : [];
  });
  const sensors: RobotSimulationConfig['sensors'] = [];
  for (const item of doc.parts) {
    const component = byId.get(item.componentId);
    if (component?.kind === 'distance-sensor' || component?.kind === 'line-sensor') {
      const world = worldTransform(doc, item);
      sensors.push({ id: item.instanceId, kind: component.kind === 'distance-sensor' ? 'distance' : 'line', positionMeters: world.position, headingRadians: world.yaw, maxRangeMeters: component.kind === 'distance-sensor' ? component.sensorRangeMeters ?? null : null });
    }
  }
  const servos = doc.parts.flatMap((item) => {
    const component = byId.get(item.componentId);
    return component?.kind === 'servo' ? [{ id: item.instanceId, positionMeters: item.positionMeters, minAngleRadians: component.servoLimitsRadians?.[0] ?? -1.047, maxAngleRadians: component.servoLimitsRadians?.[1] ?? 1.047 }] : [];
  });
  const chassis = doc.parts.find((item) => byId.get(item.componentId)?.kind === 'chassis');
  const dimensions = chassis ? byId.get(chassis.componentId)?.sizeMeters : undefined;
  const wheels = doc.parts.filter((item) => byId.get(item.componentId)?.kind === 'wheel');
  const wheelRadiusMeters = wheels.length ? byId.get(wheels[0].componentId)!.sizeMeters[1] / 2 : 0.032;
  return {
    schemaVersion: 1,
    assemblyId: doc.id,
    name: doc.name,
    driveType: doc.driveType,
    wheelBaseMeters: dimensions?.[0] ?? 0.18,
    wheelRadiusMeters,
    controllerId: doc.parts.find((item) => byId.get(item.componentId)?.kind === 'controller')?.instanceId ?? null,
    motors,
    sensors,
    servos,
  };
}
