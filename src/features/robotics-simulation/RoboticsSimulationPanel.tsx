import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { RobotSimulationEngine } from './engine';
import { createStarterAssembly, exportRobotSimulationConfig, type RobotSimulationConfig } from '../robotics-lab/model';
import { DEFAULT_WORLD } from './types';
import type { RobotPose, RobotSimulationState, RobotSimulationWorld } from './types';
import './robotics-simulation.css';

const fmt = (value: number, digits = 2) => value.toFixed(digits);
function SimulationView({ pose, servoAngle }: { pose: RobotPose; servoAngle: number }) {
  const sceneSize = 320;
  const scale = 80;
  const toPoint = (xM: number, yM: number) => ({ x: sceneSize / 2 + xM * scale, y: sceneSize / 2 - yM * scale });
  const robot = toPoint(pose.xM, pose.yM);
  const obstacle = toPoint(0.85, 0);
  const trackY = toPoint(0, -0.22).y;
  return <svg className="robot-sim-scene" viewBox={`0 0 ${sceneSize} ${sceneSize}`} role="img" aria-label={`Tampilan simulasi dari atas. Posisi x ${fmt(pose.xM)} meter, y ${fmt(pose.yM)} meter.`}>
    <defs><pattern id="sim-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e6ecf2" strokeWidth="1" /></pattern></defs>
    <rect width={sceneSize} height={sceneSize} fill="url(#sim-grid)" />
    <rect x="0" y={trackY - 2.8} width={sceneSize} height="5.6" rx="2" fill="#252b36" />
    <circle cx={obstacle.x} cy={obstacle.y} r="10" fill="#ff9c6e" stroke="#a74b24" strokeWidth="2" />
    <g transform={`translate(${robot.x} ${robot.y}) rotate(${-pose.headingRad * 180 / Math.PI})`}>
      <rect x="-14" y="-10" width="28" height="20" rx="5" fill="#4076e5" stroke="#1e3e87" strokeWidth="2" />
      <path d="M 14 -5 L 22 0 L 14 5 Z" fill="#18365f" />
      <g transform={`translate(1 0) rotate(${-servoAngle * 180 / Math.PI})`}><circle cx="2" cy="0" r="3" fill="#f1c453" /><path d="M 2 0 L 16 0" stroke="#d24e64" strokeWidth="3" strokeLinecap="round" /></g>
      <circle cx="-7" cy="-12" r="3" fill="#283548" /><circle cx="-7" cy="12" r="3" fill="#283548" />
      <circle cx="8" cy="-12" r="3" fill="#283548" /><circle cx="8" cy="12" r="3" fill="#283548" />
    </g>
  </svg>;
}

export interface RoboticsSimulationPanelProps { config?: RobotSimulationConfig; world?: RobotSimulationWorld }

export function RoboticsSimulationPanel({ config, world = DEFAULT_WORLD }: RoboticsSimulationPanelProps) {
  const defaultConfig = useMemo(() => exportRobotSimulationConfig(createStarterAssembly()), []);
  const activeConfig = config ?? defaultConfig;
  const engine = useMemo(() => new RobotSimulationEngine(activeConfig, world), [activeConfig, world]);
  const [snapshot, setSnapshot] = useState<RobotSimulationState>(() => engine.state);
  const [speed, setSpeed] = useState(1);
  const [command, setCommand] = useState({ left: 0.55, right: 0.55 });
  const [notice, setNotice] = useState('Siap. Atur motor lalu jalankan atau maju satu langkah.');
  const refresh = () => setSnapshot(engine.state);

  useEffect(() => {
    if (!snapshot.running) return undefined;
    const timer = window.setInterval(() => {
      try { engine.step(0.05 * speed); refresh(); }
      catch (error) { engine.setRunning(false); setNotice(error instanceof Error ? error.message : 'Simulasi dihentikan.'); refresh(); }
    }, 50);
    return () => window.clearInterval(timer);
  }, [engine, snapshot.running, speed]);

  const setDrive = (left: number, right: number) => {
    const next = { left: Math.max(-1, Math.min(1, left)), right: Math.max(-1, Math.min(1, right)) };
    setCommand(next); engine.setDrive(next.left, next.right); refresh();
  };
  const run = () => { engine.setDrive(command.left, command.right); engine.setRunning(true); refresh(); setNotice('Simulasi berjalan dengan langkah tetap 0,05 detik.'); };
  const pause = () => { engine.setRunning(false); refresh(); setNotice('Simulasi dijeda.'); };
  const step = () => { engine.setRunning(false); try { engine.setDrive(command.left, command.right); engine.step(0.05 * speed); refresh(); setNotice('Satu langkah simulasi selesai.'); } catch (error) { setNotice(error instanceof Error ? error.message : 'Langkah gagal.'); } };
  const reset = () => { engine.reset(); setCommand({ left: 0, right: 0 }); refresh(); setNotice('Simulasi kembali ke kondisi awal.'); };
  const driveType = activeConfig.driveType === 'skid-steer-4wd' ? '4WD skid-steer sederhana' : activeConfig.driveType === 'none' ? 'tanpa drivetrain' : '2WD differential-drive';
  const servo = activeConfig.servos[0];
  const servoAngle = servo ? (snapshot.servoAnglesRad[servo.id] ?? 0) : 0;

  return <section className="robot-sim" aria-labelledby="robot-sim-title">
    <header className="robot-sim-header"><div><p className="robot-sim-eyebrow">LAB ROBOTIKA · MODEL EDUKATIF</p><h2 id="robot-sim-title">Simulasi gerak robot</h2><p>Model kinematika sederhana untuk belajar; bukan simulasi fisika tervalidasi.</p></div><span className={`robot-sim-status ${snapshot.running ? 'is-running' : ''}`}><i />{snapshot.running ? 'Berjalan' : 'Dijeda'}</span></header>
    <div className="robot-sim-layout">
      <div className="robot-sim-viewport"><SimulationView pose={snapshot.pose} servoAngle={servoAngle} /><div className="robot-sim-caption"><span>Atas · meter</span><span>{driveType}</span></div></div>
      <div className="robot-sim-controls">
        <div className="robot-sim-button-row">
          {!snapshot.running ? <button type="button" className="robot-sim-primary" onClick={run}><Play size={16} /> Jalankan</button> : <button type="button" onClick={pause}><Pause size={16} /> Jeda</button>}
          <button type="button" onClick={step} disabled={snapshot.running}><StepForward size={16} /> Langkah</button>
          <button type="button" onClick={reset}><RotateCcw size={16} /> Reset</button>
        </div>
        <label className="robot-sim-range">Skala waktu <strong>{speed.toFixed(1)}×</strong><input type="range" min="0.5" max="2" step="0.5" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} /><small>Mengubah laju waktu simulasi, bukan kecepatan motor.</small></label>
        <fieldset className="robot-sim-drive"><legend>Perintah motor (−1 mundur · +1 maju)</legend>
          <label>Kiri <output>{command.left.toFixed(2)}</output><input aria-label="Perintah motor kiri" type="range" min="-1" max="1" step="0.05" value={command.left} onChange={(event) => setDrive(Number(event.target.value), command.right)} /></label>
          <label>Kanan <output>{command.right.toFixed(2)}</output><input aria-label="Perintah motor kanan" type="range" min="-1" max="1" step="0.05" value={command.right} onChange={(event) => setDrive(command.left, Number(event.target.value))} /></label>
        </fieldset>
        {servo && <label className="robot-sim-servo">Servo {servo.id} <output>{(servoAngle * 180 / Math.PI).toFixed(0)}°</output><input aria-label={`Sudut servo ${servo.id}`} type="range" min={servo.minAngleRadians} max={servo.maxAngleRadians} step="0.02" value={servoAngle} onChange={(event) => { engine.setServo(servo.id, Number(event.target.value)); refresh(); }} /><small>Batas assembly: {(servo.minAngleRadians * 180 / Math.PI).toFixed(0)}° hingga {(servo.maxAngleRadians * 180 / Math.PI).toFixed(0)}°.</small></label>}
        <p className="robot-sim-notice" role="status" aria-live="polite">{notice}</p>
      </div>
    </div>
    <div className="robot-sim-telemetry">
      <article><span>Waktu</span><strong>{fmt(snapshot.elapsedSeconds, 1)} s</strong></article>
      <article><span>Posisi X / Y</span><strong>{fmt(snapshot.pose.xM)} / {fmt(snapshot.pose.yM)} m</strong></article>
      <article><span>Arah</span><strong>{fmt(snapshot.pose.headingRad * 180 / Math.PI, 1)}°</strong></article>
      <article><span>Motor kiri / kanan</span><strong>{fmt(snapshot.motors.leftSpeedMps)} / {fmt(snapshot.motors.rightSpeedMps)} m/s</strong></article>
    </div>
    <section className="robot-sim-sensors" aria-label="Pembacaan sensor"><h3>Sensor saat ini</h3><div className="robot-sim-sensor-grid">{snapshot.sensors.map((reading) => <article key={reading.sensorId}><span>{reading.sensorId}</span><strong>{reading.kind === 'distance' ? (reading.distanceM === null ? 'Tidak ada gema' : `${fmt(reading.distanceM ?? 0)} m`) : (reading.lineDetected ? 'Garis terdeteksi' : 'Latar')}</strong><small>{reading.kind === 'distance' ? 'Sensor jarak · model bidang pandang sederhana' : `Reflektansi ${fmt(reading.reflectance ?? 0, 1)}`}</small></article>)}</div></section>
    <p className="robot-sim-disclaimer">Jarak memakai pendekatan lingkaran dan bidang pandang; line sensor membaca pita track. Robot 4WD, jika dipilih, diringkas sebagai rata-rata grup roda kiri dan kanan. Untuk Phase 5, adapter hanya menerima operasi bertipe drive, stop, set-servo, dan debug; program mentah tidak dieksekusi.</p>
  </section>;
}
