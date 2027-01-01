import type { RobotSimulationEngine } from './engine';

/** Plain-data contracts for deterministic, educational robot simulation. SI units throughout. */
export type Vec2 = readonly [x: number, y: number];
export type DriveKind = 'differential-2wd' | 'skid-steer-4wd' | 'none';
export type SensorKind = 'distance' | 'line';

export interface RobotAssemblyConfig {
  schemaVersion: 1;
  id: string;
  name: string;
  drive: {
    kind: DriveKind;
    /** Distance between left/right wheel group centers, metres. */
    trackWidthM: number;
    wheelDiameterM: number;
    maxWheelRpm: number;
  };
  sensors: Array<{
    id: string;
    kind: SensorKind;
    /** Sensor position relative to robot center, metres; +x is forward. */
    positionM: Vec2;
    /** Relative yaw, radians. */
    yawRad?: number;
    maxRangeM?: number;
    fieldOfViewRad?: number;
    threshold?: number;
  }>;
  servos: Array<{ id: string; minAngleRad: number; maxAngleRad: number; initialAngleRad: number }>;
}

export interface Obstacle { id: string; xM: number; yM: number; radiusM: number }
export interface TrackConfig { enabled: boolean; centerYM: number; widthM: number; sensorOffsetXM: number }
export interface RobotSimulationWorld { obstacles: Obstacle[]; track: TrackConfig }
export interface RobotPose { xM: number; yM: number; headingRad: number }
export interface MotorState { leftCommand: number; rightCommand: number; leftSpeedMps: number; rightSpeedMps: number }
export interface SensorReading {
  sensorId: string;
  kind: SensorKind;
  /** Distance metres; null means no echo/out of range. */
  distanceM?: number | null;
  /** Line reflectance 0..1 (1 on line), plus thresholded digital state. */
  reflectance?: number;
  lineDetected?: boolean;
  status: 'valid' | 'no-echo' | 'out-of-range';
}
export interface RobotSimulationState {
  elapsedSeconds: number;
  pose: RobotPose;
  motors: MotorState;
  sensors: SensorReading[];
  servoAnglesRad: Record<string, number>;
  running: boolean;
  steps: number;
}
export type RobotTelemetryEvent =
  | { timeSeconds: number; kind: 'sensor'; message: string }
  | { timeSeconds: number; kind: 'actuator'; message: string }
  | { timeSeconds: number; kind: 'debug'; message: string };

/** Phase 5 integration boundary: only typed operations are accepted; raw source is never evaluated. */
export type SupportedRobotInstruction =
  | { op: 'drive'; left: number; right: number }
  | { op: 'stop' }
  | { op: 'set-servo'; servoId: string; angleRad: number }
  | { op: 'debug'; message: string };
export interface RobotProgramAdapter {
  apply(instruction: SupportedRobotInstruction, engine: RobotSimulationEngine): RobotTelemetryEvent | null;
}

export const DEFAULT_ASSEMBLY: RobotAssemblyConfig = {
  schemaVersion: 1,
  id: 'educational-2wd',
  name: 'Rover 2WD edukatif',
  drive: { kind: 'differential-2wd', trackWidthM: 0.16, wheelDiameterM: 0.065, maxWheelRpm: 120 },
  sensors: [
    { id: 'ultrasonic-front', kind: 'distance', positionM: [0.09, 0], maxRangeM: 2.5, fieldOfViewRad: Math.PI / 5 },
    { id: 'line-left', kind: 'line', positionM: [0.04, -0.025], threshold: 0.5 },
    { id: 'line-right', kind: 'line', positionM: [0.04, 0.025], threshold: 0.5 },
  ],
  servos: [{ id: 'arm-servo', minAngleRad: -0.6, maxAngleRad: 1.4, initialAngleRad: 0 }],
};
export const DEFAULT_WORLD: RobotSimulationWorld = {
  obstacles: [{ id: 'obstacle-1', xM: 0.85, yM: 0, radiusM: 0.12 }],
  track: { enabled: true, centerYM: -0.22, widthM: 0.07, sensorOffsetXM: 0 },
};

/** Type guard for imported Phase 6 plain JSON; validates the engine-critical fields. */
export function isRobotAssemblyConfig(value: unknown): value is RobotAssemblyConfig {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<RobotAssemblyConfig>;
  return candidate.schemaVersion === 1 && typeof candidate.id === 'string' && typeof candidate.name === 'string'
    && !!candidate.drive && ['differential-2wd', 'skid-steer-4wd', 'none'].includes(candidate.drive.kind)
    && Number.isFinite(candidate.drive.trackWidthM) && candidate.drive.trackWidthM > 0
    && Number.isFinite(candidate.drive.wheelDiameterM) && candidate.drive.wheelDiameterM > 0
    && Number.isFinite(candidate.drive.maxWheelRpm) && candidate.drive.maxWheelRpm > 0
    && Array.isArray(candidate.sensors) && candidate.sensors.every((sensor) => !!sensor && typeof sensor.id === 'string'
      && ['distance', 'line'].includes(sensor.kind) && Array.isArray(sensor.positionM) && sensor.positionM.length === 2
      && sensor.positionM.every((n) => typeof n === 'number' && Number.isFinite(n))
      && (sensor.yawRad === undefined || Number.isFinite(sensor.yawRad))
      && (sensor.maxRangeM === undefined || (Number.isFinite(sensor.maxRangeM) && sensor.maxRangeM > 0))
      && (sensor.fieldOfViewRad === undefined || (Number.isFinite(sensor.fieldOfViewRad) && sensor.fieldOfViewRad > 0 && sensor.fieldOfViewRad <= Math.PI))
      && (sensor.threshold === undefined || Number.isFinite(sensor.threshold)))
    && Array.isArray(candidate.servos) && candidate.servos.every((servo) => !!servo && typeof servo.id === 'string'
      && Number.isFinite(servo.minAngleRad) && Number.isFinite(servo.maxAngleRad) && servo.minAngleRad <= servo.maxAngleRad
      && Number.isFinite(servo.initialAngleRad));
}
