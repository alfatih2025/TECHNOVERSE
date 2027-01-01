import { isRobotAssemblyConfig, type RobotAssemblyConfig, type RobotSimulationWorld, type RobotSimulationState, type RobotPose, type SensorReading, type RobotTelemetryEvent, type SupportedRobotInstruction } from './types';
import type { RobotSimulationConfig } from '../robotics-lab/model';

export const FIXED_STEP_SECONDS = 0.05;
export const MAX_STEPS = 20_000;
const TAU = Math.PI * 2;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const wrapAngle = (angle: number) => ((angle + Math.PI) % TAU + TAU) % TAU - Math.PI;

/** Converts Phase 6's exported world-axis contract into this engine's x-forward/y-left plane. Phase 6 uses -Z as forward; Y rotation maps to opposite heading sign. */
export function adaptPhase6SimulationConfig(config: RobotSimulationConfig): RobotAssemblyConfig {
  const leftRpm = config.motors.filter((motor) => motor.side === 'left').map((motor) => motor.maxRpm);
  const rightRpm = config.motors.filter((motor) => motor.side === 'right').map((motor) => motor.maxRpm);
  const rpmValues = [...leftRpm, ...rightRpm];
  const maxWheelRpm = rpmValues.length ? Math.max(...rpmValues) : 120;
  return {
    schemaVersion: 1,
    id: config.assemblyId,
    name: config.name,
    drive: { kind: config.driveType, trackWidthM: config.wheelBaseMeters, wheelDiameterM: config.wheelRadiusMeters * 2, maxWheelRpm },
    sensors: config.sensors.map((sensor) => ({
      id: sensor.id,
      kind: sensor.kind,
      positionM: [-sensor.positionMeters[2], -sensor.positionMeters[0]],
      yawRad: -sensor.headingRadians,
      maxRangeM: sensor.maxRangeMeters ?? undefined,
      fieldOfViewRad: Math.PI / 4,
      threshold: 0.5,
    })),
    servos: config.servos.map((servo) => ({ id: servo.id, minAngleRad: servo.minAngleRadians, maxAngleRad: servo.maxAngleRadians, initialAngleRad: 0 })),
  };
}

/** Deterministic kinematics; x is forward at heading 0, y is left, heading increases counterclockwise. */
export class RobotSimulationEngine {
  readonly assembly: RobotAssemblyConfig;
  readonly initialPose: RobotPose;
  readonly world: RobotSimulationWorld;
  private stateValue: RobotSimulationState;
  private telemetryValue: RobotTelemetryEvent[] = [];

  constructor(input: RobotAssemblyConfig | RobotSimulationConfig, world: RobotSimulationWorld, initialPose: RobotPose = { xM: 0, yM: 0, headingRad: 0 }) {
    const assembly = 'driveType' in input ? adaptPhase6SimulationConfig(input) : input;
    if (!isRobotAssemblyConfig(assembly)) throw new Error('Konfigurasi assembly simulasi tidak valid.');
    if (!world || !Array.isArray(world.obstacles) || !world.obstacles.every((obstacle) => !!obstacle && typeof obstacle.id === 'string' && Number.isFinite(obstacle.xM) && Number.isFinite(obstacle.yM) && Number.isFinite(obstacle.radiusM) && obstacle.radiusM > 0)
      || !world.track || typeof world.track.enabled !== 'boolean' || !Number.isFinite(world.track.centerYM) || !Number.isFinite(world.track.widthM) || world.track.widthM < 0 || !Number.isFinite(world.track.sensorOffsetXM)
      || ![initialPose.xM, initialPose.yM, initialPose.headingRad].every(Number.isFinite)) throw new Error('Dunia atau posisi awal simulasi tidak valid.');
    this.assembly = structuredClone(assembly);
    this.world = structuredClone(world);
    this.initialPose = { ...initialPose };
    this.stateValue = this.makeInitialState();
    this.refreshSensors();
  }
  get state(): RobotSimulationState { return structuredClone(this.stateValue); }
  get telemetry(): RobotTelemetryEvent[] { return structuredClone(this.telemetryValue); }
  private makeInitialState(): RobotSimulationState {
    const servos = Object.fromEntries(this.assembly.servos.map((servo) => [servo.id, clamp(servo.initialAngleRad, servo.minAngleRad, servo.maxAngleRad)]));
    return { elapsedSeconds: 0, pose: { ...this.initialPose }, motors: { leftCommand: 0, rightCommand: 0, leftSpeedMps: 0, rightSpeedMps: 0 }, sensors: [], servoAnglesRad: servos, running: false, steps: 0 };
  }
  setRunning(running: boolean): void { this.stateValue.running = running; }
  setDrive(left: number, right: number): void {
    if (this.assembly.drive.kind === 'none') throw new Error('Assembly ini tidak memiliki drivetrain yang didukung.');
    if (!Number.isFinite(left) || !Number.isFinite(right)) throw new RangeError('Perintah motor harus berupa angka yang valid.');
    this.stateValue.motors.leftCommand = clamp(left, -1, 1);
    this.stateValue.motors.rightCommand = clamp(right, -1, 1);
    this.record('actuator', `Motor kiri ${this.stateValue.motors.leftCommand.toFixed(2)}, kanan ${this.stateValue.motors.rightCommand.toFixed(2)}.`);
  }
  setServo(servoId: string, angleRad: number): void {
    const servo = this.assembly.servos.find((item) => item.id === servoId);
    if (!servo) throw new Error(`Servo “${servoId}” tidak ada pada assembly.`);
    this.stateValue.servoAnglesRad[servoId] = clamp(angleRad, servo.minAngleRad, servo.maxAngleRad);
    this.record('actuator', `Servo ${servoId} disetel ke ${this.stateValue.servoAnglesRad[servoId].toFixed(2)} rad.`);
  }
  step(dtSeconds = FIXED_STEP_SECONDS): RobotSimulationState {
    if (!Number.isFinite(dtSeconds) || dtSeconds <= 0 || dtSeconds > 0.25) throw new RangeError('Langkah simulasi harus > 0 dan paling besar 0,25 detik.');
    if (this.stateValue.steps >= MAX_STEPS) { this.stateValue.running = false; throw new RangeError('Batas 20.000 langkah tercapai. Reset simulasi untuk melanjutkan.'); }
    const maxWheelSpeed = (this.assembly.drive.maxWheelRpm / 60) * Math.PI * this.assembly.drive.wheelDiameterM;
    const left = this.stateValue.motors.leftCommand * maxWheelSpeed;
    const right = this.stateValue.motors.rightCommand * maxWheelSpeed;
    this.stateValue.motors.leftSpeedMps = left;
    this.stateValue.motors.rightSpeedMps = right;
    if (this.assembly.drive.kind !== 'none') {
      const linear = (right + left) / 2;
      const angular = (right - left) / this.assembly.drive.trackWidthM;
      const headingMid = this.stateValue.pose.headingRad + angular * dtSeconds / 2;
      this.stateValue.pose.xM += linear * Math.cos(headingMid) * dtSeconds;
      this.stateValue.pose.yM += linear * Math.sin(headingMid) * dtSeconds;
      this.stateValue.pose.headingRad = wrapAngle(this.stateValue.pose.headingRad + angular * dtSeconds);
    }
    this.stateValue.elapsedSeconds += dtSeconds;
    this.stateValue.steps += 1;
    this.refreshSensors();
    return this.state;
  }
  reset(): void { this.stateValue = this.makeInitialState(); this.telemetryValue = []; this.refreshSensors(); }
  applyProgramInstruction(instruction: SupportedRobotInstruction): RobotTelemetryEvent | null {
    try {
      if (instruction.op === 'drive') this.setDrive(instruction.left, instruction.right);
      else if (instruction.op === 'stop') this.setDrive(0, 0);
      else if (instruction.op === 'set-servo') this.setServo(instruction.servoId, instruction.angleRad);
      else this.record('debug', instruction.message.slice(0, 180));
      return this.telemetryValue.at(-1) ?? null;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Instruksi tidak didukung.';
      this.record('debug', `Instruksi diabaikan: ${message}`);
      return this.telemetryValue.at(-1) ?? null;
    }
  }
  private record(kind: RobotTelemetryEvent['kind'], message: string) {
    this.telemetryValue.push({ timeSeconds: this.stateValue.elapsedSeconds, kind, message });
    if (this.telemetryValue.length > 100) this.telemetryValue = this.telemetryValue.slice(-100);
  }
  private refreshSensors() { this.stateValue.sensors = this.assembly.sensors.map((sensor) => this.readSensor(sensor)); }
  private readSensor(sensor: RobotAssemblyConfig['sensors'][number]): SensorReading {
    const pose = this.stateValue.pose;
    const c = Math.cos(pose.headingRad); const s = Math.sin(pose.headingRad);
    const x = pose.xM + sensor.positionM[0] * c - sensor.positionM[1] * s;
    const y = pose.yM + sensor.positionM[0] * s + sensor.positionM[1] * c;
    if (sensor.kind === 'line') {
      const track = this.world.track;
      const onLine = track.enabled && Math.abs(y - track.centerYM) <= track.widthM / 2;
      return { sensorId: sensor.id, kind: 'line', reflectance: onLine ? 1 : 0, lineDetected: onLine && (sensor.threshold ?? 0.5) <= 1, status: 'valid' };
    }
    const maxRange = sensor.maxRangeM ?? 2;
    const fov = sensor.fieldOfViewRad ?? Math.PI / 4;
    const angle = pose.headingRad + (sensor.yawRad ?? 0);
    let closest = Infinity;
    let detectedPastRange = false;
    for (const obstacle of this.world.obstacles) {
      const dx = obstacle.xM - x; const dy = obstacle.yM - y;
      const along = dx * Math.cos(angle) + dy * Math.sin(angle);
      const lateral = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle));
      if (along < 0 || lateral > obstacle.radiusM + along * Math.tan(fov / 2)) continue;
      if (along > maxRange) { detectedPastRange = true; continue; }
      const halfChord = Math.sqrt(Math.max(0, obstacle.radiusM ** 2 - lateral ** 2));
      const hit = Math.max(0, along - halfChord);
      if (hit < closest) closest = hit;
    }
    return Number.isFinite(closest)
      ? { sensorId: sensor.id, kind: 'distance', distanceM: closest, status: 'valid' }
      : { sensorId: sensor.id, kind: 'distance', distanceM: null, status: detectedPastRange ? 'out-of-range' : 'no-echo' };
  }
}

export class TypedRobotProgramAdapter {
  apply(instruction: SupportedRobotInstruction, engine: RobotSimulationEngine): RobotTelemetryEvent | null {
    return engine.applyProgramInstruction(instruction);
  }
}
