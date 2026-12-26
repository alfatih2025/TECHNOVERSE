export type Vec3 = [number, number, number];
export type ComponentKind = 'controller' | 'chassis' | 'motor' | 'wheel' | 'distance-sensor' | 'line-sensor' | 'servo' | 'mount';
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

export function validateAssembly(value: unknown): RobotAssemblyDocument {
  if (!value || typeof value !== 'object') throw new Error('File robot tidak berisi dokumen yang valid.');
  const doc = value as Partial<RobotAssemblyDocument>;
  if (doc.schemaVersion !== 1) throw new Error('Versi file robot ini belum didukung.');
  if (!Array.isArray(doc.parts) || doc.parts.length > 100) throw new Error('Jumlah komponen tidak valid (maksimal 100).');
  if (typeof doc.id !== 'string' || typeof doc.name !== 'string' || !['differential-2wd', 'skid-steer-4wd', 'none'].includes(String(doc.driveType))) throw new Error('Informasi utama assembly tidak lengkap.');
  const ids = new Set<string>();
  for (const item of doc.parts) {
    if (!item || typeof item.instanceId !== 'string' || ids.has(item.instanceId) || !CATALOG.some((c) => c.id === item.componentId)) throw new Error('Ada komponen tidak dikenal atau ID ganda.');
    ids.add(item.instanceId);
    if (!Array.isArray(item.positionMeters) || item.positionMeters.length !== 3 || !item.positionMeters.every(Number.isFinite) || !Array.isArray(item.rotationRadians) || item.rotationRadians.length !== 3 || !item.rotationRadians.every(Number.isFinite)) throw new Error('Posisi atau rotasi komponen tidak valid.');
  }
  const emptyRoot = doc.parts.length === 0 && doc.rootPartId === '';
  if ((!emptyRoot && !ids.has(doc.rootPartId ?? '')) || doc.parts.some((item) => item.parentId !== null && !ids.has(item.parentId ?? ''))) throw new Error('Referensi parent atau root assembly tidak valid.');
  if (!Array.isArray(doc.attachmentLinks)) throw new Error('Data konektor tidak valid.');
  return doc as RobotAssemblyDocument;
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
    if (component?.kind === 'distance-sensor') sensors.push({ id: item.instanceId, kind: 'distance', positionMeters: item.positionMeters, headingRadians: item.rotationRadians[1], maxRangeMeters: component.sensorRangeMeters ?? null });
    if (component?.kind === 'line-sensor') sensors.push({ id: item.instanceId, kind: 'line', positionMeters: item.positionMeters, headingRadians: item.rotationRadians[1], maxRangeMeters: null });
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
