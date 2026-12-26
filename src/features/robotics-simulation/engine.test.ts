import { describe, expect, it } from 'vitest';
import { RobotSimulationEngine } from './engine';
import { DEFAULT_ASSEMBLY, DEFAULT_WORLD } from './types';

describe('deterministic robotics model', () => {
  it('moves forward and turns from differential wheel commands', () => {
    const engine = new RobotSimulationEngine(DEFAULT_ASSEMBLY, DEFAULT_WORLD);
    engine.setDrive(1, 1);
    const straight = engine.step();
    expect(straight.pose.xM).toBeGreaterThan(0);
    expect(straight.pose.yM).toBeCloseTo(0);

    engine.reset();
    engine.setDrive(-1, 1);
    expect(engine.step().pose.headingRad).toBeGreaterThan(0);
  });

  it('clamps servos, resets state, and bounds telemetry history', () => {
    const engine = new RobotSimulationEngine(DEFAULT_ASSEMBLY, DEFAULT_WORLD);
    engine.setServo('arm-servo', 9);
    expect(engine.state.servoAnglesRad['arm-servo']).toBe(DEFAULT_ASSEMBLY.servos[0].maxAngleRad);
    for (let index = 0; index < 120; index += 1) engine.applyProgramInstruction({ op: 'debug', message: `event-${index}` });
    expect(engine.telemetry).toHaveLength(100);
    engine.reset();
    expect(engine.state.pose).toEqual({ xM: 0, yM: 0, headingRad: 0 });
    expect(engine.telemetry).toHaveLength(0);
  });
});
