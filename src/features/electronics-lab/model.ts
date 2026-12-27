export type Point = { x: number; y: number };
export type PinDirection = 'power' | 'ground' | 'input' | 'output' | 'passive';
export type ComponentKind = 'board' | 'led' | 'resistor' | 'button' | 'breadboard' | 'sensor' | 'servo' | 'driver' | 'communication';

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
  imageUrl?: string;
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
  { id: 'arduino-uno-r3', name: 'Arduino Uno R3', kind: 'board', description: 'ATmega328P · logika 5 V · GPIO digital virtual', color: '#58a6ff', gpioPins: ['d13','d2','d3','d4','d5','d6','d7','d8','d9','d10','d11','d12'], imageUrl: 'https://cdn11.bigcommerce.com/s-2fbyfnm8ev/images/stencil/1280x1280/products/2316/8319/A000066_03.front_970c6014-61ab-4226-a20f-14cc6d8d682c_1000x750__63489.1756535186.jpg?c=2', pins: [
    { id: '5v', label: '5V', direction: 'power' }, { id: 'd2', label: 'D2', direction: 'output' }, { id: 'd3', label: 'D3', direction: 'output' }, { id: 'd4', label: 'D4', direction: 'output' }, { id: 'd5', label: 'D5', direction: 'output' }, { id: 'd6', label: 'D6', direction: 'output' }, { id: 'd7', label: 'D7', direction: 'output' }, { id: 'd8', label: 'D8', direction: 'output' }, { id: 'd9', label: 'D9', direction: 'output' }, { id: 'd10', label: 'D10', direction: 'output' }, { id: 'd11', label: 'D11', direction: 'output' }, { id: 'd12', label: 'D12', direction: 'output' }, { id: 'd13', label: 'D13', direction: 'output' }, { id: '3v3', label: '3V3', direction: 'power' }, { id: 'gnd', label: 'GND', direction: 'ground' },
  ] },
  { id: 'esp32-devkitc-v4', name: 'ESP32-DevKitC V4', kind: 'board', description: 'ESP32-WROOM-32 · logika 3.3 V · demo GPIO virtual', color: '#58a6ff', gpioPins: ['gpio2','gpio4','gpio5','gpio18','gpio19','gpio21','gpio22','gpio23','gpio25','gpio26','gpio27','gpio32','gpio33'], imageUrl: 'https://dl.espressif.com/dl/schematics/pictures/esp32-devkitc-v4-front.jpg', pins: [
    { id: '3v3', label: '3V3', direction: 'power' }, { id: 'gpio2', label: 'GPIO2', direction: 'output' }, { id: 'gpio4', label: 'GPIO4', direction: 'output' }, { id: 'gpio5', label: 'GPIO5', direction: 'output' }, { id: 'gpio18', label: 'GPIO18', direction: 'output' }, { id: 'gpio19', label: 'GPIO19', direction: 'output' }, { id: 'gpio21', label: 'GPIO21', direction: 'output' }, { id: 'gpio22', label: 'GPIO22', direction: 'output' }, { id: 'gpio23', label: 'GPIO23', direction: 'output' }, { id: 'gpio25', label: 'GPIO25', direction: 'output' }, { id: 'gpio26', label: 'GPIO26', direction: 'output' }, { id: 'gpio27', label: 'GPIO27', direction: 'output' }, { id: 'gpio32', label: 'GPIO32', direction: 'output' }, { id: 'gpio33', label: 'GPIO33', direction: 'output' }, { id: 'gnd', label: 'GND', direction: 'ground' },
  ] },
  { id: 'led-red-v1', name: 'LED merah 5 mm', kind: 'led', description: 'LED through-hole dengan polaritas anoda dan katoda.', color: '#ff667d', imageUrl: 'https://cdn.bodanius.com/media/1/07f193353_diffused-5mm-led-pack-5-leds-each-in-5-colors_x.jpg', pins: [
    { id: 'anode', label: 'Anoda (+)', direction: 'input', required: true },
    { id: 'cathode', label: 'Katoda (−)', direction: 'ground', required: true },
  ] },
  { id: 'resistor-v1', name: 'Resistor 220 Ω', kind: 'resistor', description: 'Resistor axial 220 Ω; nilai nominal dapat diubah.', color: '#e4bd76', imageUrl: 'https://www.sparkfun.com/media/catalog/product/cache/f8158826193ba5faa8b862a9bd1eb9e9/1/7/17994-Resistor_220_Ohm_1_4th_Watt_PTH-01.jpg', pins: [
    { id: 'a', label: 'Pin A', direction: 'passive' }, { id: 'b', label: 'Pin B', direction: 'passive' },
  ] },
  { id: 'button-v1', name: 'Push button', kind: 'button', description: 'Tactile push button sesaat.', color: '#66d7b0', imageUrl: 'https://cdn.sparkfun.com/assets/parts/1/2/2/1/8/14460-02.jpg', pins: [
    { id: 'signal', label: 'Signal', direction: 'output' }, { id: 'gnd', label: 'GND', direction: 'ground' },
  ] },
  { id: 'dht22-am2302', name: 'DHT22 / AM2302', kind: 'sensor', description: 'Sensor suhu dan kelembapan digital · simulasi pembacaan belum tersedia.', color: '#50c7c0', imageUrl: 'https://www.addicore.com/cdn/shop/products/182-3.jpg?v=1689655320&width=1214', pins: [{ id: 'vcc', label: 'VCC', direction: 'power' }, { id: 'data', label: 'DATA', direction: 'output' }, { id: 'gnd', label: 'GND', direction: 'ground' }] },
  { id: 'hc-sr04-module', name: 'HC-SR04', kind: 'sensor', description: 'Ultrasonic trigger/echo module · distance simulation belum tersedia.', color: '#50c7c0', imageUrl: 'https://cdn.sparkfun.com/assets/parts/1/3/5/0/8/15569-Ultrasonic_Distance_Sensor_-_HC-SR04-04a.jpg', pins: [{ id: 'vcc', label: 'VCC', direction: 'power' }, { id: 'trig', label: 'TRIG', direction: 'input' }, { id: 'echo', label: 'ECHO', direction: 'output' }, { id: 'gnd', label: 'GND', direction: 'ground' }] },
  { id: 'hc05-module', name: 'HC-05 Bluetooth', kind: 'communication', description: 'Bluetooth Classic UART module · radio simulation belum tersedia.', color: '#9d8ae8', imageUrl: 'https://wds-service-1258344699.file.myqcloud.com/20/12636/jpg/1665215171174baf40ff51a327f1c.jpg?version=1665215169', pins: [{ id: 'vcc', label: 'VCC', direction: 'power' }, { id: 'gnd', label: 'GND', direction: 'ground' }, { id: 'txd', label: 'TXD', direction: 'output' }, { id: 'rxd', label: 'RXD', direction: 'input' }, { id: 'key', label: 'KEY', direction: 'input' }, { id: 'state', label: 'STATE', direction: 'output' }] },
  { id: 'sg90-servo', name: 'Servo SG90', kind: 'servo', description: 'Micro servo PWM · gerak servo belum disimulasikan.', color: '#e5a66e', imageUrl: 'https://thepihut.com/cdn/shop/products/towerpro-servo-motor-sg90-analog-towerpro-103049-40329594536131_1500x.jpg?v=1680171455', pins: [{ id: 'signal', label: 'SIGNAL', direction: 'input' }, { id: 'vcc', label: 'V+', direction: 'power' }, { id: 'gnd', label: 'GND', direction: 'ground' }] },
  { id: 'l298n-module', name: 'L298N Driver', kind: 'driver', description: 'Dual H-bridge motor driver · motor simulation belum tersedia.', color: '#e17d72', imageUrl: 'https://harishprojects.com/cdn/shop/files/MotorDriver_L2982ADualMotor_harishprojects_91.webp?v=1743923982&width=1445', pins: [{ id: 'vmotor', label: 'VMOTOR', direction: 'power' }, { id: 'gnd', label: 'GND', direction: 'ground' }, { id: 'ena', label: 'ENA', direction: 'input' }, { id: 'in1', label: 'IN1', direction: 'input' }, { id: 'in2', label: 'IN2', direction: 'input' }, { id: 'out1', label: 'OUT1', direction: 'output' }, { id: 'out2', label: 'OUT2', direction: 'output' }, { id: 'enb', label: 'ENB', direction: 'input' }, { id: 'in3', label: 'IN3', direction: 'input' }, { id: 'in4', label: 'IN4', direction: 'input' }, { id: 'out3', label: 'OUT3', direction: 'output' }, { id: 'out4', label: 'OUT4', direction: 'output' }] },
  { id: 'breadboard-half-v1', name: 'Breadboard half-size', kind: 'breadboard', description: 'Papan solderless dengan terminal strip terpisah kanal tengah dan rail daya.', color: '#a78bfa', imageUrl: 'https://cdn-shop.adafruit.com/970x728/64-08.jpg', pins: [
    { id: 'rail-plus', label: 'Rail +', direction: 'power' }, { id: 'rail-minus', label: 'Rail −', direction: 'ground' },
  ] },
];

export const getDefinition = (id: string) => COMPONENTS.find((component) => component.id === id);
export const createId = (prefix: string) => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 10)}`;
export function createCircuit(): CircuitDocument {
  const now = new Date().toISOString();
  const board = { instanceId: createId('part'), componentDefinitionId: 'arduino-uno-r3', position: { x: 110, y: 200 }, rotation: 0, properties: { outputPinId: 'd2' } };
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
