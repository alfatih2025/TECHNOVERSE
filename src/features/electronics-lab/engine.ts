import { COMPONENTS, type CircuitDocument, type CircuitPinReference, type CircuitValidationIssue, type SimulationSnapshot } from './model';

const pinExists = (circuit: CircuitDocument, ref: CircuitPinReference) => {
  const component = circuit.components.find((item) => item.instanceId === ref.componentInstanceId);
  return Boolean(component && COMPONENTS.find((definition) => definition.id === component.componentDefinitionId)?.pins.some((pin) => pin.id === ref.pinId));
};

export function validateCircuit(circuit: CircuitDocument): CircuitValidationIssue[] {
  const issues: CircuitValidationIssue[] = [];
  const pinKeys = new Set<string>();
  const duplicateKeys = new Set<string>();
  for (const wire of circuit.wires) {
    if (!pinExists(circuit, wire.from) || !pinExists(circuit, wire.to)) {
      issues.push({ severity: 'error', code: 'invalid-pin', message: 'Kabel menunjuk pin yang tidak tersedia.', explanation: 'Hapus kabel ini atau sambungkan ulang ke pin yang terlihat pada komponen.', componentIds: [wire.from.componentInstanceId, wire.to.componentInstanceId] });
      continue;
    }
    if (wire.from.componentInstanceId === wire.to.componentInstanceId && wire.from.pinId === wire.to.pinId) {
      issues.push({ severity: 'error', code: 'same-pin', message: 'Kedua ujung kabel tersambung ke pin yang sama.', explanation: 'Pilih dua pin yang berbeda untuk membentuk sambungan.', componentIds: [wire.from.componentInstanceId] });
    }
    const key = [ `${wire.from.componentInstanceId}:${wire.from.pinId}`, `${wire.to.componentInstanceId}:${wire.to.pinId}` ].sort().join('|');
    if (duplicateKeys.has(key)) issues.push({ severity: 'warning', code: 'duplicate-wire', message: 'Sambungan ini sudah ada.', explanation: 'Kabel ganda tidak menambah konektivitas pada model edukatif ini.', componentIds: [wire.from.componentInstanceId, wire.to.componentInstanceId] });
    duplicateKeys.add(key);
    pinKeys.add(`${wire.from.componentInstanceId}:${wire.from.pinId}`);
    pinKeys.add(`${wire.to.componentInstanceId}:${wire.to.pinId}`);
  }
  for (const component of circuit.components) {
    const definition = COMPONENTS.find((item) => item.id === component.componentDefinitionId);
    if (!definition) {
      issues.push({ severity: 'error', code: 'unsupported-component', message: 'Jenis komponen ini tidak didukung.', explanation: 'Impor komponen dari katalog versi yang didukung.', componentIds: [component.instanceId] });
      continue;
    }
    for (const pin of definition.pins) {
      if (pin.required && !pinKeys.has(`${component.instanceId}:${pin.id}`)) {
        issues.push({ severity: 'warning', code: 'unconnected-pin', message: `${definition.name}: ${pin.label} belum tersambung.`, explanation: 'Periksa pin ini sebelum menjalankan demonstrasi.', componentIds: [component.instanceId] });
      }
    }
  }
  if (circuit.components.length === 1) issues.push({ severity: 'info', code: 'empty-circuit', message: 'Tambahkan komponen untuk mulai bereksperimen.', explanation: 'Pilih LED dan resistor dari katalog, lalu sambungkan pin pada papan.', componentIds: [] });
  return issues;
}

function samePin(a: CircuitPinReference, b: CircuitPinReference) { return a.componentInstanceId === b.componentInstanceId && a.pinId === b.pinId; }
function connected(circuit: CircuitDocument, a: CircuitPinReference, b: CircuitPinReference) {
  return circuit.wires.some((wire) => (samePin(wire.from, a) && samePin(wire.to, b)) || (samePin(wire.from, b) && samePin(wire.to, a)));
}

export function tickDigitalDemo(circuit: CircuitDocument, elapsedMs: number): SimulationSnapshot {
  const board = circuit.components.find((component) => component.instanceId === circuit.boardId);
  const led = circuit.components.find((component) => COMPONENTS.find((definition) => definition.id === component.componentDefinitionId)?.kind === 'led');
  const gnd = circuit.components.find((component) => COMPONENTS.find((definition) => definition.id === component.componentDefinitionId)?.kind === 'board');
  const outputPinId = typeof board?.properties.outputPinId === 'string' ? board.properties.outputPinId : 'd2';
  const digitalOutputHigh = Math.floor(elapsedMs / 1000) % 2 === 0;
  const wired = Boolean(board && led && gnd && connected(circuit,
    { componentInstanceId: board.instanceId, pinId: outputPinId }, { componentInstanceId: led.instanceId, pinId: 'anode' }) &&
    connected(circuit, { componentInstanceId: led.instanceId, pinId: 'cathode' }, { componentInstanceId: gnd.instanceId, pinId: 'gnd' }));
  return { status: 'running', elapsedMs, digitalOutputHigh, ledOn: wired && digitalOutputHigh, message: wired ? (digitalOutputHigh ? `${outputPinId === 'd2' ? 'D2' : outputPinId.toUpperCase()} HIGH · LED menyala (model digital)` : `${outputPinId === 'd2' ? 'D2' : outputPinId.toUpperCase()} LOW · LED mati (model digital)`) : `Sambungkan ${outputPinId === 'd2' ? 'D2' : outputPinId.toUpperCase()} → Anoda LED dan Katoda LED → GND untuk demonstrasi ini.` };
}
