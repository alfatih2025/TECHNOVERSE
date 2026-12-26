import { describe, expect, it } from 'vitest';
import { tickDigitalDemo, validateCircuit } from './engine';
import { createCircuit, type CircuitDocument } from './model';

describe('electronics circuit model', () => {
  it('warns about unconnected required pins in the starter circuit', () => {
    const circuit = createCircuit();
    expect(validateCircuit(circuit).some((issue) => issue.code === 'empty-circuit')).toBe(true);
  });

  it('runs the supported D2-to-LED digital example deterministically', () => {
    const circuit = createCircuit();
    const board = circuit.components[0];
    const led = { instanceId: 'led-1', componentDefinitionId: 'led-red-v1', position: { x: 300, y: 100 }, rotation: 0, properties: {} };
    const wired: CircuitDocument = {
      ...circuit,
      components: [...circuit.components, led],
      wires: [
        { id: 'wire-1', from: { componentInstanceId: board.instanceId, pinId: 'd2' }, to: { componentInstanceId: led.instanceId, pinId: 'anode' }, color: '#58c7df' },
        { id: 'wire-2', from: { componentInstanceId: led.instanceId, pinId: 'cathode' }, to: { componentInstanceId: board.instanceId, pinId: 'gnd' }, color: '#58c7df' },
      ],
    };
    expect(tickDigitalDemo(wired, 0).ledOn).toBe(true);
    expect(tickDigitalDemo(wired, 1_000).ledOn).toBe(false);
    expect(tickDigitalDemo(wired, 0)).toEqual(tickDigitalDemo(wired, 0));
  });
});
