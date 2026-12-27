export type Point = { x: number; y: number };
export type PinDirection = 'power' | 'ground' | 'input' | 'output' | 'passive';
export type ComponentKind = 'board' | 'led' | 'resistor' | 'button' | 'breadboard';

export interface PinDefinition {
  id: string;
  label: string;
  direction: PinDirection;
  required?: boolean;
}

export interface ComponentDefinition {
  id: string;
  name: string;
  kind: ComponentKind;
  description: string;
  pins: PinDefinition[];
  color: string;
  gpioPins?: string[];
}

export interface PlacedComponent {
  instanceId: string;
  componentDefinitionId: string;
  position: Point;
  rotation: number;
  properties: Record<string, string | number | boolean>;
}

export interface CircuitPinReference {
  componentInstanceId: string;
  pinId: string;
}

export interface CircuitWire {
  id: string;
  from: CircuitPinReference;
  to: CircuitPinReference;
  color: string;
}

export interface CircuitDocument {
  id: string;
  schemaVersion: 1;
  name: string;
  description: string;
  boardId: string;
  components: PlacedComponent[];
  wires: CircuitWire[];
  viewport: { zoom: number; pan: Point };
  createdAt: string;
  updatedAt: string;
}

export interface CircuitValidationIssue {
  severity: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  explanation: string;
  componentIds: string[];
}

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'stopped' | 'error';
export interface SimulationSnapshot {
  status: SimulationStatus;
  elapsedMs: number;
  digitalOutputHigh: boolean;
  ledOn: boolean;
  message: string;
}

export const COMPONENTS: ComponentDefinition[] = [
  { id: 'edu-board-v1', name: 'EDU Board', kind: 'board', description: 'Board demonstrasi dengan D2, 5V, dan GND.', color: '#58a6ff', pins: [
    { id: 'd2', label: 'D2 · digital out', direction: 'output' },
    { id: '5v', label: '5V', direction: 'power' },
    { id: 'gnd', label: 'GND', direction: 'ground' },
  ] },
  { id: 'esp32-devkitc-v4', name: 'ESP32-DevKitC V4', kind: 'board', description: 'ESP32-WROOM-32 · logika 3.3 V · demo GPIO virtual', color: '#58a6ff', gpioPins: ['gpio2','gpio4','gpio5','gpio18','gpio19','gpio21','gpio22','gpio23','gpio25','gpio26','gpio27','gpio32','gpio33'], pins: [
    { id: '3v3', label: '3V3', direction: 'power' }, { id: 'gpio2', label: 'GPIO2', direction: 'output' }, { id: 'gpio4', label: 'GPIO4', direction: 'output' }, { id: 'gpio5', label: 'GPIO5', direction: 'output' }, { id: 'gpio18', label: 'GPIO18', direction: 'output' }, { id: 'gpio19', label: 'GPIO19', direction: 'output' }, { id: 'gpio21', label: 'GPIO21', direction: 'output' }, { id: 'gpio22', label: 'GPIO22', direction: 'output' }, { id: 'gpio23', label: 'GPIO23', direction: 'output' }, { id: 'gpio25', label: 'GPIO25', direction: 'output' }, { id: 'gpio26', label: 'GPIO26', direction: 'output' }, { id: 'gpio27', label: 'GPIO27', direction: 'output' }, { id: 'gpio32', label: 'GPIO32', direction: 'output' }, { id: 'gpio33', label: 'GPIO33', direction: 'output' }, { id: 'gnd', label: 'GND', direction: 'ground' },
  ] },
  { id: 'led-red-v1', name: 'LED merah', kind: 'led', description: 'LED virtual untuk demonstrasi digital on/off.', color: '#ff667d', pins: [
    { id: 'anode', label: 'Anoda (+)', direction: 'input', required: true },
    { id: 'cathode', label: 'Katoda (−)', direction: 'ground', required: true },
  ] },
  { id: 'resistor-v1', name: 'Resistor', kind: 'resistor', description: 'Komponen pasif; nilai nominal dapat diubah.', color: '#e4bd76', pins: [
    { id: 'a', label: 'Pin A', direction: 'passive' }, { id: 'b', label: 'Pin B', direction: 'passive' },
  ] },
  { id: 'button-v1', name: 'Push button', kind: 'button', description: 'Input digital virtual; tekan untuk mengubah keadaan.', color: '#66d7b0', pins: [
    { id: 'signal', label: 'Signal', direction: 'output' }, { id: 'gnd', label: 'GND', direction: 'ground' },
  ] },
  { id: 'breadboard-half-v1', name: 'Breadboard mini', kind: 'breadboard', description: 'Model mini: baris A–E dan F–J tersambung per nomor; kanal tengah memisahkan kedua sisi.', color: '#a78bfa', pins: [
    { id: 'rail-plus', label: 'Rail +', direction: 'power' }, { id: 'rail-minus', label: 'Rail −', direction: 'ground' },
  ] },
];

export const getDefinition = (id: string) => COMPONENTS.find((component) => component.id === id);
export const createId = (prefix: string) => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 10)}`;
export function createCircuit(): CircuitDocument {
  const now = new Date().toISOString();
  const board = { instanceId: createId('part'), componentDefinitionId: 'edu-board-v1', position: { x: 110, y: 200 }, rotation: 0, properties: {} };
  return { id: createId('circuit'), schemaVersion: 1, name: 'Rangkaian pertama', description: 'Eksperimen digital sederhana', boardId: board.instanceId, components: [board], wires: [], viewport: { zoom: 1, pan: { x: 0, y: 0 } }, createdAt: now, updatedAt: now };
}

export function isCircuitDocument(value: unknown): value is CircuitDocument {
  if (!value || typeof value !== 'object') return false;
  const doc = value as Partial<CircuitDocument>;
  return doc.schemaVersion === 1 && typeof doc.id === 'string' && typeof doc.name === 'string' && doc.name.length <= 120 &&
    typeof doc.description === 'string' && typeof doc.boardId === 'string' && typeof doc.createdAt === 'string' && typeof doc.updatedAt === 'string' &&
    Array.isArray(doc.components) && doc.components.length <= 100 && Array.isArray(doc.wires) && doc.wires.length <= 500 &&
    !!doc.viewport && Number.isFinite(doc.viewport.zoom) && doc.viewport.zoom > 0 && doc.viewport.zoom <= 3 &&
    Number.isFinite(doc.viewport.pan?.x) && Number.isFinite(doc.viewport.pan?.y) &&
    doc.components.every((item) => typeof item.instanceId === 'string' && item.instanceId.length <= 100 && typeof item.componentDefinitionId === 'string' &&
      typeof item.position?.x === 'number' && typeof item.position?.y === 'number' && Number.isFinite(item.position.x) && Number.isFinite(item.position.y) &&
      Number.isFinite(item.rotation) && !!item.properties && typeof item.properties === 'object' && Object.keys(item.properties).length <= 30) &&
    doc.wires.every((wire) => typeof wire.id === 'string' && typeof wire.from?.componentInstanceId === 'string' && typeof wire.from.pinId === 'string' && typeof wire.to?.componentInstanceId === 'string' && typeof wire.to.pinId === 'string' && typeof wire.color === 'string' && wire.color.length <= 32);
}
