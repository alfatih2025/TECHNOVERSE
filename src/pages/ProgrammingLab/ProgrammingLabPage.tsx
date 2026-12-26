import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Copy, Play, RotateCcw, Save, Square, Terminal, TriangleAlert } from 'lucide-react';
import { executeEducationalProgram, validateProgram } from '../../features/programming/services/programAdapter';
import { loadSnippets, saveSnippet } from '../../features/programming/services/snippetStorage';
import type { EducationalProgram, ProgrammingSnippet, SerialEvent } from '../../features/programming/types';

const MonacoEditor = lazy(() => import('@monaco-editor/react'));
const BlocklyEditor = lazy(() => import('../../features/programming/components/BlocklyEditor').then(module => ({ default: module.BlocklyEditor })));
type Mode = 'blocks' | 'code';

export function ProgrammingLabPage() {
  const [mode,setMode]=useState<Mode>('blocks');
  const [example,setExample]=useState<'serial'|'blink'>('serial');
  const [resetKey,setResetKey]=useState(0);
  const [source,setSource]=useState('');
  const [program,setProgram]=useState<EducationalProgram>({schemaVersion:1,instructions:[]});
  const [workspace,setWorkspace]=useState<Record<string,unknown>>({});
  const [snippetList,setSnippetList]=useState<ProgrammingSnippet[]>(loadSnippets);
  const [selectedSnippet,setSelectedSnippet]=useState('');
  const [serialEvents,setSerialEvents]=useState<SerialEvent[]>([]);
  const [running,setRunning]=useState(false);
  const [paused,setPaused]=useState(false);
  const [pausedEvents,setPausedEvents]=useState<SerialEvent[]|null>(null);
  const [filter,setFilter]=useState<'all'|'log'|'warning'|'error'>('all');
  const [message,setMessage]=useState('Blok Serial Print dan Delay dapat dijalankan secara terbatas. Operasi hardware belum terhubung ke simulator Phase 4.');
  const controllerRef=useRef<AbortController|null>(null);
  const monitorBottomRef=useRef<HTMLDivElement>(null);

  const onWorkspaceChange=useCallback((nextProgram:EducationalProgram,nextSource:string,nextWorkspace:Record<string,unknown>)=>{
    setProgram(nextProgram); setSource(nextSource); setWorkspace(nextWorkspace);
  },[]);
  const serialCount=useMemo(()=>serialEvents.length,[serialEvents]);
  const eventView=pausedEvents??serialEvents;
  const visibleEvents=eventView.filter(event=>filter==='all'||event.severity===filter);
  useEffect(()=>{if(!paused)monitorBottomRef.current?.scrollIntoView({block:'end'});},[visibleEvents.length,paused]);
  const appendEvent=(severity:SerialEvent['severity'],text:string)=>{
    setSerialEvents(current=>[...current,{id:crypto.randomUUID(),timestamp:new Date().toISOString(),severity,message:text}].slice(-200));
  };

  const runBlocks=async()=>{
    setMessage('');
    try { validateProgram(program); }
    catch(error) {
      const text=error instanceof Error?error.message:'Program tidak valid.';
      appendEvent('error',text); setMessage(text); return;
    }
    const controller=new AbortController(); controllerRef.current=controller; setRunning(true);
    try {
      const result=await executeEducationalProgram(program, event=>setSerialEvents(current=>[...current,event].slice(-200)),controller.signal);
      setMessage(`Selesai: ${result.executedInstructions} instruksi dalam ${result.durationMs} ms. Output serial berasal dari eksekusi blok yang didukung, bukan perangkat keras.`);
    } catch(error) {
      if(error instanceof DOMException&&error.name==='AbortError') setMessage('Program dihentikan.');
      else {
        const text=error instanceof Error?error.message:'Eksekusi gagal.';
        appendEvent('error',text);setMessage(text);
      }
    } finally { controllerRef.current=null;setRunning(false); }
  };

  const saveCurrent=()=>{
    const name=window.prompt('Nama snippet lokal?','Program baru');
    if(!name?.trim()) return;
    const snippet:ProgrammingSnippet={id:selectedSnippet||crypto.randomUUID(),name:name.trim(),schemaVersion:1,source,workspace,updatedAt:new Date().toISOString(),mode};
    try{saveSnippet(snippet);setSnippetList(loadSnippets());setSelectedSnippet(snippet.id);setMessage('Snippet tersimpan lokal di perangkat ini.');}
    catch(caught){setMessage(caught instanceof Error?caught.message:'Snippet tidak dapat disimpan. Periksa ruang penyimpanan browser.');}
  };
  const openSnippet=(id:string)=>{
    const snippet=snippetList.find(item=>item.id===id); if(!snippet) return;
    setSelectedSnippet(id);setSource(snippet.source);setWorkspace(snippet.workspace);setMode(snippet.mode??'blocks');setExample('serial');setResetKey(key=>key+1);setMessage(`Snippet “${snippet.name}” dibuka dari penyimpanan lokal.`);
  };
  const resetEditor=()=>{
    if(!window.confirm('Reset workspace dan source code ke contoh awal?')) return;
    setSelectedSnippet('');setExample('serial');setWorkspace({});setResetKey(key=>key+1);setSerialEvents([]);setMessage('Workspace direset ke contoh Serial Print.');
  };
  const chooseExample=(value:'serial'|'blink')=>{
    setExample(value);setWorkspace({});setSelectedSnippet('');setResetKey(key=>key+1);
    setMessage(value==='blink'?'Contoh LED blink dipetakan ke blok hardware; eksekusinya belum terhubung ke simulator Phase 4.':'Contoh serial dapat dijalankan melalui adapter terbatas.');
  };

  return <div className="programming-page">
    <header className="programming-header"><div><span className="eyebrow">PHASE 5 · PROGRAMMING LAB</span><h1>Rangkai logika program.</h1><p>Susun blok edukatif atau pelajari contoh Arduino C++. Kode C++ bebas tidak dikompilasi atau dieksekusi di browser.</p></div><Link className="button button-outline" to="/learn/programming">Materi pemrograman <BookOpen size={15}/></Link></header>
    <section className="programming-workspace">
      <div className="programming-toolbar">
        <div className="program-mode-tabs" role="group" aria-label="Mode editor"><button type="button" aria-pressed={mode==='blocks'} onClick={()=>setMode('blocks')}>Blocks</button><button type="button" aria-pressed={mode==='code'} onClick={()=>setMode('code')}>Code</button></div>
        <label>Contoh<select value={example} onChange={e=>chooseExample(e.target.value as 'serial'|'blink')}><option value="serial">Serial greeting</option><option value="blink">LED blink (integrasi pending)</option></select></label>
        <label>Buka snippet<select value={selectedSnippet} onChange={e=>openSnippet(e.target.value)}><option value="">Pilih snippet tersimpan</option>{snippetList.map(snippet=><option value={snippet.id} key={snippet.id}>{snippet.name}</option>)}</select></label>
        <div className="program-toolbar-actions"><button type="button" onClick={saveCurrent} title="Simpan snippet lokal"><Save size={15}/> Simpan</button><button type="button" onClick={resetEditor} title="Reset editor"><RotateCcw size={15}/></button></div>
      </div>
      {mode==='blocks'?<Suspense fallback={<div className="blockly-editor-host editor-loading">Memuat workspace blok…</div>}><BlocklyEditor key={resetKey} resetKey={resetKey} example={example} savedWorkspace={Object.keys(workspace).length?workspace:undefined} onChange={onWorkspaceChange}/></Suspense>:<div className="code-editor-wrap"><Suspense fallback={<div className="editor-loading">Memuat editor kode…</div>}><MonacoEditor height="440px" language="cpp" theme="vs-dark" value={source} onChange={value=>setSource(value??'')} options={{minimap:{enabled:false},fontSize:14,wordWrap:'on',scrollBeyondLastLine:false,automaticLayout:true,readOnly:false,ariaLabel:'Editor C++ edukatif'}}/></Suspense></div>}
      <div className="generated-code"><div><span>{mode==='blocks'?'KODE YANG DIHASILKAN':'CONTOH C++ · TIDAK DIJALANKAN'}</span><button type="button" onClick={()=>navigator.clipboard.writeText(source).then(()=>setMessage('Source disalin.')).catch(()=>setMessage('Clipboard tidak dapat diakses.'))}><Copy size={14}/> Salin</button></div><pre><code>{source||'Tambahkan blok untuk menghasilkan contoh kode.'}</code></pre></div>
    </section>
    <div className="lab-run-row"><div className="hardware-context"><TriangleAlert size={16}/><span>Simulator Phase 4 tersedia, tetapi belum terhubung ke runner ini. Operasi pin, sensor, motor, dan servo tidak dieksekusi.</span></div><div><button type="button" className="button button-primary" onClick={runBlocks} disabled={running||mode!=='blocks'}><Play size={15}/> {running?'Berjalan…':'Jalankan blok'}</button><button type="button" className="button button-outline" onClick={()=>controllerRef.current?.abort()} disabled={!running}><Square size={14}/> Stop</button></div></div>
    <p className="run-message" role="status">{message}</p>
    <section className="serial-monitor"><header><div><Terminal size={16}/><strong>Virtual Serial Monitor</strong><span>{serialCount}/200 events</span></div><div><label>Filter<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">Semua</option><option value="log">Log</option><option value="warning">Warning</option><option value="error">Error</option></select></label><label className="auto-scroll"><input type="checkbox" checked={paused} onChange={e=>{const next=e.target.checked;setPaused(next);setPausedEvents(next?serialEvents:null);}}/> Pause view</label><button type="button" onClick={()=>{setSerialEvents([]);setPausedEvents(paused?[]:null);}}>Clear</button></div></header><div className="serial-output" aria-live="polite" aria-label="Output serial">{visibleEvents.length?visibleEvents.map(event=><div className={`serial-event serial-${event.severity}`} key={event.id}><time>{new Date(event.timestamp).toLocaleTimeString()}</time><span>{event.severity.toUpperCase()}</span><code>{event.message}</code></div>):<p>Belum ada output. Jalankan contoh Serial greeting dalam Blocks mode untuk menghasilkan output dari program.</p>}<div ref={monitorBottomRef}/></div></section>
    <p className="programming-safety">Hanya program blok terbatas yang ditafsirkan oleh allow-list. Tidak ada eval, Function constructor, C++ compiler, atau pengiriman kode ke layanan eksternal.</p>
  </div>;
}
