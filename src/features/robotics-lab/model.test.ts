import { describe, expect, it } from 'vitest';
import { createStarterAssembly, exportRobotSimulationConfig, validateAssembly } from './model';

describe('robot assembly export contract', () => {
  it('exports a versioned 2WD config with motors and distance sensor', () => {
    const config = exportRobotSimulationConfig(createStarterAssembly());
    expect(config.schemaVersion).toBe(1);
    expect(config.driveType).toBe('differential-2wd');
    expect(config.motors.map((motor) => motor.side)).toEqual(['left', 'right']);
    expect(config.sensors.some((sensor) => sensor.kind === 'distance')).toBe(true);
  });

  it('rejects duplicate or unknown imported parts', () => {
    const assembly = createStarterAssembly();
    expect(() => validateAssembly({ ...assembly, parts: [assembly.parts[0], assembly.parts[0]] })).toThrow();
    expect(() => validateAssembly({ ...assembly, parts: [{ ...assembly.parts[0], componentId: 'unknown-part' }] })).toThrow();
  });

  it('accepts a deliberately empty assembly', () => {
    const assembly = createStarterAssembly();
    expect(validateAssembly({ ...assembly, rootPartId: '', parts: [], attachmentLinks: [] }).parts).toEqual([]);
  });
});
