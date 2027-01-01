import { describe, expect, it } from 'vitest';
import { createStarterAssembly, exportRobotSimulationConfig, validateAssembly } from './model';

describe('robot assembly export contract', () => {
  it('exports a versioned 2WD config with motors and distance sensor', () => {
    const config = exportRobotSimulationConfig(createStarterAssembly());
    expect(config.schemaVersion).toBe(1);
    expect(config.driveType).toBe('differential-2wd');
    expect(config.motors.map((motor) => motor.side)).toEqual(['left', 'right']);
    expect(config.sensors.some((sensor) => sensor.kind === 'distance')).toBe(true);
    const position = config.sensors.find((sensor) => sensor.kind === 'distance')?.positionMeters;
    expect(position?.[0]).toBeCloseTo(0.075);
    expect(position?.[1]).toBeCloseTo(0.095);
    expect(position?.[2]).toBeCloseTo(0.06);
  });

  it('exports sensor placement in world coordinates through parent transforms', () => {
    const assembly = createStarterAssembly();
    assembly.parts[0].positionMeters = [0.1, 0.2, 0.3];
    const sensor = assembly.parts.find((part) => part.componentId === 'ultrasonic');
    if (!sensor) throw new Error('Starter sensor is missing.');
    sensor.positionMeters = [0, 0.04, -0.08];
    const exported = exportRobotSimulationConfig(assembly).sensors.find((item) => item.id === sensor.instanceId);
    expect(exported?.positionMeters[0]).toBeCloseTo(0.1);
    expect(exported?.positionMeters[1]).toBeCloseTo(0.24);
    expect(exported?.positionMeters[2]).toBeCloseTo(0.22);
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

  it('rejects invalid transforms and cyclic parent references', () => {
    const assembly = createStarterAssembly();
    expect(() => validateAssembly({ ...assembly, parts: assembly.parts.map((part, index) => index ? part : { ...part, scale: [0, 1, 1] as [number, number, number] }) })).toThrow();
    expect(() => validateAssembly({ ...assembly, parts: assembly.parts.map((part, index) => index === 0 ? { ...part, parentId: assembly.parts[1].instanceId } : index === 1 ? { ...part, parentId: assembly.parts[0].instanceId } : part) })).toThrow();
  });
});
