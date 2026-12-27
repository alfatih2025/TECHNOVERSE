import { useEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import { Activity, Box, Cable, CircleHelp, Copy, Download, Gauge, Minus, MousePointer2, Plus, Radio, Cog, RotateCw, Save, Trash2, Undo2, Redo2, Upload, X, Pause } from 'lucide-react';
import { COMPONENTS, createCircuit, createId, getDefinition, isCircuitDocument, type CircuitDocument, type CircuitPinReference, type CircuitWire, type PlacedComponent, type Point, type SimulationSnapshot } from './model';
import { tickDigitalDemo, validateCircuit } from './engine';
import './electronics-lab.css';

const STORE_KEY = 'technoverse.electronics-lab.circuit.v1';
const BOARD_W = 184;
const CARD_W = 144;
const CARD_H = 82;
const GRID = 20;
const emptySimulation: SimulationSnapshot = { status: 'idle', elapsedMs: 0, digitalOutputHigh: false, ledOn: false, message: 'Jalankan demo digital untuk melihat perubahan keluaran GPIO.' };

function dimensions(component: CircuitDocument['components'][number]) {
  const definition = getDefinition(component.componentDefinitionId);
  return { width: definition?.kind === 'board' ? BOARD_W : CARD_W, height: definition?.kind === 'breadboard' ? 92 : CARD_H };
}
function pinPosition(component: CircuitDocument['components'][number], pinIndex: number, total: number): Point {
  const { width, height } = dimensions(component);
  const x = component.position.x + (total === 1 ? width / 2 : 14 + (pinIndex * (width - 28)) / (total - 1));
  return { x, y: component.position.y + (pinIndex % 2 === 0 ? 0 : height) };
}
function pinAt(component: CircuitDocument['components'][number], ref: CircuitPinReference) { return getDefinition(component.componentDefinitionId)?.pins.findIndex((pin) => pin.id === ref.pinId) ?? -1; }
function worldPinPosition(component: CircuitDocument['components'][number], pinIndex: number, total: number): Point {
  const raw = pinPosition(component, pinIndex, total);
  const { width, height } = dimensions(component);
  const radians = (component.rotation * Math.PI) / 180;
  const dx = raw.x - (component.position.x + width / 2);
  const dy = raw.y - (component.position.y + height / 2);
  return { x: component.position.x + width / 2 + dx * Math.cos(radians) - dy * Math.sin(radians), y: component.position.y + height / 2 + dx * Math.sin(radians) + dy * Math.cos(radians) };
}
function wirePath(circuit: CircuitDocument, wire: CircuitWire) {
  const fromComponent = circuit.components.find((item) => item.instanceId === wire.from.componentInstanceId);
  const toComponent = circuit.components.find((item) => item.instanceId === wire.to.componentInstanceId);
  if (!fromComponent || !toComponent) return '';
  const fromDef = getDefinition(fromComponent.componentDefinitionId);
  const toDef = getDefinition(toComponent.componentDefinitionId);
  const a = worldPinPosition(fromComponent, pinAt(fromComponent, wire.from), fromDef?.pins.length ?? 1);
  const b = worldPinPosition(toComponent, pinAt(toComponent, wire.to), toDef?.pins.length ?? 1);
  const bend = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${bend} ${a.y}, ${bend} ${b.y}, ${b.x} ${b.y}`;
}

export function ElectronicsLabPage() {
  const [circuit, setCircuit] = useState<CircuitDocument>(() => {
    try { const saved = localStorage.getItem(STORE_KEY); if (saved) { const parsed: unknown = JSON.parse(saved); if (isCircuitDocument(parsed)) { const board = parsed.components.find((item) => item.instanceId === parsed.boardId); if (board?.componentDefinitionId === 'edu-board-v1') return { ...parsed, components: parsed.components.map((item) => item.instanceId === parsed.boardId ? { ...item, componentDefinitionId: 'arduino-uno-r3', properties: { ...item.properties, outputPinId: 'd2' } } : item) }; return parsed; } } } catch { /* Corrupt local data is ignored with the starter circuit. */ }
    return createCircuit();
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wireStart, setWireStart] = useState<CircuitPinReference | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [tool, setTool] = useState<'select' | 'wire'>('select');
  const [zoom, setZoom] = useState(1);
  const [saved, setSaved] = useState(false);
  const [sim, setSim] = useState(emptySimulation);
  const [panel, setPanel] = useState<'components' | 'properties' | 'console' | 'closed'>('closed');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const history = useRef<CircuitDocument[]>([]);
  const future = useRef<CircuitDocument[]>([]);
  const drag = useRef<{ id: string; pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const simClock = useRef<number | null>(null);
  const circuitRef = useRef(circuit);
  circuitRef.current = circuit;
  const issues = useMemo(() => validateCircuit(circuit), [circuit]);
  const selected = circuit.components.find((component) => component.instanceId === selectedId) ?? null;
  const filtered = COMPONENTS.filter((component) => component.id !== 'edu-board-v1' && component.name.toLowerCase().includes(search.toLowerCase()));

  useEffect(() => () => { if (simClock.current !== null) window.clearInterval(simClock.current); }, []);
  const update = (next: CircuitDocument | ((current: CircuitDocument) => CircuitDocument)) => {
    history.current.push(circuit);
    if (history.current.length > 60) history.current.shift();
    future.current = [];
    setCircuit((current) => {
      const value = typeof next === 'function' ? next(current) : next;
      return { ...value, updatedAt: new Date().toISOString() };
    });
    setSaved(false);
  };
  const undo = () => { const prev = history.current.pop(); if (!prev) return; future.current.push(circuit); setCircuit(prev); setSaved(false); };
  const redo = () => { const next = future.current.pop(); if (!next) return; history.current.push(circuit); setCircuit(next); setSaved(false); };
  const addComponent = (definitionId: string) => {
    const definition = getDefinition(definitionId); if (!definition) return;
    const component: PlacedComponent = { instanceId: createId('part'), componentDefinitionId: definition.id, position: { x: 350 + (circuit.components.length % 3) * 35, y: 140 + (circuit.components.length % 4) * 85 }, rotation: 0, properties: definition.kind === 'resistor' ? { resistanceOhms: 220 } : definition.gpioPins ? { outputPinId: definition.gpioPins[0] } : {} };
    update((current) => {
      const oldBoards = definition.kind === 'board' ? current.components.filter((item) => getDefinition(item.componentDefinitionId)?.kind === 'board').map((item) => item.instanceId) : [];
      return { ...current, boardId: definition.kind === 'board' ? component.instanceId : current.boardId, components: [...current.components.filter((item) => !oldBoards.includes(item.instanceId)), component], wires: current.wires.filter((wire) => !oldBoards.includes(wire.from.componentInstanceId) && !oldBoards.includes(wire.to.componentInstanceId)) };
    }); setSelectedId(component.instanceId); setPanel('properties'); setToast(`${definition.name} ditambahkan.`);
  };
  const removeWire = () => { if (!selectedWireId) return; update((current) => ({ ...current, wires: current.wires.filter((wire) => wire.id !== selectedWireId) })); setSelectedWireId(null); setToast('Kabel dihapus.'); };
  const removeSelected = () => { if (!selected) return; if (selected.instanceId === circuit.boardId) { setToast('Board aktif tidak dapat dihapus. Tambahkan board lain untuk menggantinya.'); return; } update((current) => ({ ...current, components: current.components.filter((item) => item.instanceId !== selected.instanceId), wires: current.wires.filter((wire) => wire.from.componentInstanceId !== selected.instanceId && wire.to.componentInstanceId !== selected.instanceId) })); setSelectedId(null); setWireStart(null); };
  const duplicateSelected = () => { if (!selected) return; const copy = { ...selected, instanceId: createId('part'), position: { x: selected.position.x + 35, y: selected.position.y + 35 }, properties: { ...selected.properties } }; update((current) => ({ ...current, components: [...current.components, copy] })); setSelectedId(copy.instanceId); };
  const beginSimulation = () => {
    if (simClock.current !== null) window.clearInterval(simClock.current);
    setSim({ ...tickDigitalDemo(circuit, 0), status: 'running' });
    simClock.current = window.setInterval(() => setSim((current) => tickDigitalDemo(circuitRef.current, current.elapsedMs + 250)), 250);
    setPanel('console');
  };
  const pauseSimulation = () => {
    if (simClock.current !== null) window.clearInterval(simClock.current);
    simClock.current = null;
    setSim((current) => ({ ...current, status: 'paused', message: 'Demonstrasi dijeda.' }));
  };
  const stopSimulation = () => { if (simClock.current !== null) window.clearInterval(simClock.current); simClock.current = null; setSim((current) => ({ ...current, status: 'stopped', message: 'Demonstrasi dihentikan.' })); };
  const resetSimulation = () => { if (simClock.current !== null) window.clearInterval(simClock.current); simClock.current = null; setSim(emptySimulation); };
  const saveCircuit = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(circuit)); setSaved(true); setToast('Rangkaian tersimpan di perangkat ini.'); } catch { setToast('Penyimpanan lokal tidak tersedia pada browser ini.'); } };
  const exportCircuit = () => { const blob = new Blob([JSON.stringify(circuit, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `${circuit.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'rangkaian'}.json`; link.click(); URL.revokeObjectURL(url); };
  const importCircuit = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
    if (file.size > 250_000) { setToast('File terlalu besar. Maksimal 250 KB.'); return; }
    try { const parsed: unknown = JSON.parse(await file.text()); if (!isCircuitDocument(parsed)) throw new Error('format');
      const known = parsed.components.every((item) => Boolean(getDefinition(item.componentDefinitionId)));
      if (!known) throw new Error('component');
      update(parsed); setSelectedId(null); setToast('Rangkaian JSON berhasil dibuka.');
    } catch { setToast('File tidak cocok dengan format rangkaian TECHNOVERSE versi 1.'); }
  };
  const onPointerDown = (event: PointerEvent<SVGGElement>, id: string) => {
    if (tool !== 'select') return;
    event.stopPropagation(); const component = circuit.components.find((item) => item.instanceId === id); if (!component) return;
    setSelectedId(id); setPanel('properties');
    drag.current = { id, pointerX: event.clientX, pointerY: event.clientY, startX: component.position.x, startY: component.position.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return; const currentDrag = drag.current;
    const deltaX = (event.clientX - currentDrag.pointerX) / zoom; const deltaY = (event.clientY - currentDrag.pointerY) / zoom;
    setCircuit((current) => ({ ...current, components: current.components.map((component) => component.instanceId === currentDrag.id ? { ...component, position: { x: Math.max(8, currentDrag.startX + deltaX), y: Math.max(12, currentDrag.startY + deltaY) } } : component) })); setSaved(false);
  };
  const finishDrag = () => { if (drag.current) { history.current.push(circuit); future.current = []; drag.current = null; } };
  const choosePin = (ref: CircuitPinReference) => {
    setSelectedId(ref.componentInstanceId); setSelectedWireId(null);
    if (tool !== 'wire') { setTool('wire'); setWireStart(ref); setToast('Pin awal dipilih. Pilih pin tujuan untuk menyelesaikan kabel.'); return; }
    if (!wireStart) { setWireStart(ref); return; }
    if (wireStart.componentInstanceId === ref.componentInstanceId && wireStart.pinId === ref.pinId) { setWireStart(null); setToast('Pilih pin yang berbeda.'); return; }
    update((current) => ({ ...current, wires: [...current.wires, { id: createId('wire'), from: wireStart, to: ref, color: '#58c7df' }] })); setWireStart(null); setTool('select'); setToast('Kabel dibuat antar pin.');
  };

  return <section className="electronics-lab" aria-label="Virtual Electronics Lab">
    <header className="el-header"><div><span className="el-eyebrow">VIRTUAL ELECTRONICS LAB</span><h1>{circuit.name}</h1><p>Rancang rangkaian dan pelajari koneksi digital sederhana.</p></div><div className="el-toolbar" aria-label="Kontrol rangkaian">
      <button type="button" onClick={saveCircuit} title="Simpan lokal"><Save size={16}/><span>{saved ? 'Tersimpan' : 'Simpan'}</span></button><button type="button" onClick={undo} disabled={!history.current.length} title="Urungkan"><Undo2 size={16}/></button><button type="button" onClick={redo} disabled={!future.current.length} title="Ulangi"><Redo2 size={16}/></button><button type="button" onClick={exportCircuit}><Download size={16}/><span>Ekspor</span></button><button type="button" onClick={() => fileInput.current?.click()}><Upload size={16}/><span>Buka JSON</span></button><input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={importCircuit}/>
    </div></header>
    <div className="el-layout">
      <aside className={`el-panel el-palette ${panel === 'components' ? 'is-open' : ''}`} aria-label="Katalog komponen"><div className="el-panel-head"><div><span className="el-eyebrow">KATALOG</span><h2>Komponen</h2></div><button className="el-mobile-close" type="button" onClick={() => setPanel('closed')} aria-label="Tutup katalog"><X size={16}/></button></div><label className="el-search"><span className="sr-only">Cari komponen</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari komponen…"/></label><div className="el-component-list">{filtered.map((component) => <button className="el-component-option" type="button" key={component.id} onClick={() => addComponent(component.id)}><span className="el-component-icon" style={{ color: component.color }}>{component.kind === 'breadboard' ? <Box size={18}/> : component.kind === 'board' ? <Gauge size={18}/> : component.kind === 'resistor' || component.kind === 'driver' ? <Activity size={18}/> : component.kind === 'sensor' ? <Gauge size={18}/> : component.kind === 'servo' ? <Cog size={18}/> : component.kind === 'communication' ? <Radio size={18}/> : <Cable size={18}/>}</span><span><strong>{component.name}</strong><small>{component.description}</small></span><Plus size={15}/></button>)}</div><div className="el-catalog-note"><CircleHelp size={15}/><span>Katalog lab edukatif. ESP32-DevKitC V4 menyediakan pin virtual GPIO2, 4, 5, 18–27, 32, dan 33 untuk demo digital.</span></div></aside>
      <section className="el-workspace" aria-label="Workspace rangkaian"><div className="el-canvas-toolbar"><div className="el-toolgroup"><button type="button" className={tool === 'select' ? 'active' : ''} onClick={() => { setTool('select'); setWireStart(null); }} aria-pressed={tool === 'select'} title="Pilih dan pindahkan"><MousePointer2 size={15}/>Pilih</button><button type="button" className={tool === 'wire' ? 'active' : ''} onClick={() => { setTool('wire'); setWireStart(null); }} aria-pressed={tool === 'wire'} title="Pilih dua pin untuk membuat kabel"><Cable size={15}/>Kabel</button></div><div className="el-toolgroup">{selectedWireId && <button type="button" onClick={removeWire} title="Hapus kabel terpilih"><Trash2 size={14}/>Hapus kabel</button>}<button type="button" onClick={() => setZoom((value) => Math.max(.65, value - .1))} aria-label="Perkecil canvas"><Minus size={15}/></button><span>{Math.round(zoom * 100)}%</span><button type="button" onClick={() => setZoom((value) => Math.min(1.5, value + .1))} aria-label="Perbesar canvas"><Plus size={15}/></button></div></div>
        <div className="el-canvas-scroll"><svg className="el-canvas" viewBox={`0 0 ${900 / zoom} ${540 / zoom}`} role="application" aria-label="Canvas rangkaian. Pilih mode kabel lalu pilih dua pin untuk menghubungkannya." onPointerMove={onPointerMove} onPointerUp={finishDrag} onPointerCancel={finishDrag}>
          <defs><pattern id="el-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#29405a"/></pattern><filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="100%" height="100%" fill="url(#el-grid)"/>
          <g className="el-wires">{circuit.wires.map((wire) => <path key={wire.id} d={wirePath(circuit, wire)} stroke={wire.color} className={selectedWireId === wire.id ? 'selected' : ''} role="button" tabIndex={0} aria-label={`Kabel antara pin ${wire.from.pinId} dan ${wire.to.pinId}`} onClick={(event) => { event.stopPropagation(); setSelectedWireId(wire.id); setSelectedId(null); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedWireId(wire.id); setSelectedId(null); } }}/>) }</g>
          {circuit.components.map((component) => { const definition = getDefinition(component.componentDefinitionId); if (!definition) return null; const { width, height } = dimensions(component); const pins = definition.pins; const led = definition.kind === 'led';
            return <g className={`el-part ${selectedId === component.instanceId ? 'selected' : ''}`} key={component.instanceId} transform={`translate(${component.position.x} ${component.position.y}) rotate(${component.rotation} ${width / 2} ${height / 2})`} onPointerDown={(event) => onPointerDown(event, component.instanceId)}>
              <rect className="el-part-card" width={width} height={height} rx="10"/><rect className="el-part-accent" width="4" height={height} rx="2" fill={definition.color}/><text className="el-part-title" x="14" y="26">{definition.name}</text><text className="el-part-subtitle" x="14" y="43">{definition.kind === 'board' ? (definition.gpioPins ? `${String(component.properties.outputPinId ?? definition.gpioPins[0]).toUpperCase()} · output virtual` : 'digital · power · ground') : definition.kind === 'resistor' ? `${component.properties.resistanceOhms ?? 220} Ω · pasif` : definition.kind === 'led' ? (sim.ledOn ? 'ON · digital demo' : 'polarized · virtual') : definition.kind === 'breadboard' ? 'terminal strips · split rails' : definition.kind === 'sensor' ? 'sensor · wiring only' : definition.kind === 'servo' ? 'PWM · wiring only' : definition.kind === 'driver' ? 'H-bridge · wiring only' : definition.kind === 'communication' ? 'UART · wiring only' : 'digital input · virtual'}</text>{definition.imageUrl&&<><rect x={width - 70} y={47} width={62} height={33} rx={3} fill="#f5f6f7" stroke="#476075"/><image href={definition.imageUrl} x={width - 68} y={48} width={58} height={31} preserveAspectRatio="xMidYMid meet"/></>}
              {led && <circle className={`el-led ${sim.ledOn ? 'lit' : ''}`} cx={width - 17} cy="19" r="5"/>}
              {pins.map((pin, index) => { const pos = pinPosition(component, index, pins.length); const localX = pos.x - component.position.x; const localY = pos.y - component.position.y; const startSelected = wireStart?.componentInstanceId === component.instanceId && wireStart.pinId === pin.id; return <g className={`el-pin ${startSelected ? 'wire-start' : ''}`} key={pin.id} transform={`translate(${localX} ${localY})`} role="button" tabIndex={0} aria-label={`${definition.name}, ${pin.label}${pin.required ? ', wajib' : ''}`} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); choosePin({ componentInstanceId: component.instanceId, pinId: pin.id }); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choosePin({ componentInstanceId: component.instanceId, pinId: pin.id }); } }}><circle r="8"/><circle className="el-pin-core" r="3"/><text x={localX < width / 2 ? -11 : 11} y="3" textAnchor={localX < width / 2 ? 'end' : 'start'}>{pin.label}</text></g>; })}
            </g>;
          })}
        </svg></div><div className="el-canvas-footer"><span><span className="el-status-dot"/> {tool === 'wire' ? wireStart ? 'Pilih pin tujuan' : 'Pilih pin awal' : 'Canvas siap'}</span><span>Geser kanvas untuk menjelajah · pilih pin untuk menyambungkan</span></div>
      </section>
      <aside className={`el-panel el-details ${panel === 'properties' ? 'is-open' : ''}`} aria-label="Properti dan validasi"><div className="el-panel-head"><div><span className="el-eyebrow">INSPEKTOR</span><h2>Properti</h2></div><button className="el-mobile-close" type="button" onClick={() => setPanel('closed')} aria-label="Tutup properti"><X size={16}/></button></div>
        <label className="el-field">Nama rangkaian<input value={circuit.name} onChange={(event) => update((current) => ({ ...current, name: event.target.value }))}/></label>
        {selected ? <div className="el-selected"><div className="el-selected-heading"><span style={{ color: getDefinition(selected.componentDefinitionId)?.color }}>●</span><strong>{getDefinition(selected.componentDefinitionId)?.name}</strong></div><p>{getDefinition(selected.componentDefinitionId)?.description}</p>{getDefinition(selected.componentDefinitionId)?.kind === 'resistor' && <label className="el-field">Nilai nominal (Ω)<input type="number" min="1" value={Number(selected.properties.resistanceOhms ?? 220)} onChange={(event) => update((current) => ({ ...current, components: current.components.map((item) => item.instanceId === selected.instanceId ? { ...item, properties: { ...item.properties, resistanceOhms: Math.max(1, Number(event.target.value) || 1) } } : item) }))}/></label>}{getDefinition(selected.componentDefinitionId)?.gpioPins && <label className="el-field">Pin keluaran simulasi<select value={String(selected.properties.outputPinId ?? getDefinition(selected.componentDefinitionId)?.gpioPins?.[0])} onChange={(event) => update((current) => ({ ...current, components: current.components.map((item) => item.instanceId === selected.instanceId ? { ...item, properties: { ...item.properties, outputPinId: event.target.value } } : item) }))}>{getDefinition(selected.componentDefinitionId)?.gpioPins?.map((pin) => <option key={pin} value={pin}>{pin.toUpperCase()}</option>)}</select><small>Virtual digital output · GPIO34–39 input-only; GPIO6–11 reserved for flash.</small></label>}<div className="el-action-row"><button type="button" onClick={() => update((current) => ({ ...current, components: current.components.map((item) => item.instanceId === selected.instanceId ? { ...item, rotation: (item.rotation + 90) % 360 } : item) }))}><RotateCw size={14}/>Putar 90°</button><button type="button" onClick={duplicateSelected}><Copy size={14}/>Duplikat</button><button type="button" className="danger" onClick={removeSelected}><Trash2 size={14}/>Hapus</button></div></div> : <div className="el-empty"><MousePointer2 size={20}/><span>Pilih komponen untuk melihat properti, atau tambahkan komponen dari katalog.</span></div>}
        <div className="el-validation"><div className="el-subhead"><h3>Validasi sambungan</h3><span>{issues.filter((item) => item.severity === 'error').length} error · {issues.filter((item) => item.severity === 'warning').length} catatan</span></div>{issues.slice(0, 5).map((issue, index) => <div className={`el-issue ${issue.severity}`} key={`${issue.code}-${index}`}><strong>{issue.message}</strong><small>{issue.explanation}</small></div>)}<p className="el-disclaimer">Validasi terbatas pada model edukatif dan tidak menggantikan pemeriksaan desain listrik profesional.</p></div>
      </aside>
    </div>
    <section className={`el-console ${panel === 'console' ? 'is-open' : ''}`} aria-label="Konsol demonstrasi"><div className="el-console-head"><div><span className="el-eyebrow">SIMULASI DIGITAL TERBATAS</span><h2>Demo keluaran digital</h2></div><div className="el-console-actions"><button type="button" onClick={beginSimulation} disabled={sim.status === 'running'}><Activity size={14}/>{sim.status === 'paused' ? 'Lanjutkan' : 'Jalankan'}</button><button type="button" onClick={pauseSimulation} disabled={sim.status !== 'running'}><Pause size={14}/>Jeda</button><button type="button" onClick={stopSimulation} disabled={sim.status !== 'running' && sim.status !== 'paused'}>Stop</button><button type="button" onClick={resetSimulation}>Reset</button></div><button className="el-mobile-close" type="button" onClick={() => setPanel('closed')} aria-label="Tutup konsol"><X size={16}/></button></div><div className="el-console-body"><span className={`el-sim-led ${sim.ledOn ? 'lit' : ''}`}/><span>{sim.message}</span><span className="el-sim-time">{(sim.elapsedMs / 1000).toFixed(2)} s</span></div><p>Model ini mengganti keadaan GPIO terpilih secara deterministik tiap detik dan memeriksa sambungan langsung LED. Tidak menghitung tegangan, arus, atau perilaku analog.</p></section>
    <nav className="el-mobile-tabs" aria-label="Panel lab"><button type="button" className={panel === 'components' ? 'active' : ''} onClick={() => setPanel((current) => current === 'components' ? 'closed' : 'components')}><Plus size={15}/>Komponen</button><button type="button" className={panel === 'properties' ? 'active' : ''} onClick={() => setPanel((current) => current === 'properties' ? 'closed' : 'properties')}><MousePointer2 size={15}/>Properti</button><button type="button" className={panel === 'console' ? 'active' : ''} onClick={() => setPanel((current) => current === 'console' ? 'closed' : 'console')}><Activity size={15}/>Demo</button></nav>
    {toast && <div className="el-toast" role="status" onAnimationEnd={() => setToast('')}>{toast}</div>}
  </section>;
}
