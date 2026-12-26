import { Component, lazy, Suspense, useMemo, useRef, useState, type ChangeEvent, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileUp, RotateCcw, Save, Trash2, Copy, Plus, Move3D, Rotate3D, Grid3X3, CircleHelp, Search, Cuboid, ChevronRight } from 'lucide-react';
import type { RobotAssemblyDocument, RobotAssemblyPart, Vec3 } from './model';
import { CATALOG, createStarterAssembly, exportRobotSimulationConfig, validateAssembly } from './model';
import './robotics-lab.css';

const RoboticsScene = lazy(() => import('./Scene').then((module) => ({ default: module.RoboticsScene })));
const STORAGE_KEY = 'technoverse:robot-assembly:v1';

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { /* a recoverable fallback is shown below */ }
  render() {
    if (this.state.failed) return <div className="rl-scene-error" role="alert"><strong>3D viewport tidak dapat dibuka.</strong><span>Peramban atau perangkat ini mungkin tidak mendukung WebGL. Rangkaian tetap bisa diedit lewat daftar komponen.</span></div>;
    return this.props.children;
  }
}

const stamp = () => new Date().toISOString();
const copyVector = (value: Vec3): Vec3 => [...value];
const uid = () => `part-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;

export function RoboticsLab() {
  const [document, setDocument] = useState<RobotAssemblyDocument>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? validateAssembly(JSON.parse(stored)) : createStarterAssembly();
    } catch { return createStarterAssembly(); }
  });
  const [selectedId, setSelectedId] = useState<string | null>(document.rootPartId);
  const [snap, setSnap] = useState(true);
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate'>('translate');
  const [message, setMessage] = useState('Model awal siap diedit.');
  const [showExport, setShowExport] = useState(false);
  const [search, setSearch] = useState('');
  const importRef = useRef<HTMLInputElement>(null);
  const selected = document.parts.find((item) => item.instanceId === selectedId) ?? null;
  const selectedCatalog = selected ? CATALOG.find((item) => item.id === selected.componentId) : null;
  const simConfig = useMemo(() => exportRobotSimulationConfig(document), [document]);

  const update = (parts: RobotAssemblyPart[], extra?: Partial<RobotAssemblyDocument>) => setDocument((current) => ({ ...current, ...extra, parts, updatedAt: stamp() }));
  const addComponent = (componentId: string) => {
    if (document.parts.length >= 100) { setMessage('Batas 100 komponen tercapai.'); return; }
    const component = CATALOG.find((item) => item.id === componentId);
    if (!component) return;
    const parentId = document.rootPartId;
    const count = document.parts.filter((item) => item.componentId === componentId).length;
    const next: RobotAssemblyPart = {
      instanceId: uid(), componentId, parentId,
      positionMeters: [0, component.kind === 'wheel' ? -0.03 : 0.045 + count * 0.025, component.kind === 'wheel' ? 0.07 : 0],
      rotationRadians: [0, 0, 0], scale: [1, 1, 1], properties: {},
      attachmentPointId: `mount-${count + 1}`,
    };
    const compatibility = component.connectorType === 'frame' ? 'compatible' : 'visual-only';
    update([...document.parts, next], {
      attachmentLinks: [...document.attachmentLinks, { sourceInstanceId: parentId, sourceConnectorId: 'frame-mount', targetInstanceId: next.instanceId, targetConnectorId: component.connectorType, compatibility }],
    });
    setSelectedId(next.instanceId);
    setMessage(compatibility === 'compatible' ? `${component.name} ditambahkan sebagai pemasangan yang kompatibel.` : `${component.name} ditambahkan. Sambungan ini hanya visual.`);
  };

  const removeSelected = () => {
    if (!selected || selected.instanceId === document.rootPartId) { setMessage('Chassis root tidak bisa dihapus.'); return; }
    const ids = new Set([selected.instanceId]);
    let changed = true;
    while (changed) { changed = false; for (const part of document.parts) if (part.parentId && ids.has(part.parentId) && !ids.has(part.instanceId)) { ids.add(part.instanceId); changed = true; } }
    update(document.parts.filter((part) => !ids.has(part.instanceId)), { attachmentLinks: document.attachmentLinks.filter((link) => !ids.has(link.sourceInstanceId) && !ids.has(link.targetInstanceId)) });
    setSelectedId(document.rootPartId);
    setMessage('Komponen dan anak komponennya dihapus.');
  };

  const duplicateSelected = () => {
    if (!selected) return;
    if (document.parts.length >= 100) { setMessage('Batas 100 komponen tercapai.'); return; }
    const duplicate = { ...selected, instanceId: uid(), parentId: selected.parentId, positionMeters: [selected.positionMeters[0] + 0.025, selected.positionMeters[1], selected.positionMeters[2]] as Vec3, properties: { ...selected.properties } };
    update([...document.parts, duplicate]); setSelectedId(duplicate.instanceId); setMessage('Komponen digandakan.');
  };

  const setPosition = (axis: number, rawValue: string) => {
    if (!selected) return;
    const value = Number(rawValue);
    if (!Number.isFinite(value)) return;
    const positionMeters = copyVector(selected.positionMeters);
    const step = snap ? 0.005 : 0.001;
    positionMeters[axis] = Math.round(value / step) * step;
    update(document.parts.map((part) => part.instanceId === selected.instanceId ? { ...part, positionMeters } : part));
  };
  const transformPart = (id: string, positionMeters: Vec3, rotationRadians: Vec3) => {
    setDocument((current) => ({
      ...current,
      parts: current.parts.map((part) => part.instanceId === id ? { ...part, positionMeters, rotationRadians } : part),
      updatedAt: stamp(),
    }));
  };

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(document));
    setMessage('Assembly tersimpan di perangkat ini.');
  };
  const download = () => {
    const blob = new Blob([JSON.stringify(document, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = window.document.createElement('a'); anchor.href = url; anchor.download = `${document.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'robot'}.robot.json`; anchor.click();
    URL.revokeObjectURL(url); setMessage('File assembly berhasil diunduh.');
  };
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 250_000) { setMessage('File terlalu besar. Maksimal 250 KB.'); return; }
    try {
      const parsed = validateAssembly(JSON.parse(await file.text()));
      setDocument(parsed); setSelectedId(parsed.rootPartId); setMessage(`Assembly “${parsed.name}” berhasil dimuat.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'File tidak dapat dibaca.'); }
  };
  const resetCameraMessage = () => setMessage('Pilih komponen lalu tarik gizmo Geser/Putar. Drag area kosong untuk memutar kamera; scroll atau pinch untuk zoom.');

  const visibleComponents = CATALOG.filter((item) => `${item.name} ${item.category} ${item.nominalNote}`.toLowerCase().includes(search.toLowerCase()));
  const categories = [...new Set(visibleComponents.map((item) => item.category))];
  return <section className="robotics-lab" aria-labelledby="robotics-title">
    <header className="rl-header">
      <div className="rl-heading-block">
        <div className="rl-product-mark"><span><Cuboid size={18}/></span><div><strong>TECHNOVERSE</strong><small>ROBOT STUDIO <i/> WORKSPACE</small></div></div>
        <div className="rl-title-group"><h1 id="robotics-title">3D Robot Designer</h1><p>Rakit, atur, lalu uji assembly edukatifmu.</p></div>
        <label className="rl-design-name"><span>DESAIN</span><input value={document.name} maxLength={64} aria-label="Nama desain robot" onChange={(event) => setDocument((current) => ({ ...current, name: event.target.value, updatedAt: stamp() }))}/><ChevronRight size={14}/></label>
      </div>
      <div className="rl-actions">
        <Link className="rl-sim-link" to="/robotics-simulation" state={{ config: simConfig }}><Move3D size={15}/> Simulasi</Link>
        <button className="rl-save-action" type="button" onClick={save}><Save size={15}/>Simpan</button>
        <button type="button" onClick={download}><Download size={15}/>Ekspor</button>
        <button type="button" onClick={() => importRef.current?.click()}><FileUp size={15}/>Buka</button>
        <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={importFile} aria-label="Pilih file assembly robot" />
      </div>
    </header>
    <div className="rl-workspace">
      <aside className="rl-panel rl-palette" aria-label="Katalog komponen">
        <div className="rl-panel-heading"><div><span>PART LIBRARY</span><h2>Komponen</h2></div><span className="rl-library-count">{visibleComponents.length} parts</span></div>
        <label className="rl-search"><Search size={15}/><span className="sr-only">Cari komponen robot</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari komponen..."/><kbd>/</kbd></label>
        <p className="rl-library-hint">Pilih bagian untuk menambahkannya ke workplane.</p>
        {categories.length ? categories.map((category) => <div className="rl-category" key={category}><h3>{category}</h3>{visibleComponents.filter((item) => item.category === category).map((item) => <button className="rl-catalog-item" key={item.id} type="button" onClick={() => addComponent(item.id)}><span className="rl-color-chip" style={{ background: item.color }}/><span>{item.name}<small>{item.nominalNote}</small></span><span className="rl-add-part"><Plus size={14}/></span></button>)}</div>) : <p className="rl-empty-search">Tidak ada komponen yang cocok. Coba kata lain.</p>}
      </aside>
      <div className="rl-center">
        <div className="rl-toolbar" role="toolbar" aria-label="Alat assembly"><div className="rl-toolbar-group"><button className={transformMode === 'translate' ? 'rl-tool-active' : ''} type="button" aria-pressed={transformMode === 'translate'} onClick={() => setTransformMode('translate')}><Move3D size={15}/> Geser</button><button className={transformMode === 'rotate' ? 'rl-tool-active' : ''} type="button" aria-pressed={transformMode === 'rotate'} onClick={() => setTransformMode('rotate')}><Rotate3D size={15}/> Putar</button><button type="button" aria-pressed={snap} onClick={() => setSnap((value) => !value)}><Grid3X3 size={15}/> Snap {snap ? '5 mm' : 'mati'}</button><button type="button" onClick={duplicateSelected} disabled={!selected}><Copy size={15}/> Duplikat</button><button type="button" onClick={removeSelected} disabled={!selected || selected.instanceId === document.rootPartId}><Trash2 size={15}/> Hapus</button></div><span className="rl-toolbar-divider"/><label className="rl-drive-select">DRIVE<select value={document.driveType} aria-label="Jenis drivetrain" onChange={(event) => setDocument((current) => ({ ...current, driveType: event.target.value as RobotAssemblyDocument['driveType'], updatedAt: stamp() }))}><option value="differential-2wd">2WD</option><option value="skid-steer-4wd">4WD skid-steer</option><option value="none">Tanpa drive</option></select></label><button className="rl-view-help" type="button" onClick={resetCameraMessage} aria-label="Kontrol kamera"><CircleHelp size={16}/></button></div>
        <div className="rl-viewport"><SceneBoundary><Suspense fallback={<div className="rl-scene-loading">Menyiapkan workplane 3D…</div>}><RoboticsScene parts={document.parts} selectedId={selectedId} mode={transformMode} snap={snap} select={setSelectedId} transform={transformPart}/></Suspense></SceneBoundary><div className="rl-stage-label"><span className="rl-stage-live"/> WORKPLANE <i/> {document.parts.length} PARTS</div><div className="rl-axis-label">Y ↑ &nbsp; · &nbsp; Z →</div></div>
        <div className="rl-status" role="status"><i/> <span>{message}</span><small>SI UNITS · {document.parts.length}/100</small></div>
        <div className="rl-bottom-panels">
          <section className="rl-subpanel"><div className="rl-subheading"><div><span>HIERARCHY</span><h2>Assembly</h2></div><span className="rl-count">{document.parts.length} parts</span></div><ul className="rl-tree">{document.parts.map((part) => { const catalog = CATALOG.find((item) => item.id === part.componentId)!; return <li key={part.instanceId} className={part.parentId ? 'rl-child' : ''}><button type="button" aria-current={selectedId === part.instanceId ? 'true' : undefined} onClick={() => setSelectedId(part.instanceId)}><span className="rl-tree-dot" style={{ background: catalog.color }}/><span>{catalog.name}</span>{part.instanceId === document.rootPartId && <small>ROOT</small>}</button></li>; })}</ul></section>
          <section className="rl-subpanel"><div className="rl-subheading"><div><span>PHASE 7 INPUT</span><h2>Robot profile</h2></div></div><p className="rl-contract-summary">{simConfig.motors.length} motor · {simConfig.sensors.length} sensor · {simConfig.servos.length} servo</p><button className="rl-export-toggle" type="button" onClick={() => setShowExport((value) => !value)}>{showExport ? 'Sembunyikan' : 'Lihat'} export JSON</button>{showExport && <pre className="rl-export-json">{JSON.stringify(simConfig, null, 2)}</pre>}</section>
        </div>
      </div>
      <aside className="rl-panel rl-properties" aria-label="Properti komponen">
        <div className="rl-panel-heading"><div><span>INSPECTOR</span><h2>Properti</h2></div><RotateCcw size={16}/></div>
        {selected && selectedCatalog ? <><div className="rl-selected-card"><span className="rl-selected-mark" style={{ background: selectedCatalog.color }}/><div><strong>{selectedCatalog.name}</strong><small>{selectedCatalog.nominalNote}</small></div></div>
          <label className="rl-field">Instance ID <input readOnly value={selected.instanceId}/></label>
          <fieldset className="rl-vector"><legend>Posisi lokal · meter</legend>{(['X', 'Y', 'Z'] as const).map((axis, index) => <label key={axis}>{axis}<input type="number" step={snap ? '0.005' : '0.001'} value={selected.positionMeters[index]} onChange={(event) => setPosition(index, event.target.value)}/></label>)}</fieldset>
          <fieldset className="rl-vector"><legend>Rotasi · derajat</legend>{(['X', 'Y', 'Z'] as const).map((axis, index) => <label key={axis}>{axis}<input readOnly value={(selected.rotationRadians[index] * 180 / Math.PI).toFixed(0)}/></label>)}</fieldset>
          <label className="rl-field">Parent <select value={selected.parentId ?? ''} disabled={selected.instanceId === document.rootPartId} onChange={(event) => update(document.parts.map((part) => part.instanceId === selected.instanceId ? { ...part, parentId: event.target.value || null } : part))}><option value="">Root</option>{document.parts.filter((part) => part.instanceId !== selected.instanceId && CATALOG.find((item) => item.id === part.componentId)?.kind === 'chassis').map((part) => <option key={part.instanceId} value={part.instanceId}>{CATALOG.find((item) => item.id === part.componentId)?.name}</option>)}</select></label>
          <div className="rl-attachment-note"><span className="rl-connector-icon">↔</span><p>Attachment <strong>{selectedCatalog.connectorType}</strong><br/><small>Koneksi dicatat sebagai edukatif; bukan sertifikasi mekanik.</small></p></div>
        </> : <p className="rl-empty">Pilih komponen dari viewport atau hierarchy untuk mengubah propertinya.</p>}
        <div className="rl-properties-foot">Satuan meter · dimensi model bersifat edukatif</div>
      </aside>
    </div>
  </section>;
}
