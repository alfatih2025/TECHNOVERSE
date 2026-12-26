import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { createStarterAssembly, exportRobotSimulationConfig, validateAssembly, type RobotSimulationConfig } from '../features/robotics-lab/model';
import { RoboticsSimulationPanel } from '../features/robotics-simulation/RoboticsSimulationPanel';
import '../features/robotics-simulation/robotics-simulation.css';

const STORAGE_KEY = 'technoverse:robot-assembly:v1';

export function RoboticsSimulationPage() {
  const location = useLocation();
  const config = useMemo(() => {
    try {
      const state = location.state as { config?: unknown } | null;
      const candidate = state?.config;
      if (candidate && typeof candidate === 'object') {
        const current = candidate as Partial<RobotSimulationConfig>;
        if (current.schemaVersion === 1 && typeof current.assemblyId === 'string' && Array.isArray(current.motors) && Array.isArray(current.sensors) && Array.isArray(current.servos)) return current as RobotSimulationConfig;
      }
      const stored = localStorage.getItem(STORAGE_KEY);
      return exportRobotSimulationConfig(stored ? validateAssembly(JSON.parse(stored)) : createStarterAssembly());
    } catch {
      return exportRobotSimulationConfig(createStarterAssembly());
    }
  }, [location.state]);

  return <div className="robot-sim-page">
    <h1 className="robot-sim-page-title">Robotics Simulation</h1>
    <nav className="robot-sim-page-nav" aria-label="Robotics workspace">
      <Link to="/robotics-lab"><ArrowLeft size={16} aria-hidden="true" /> Editor assembly</Link>
      <button type="button" onClick={() => window.location.reload()}><RotateCcw size={15} aria-hidden="true" /> Muat ulang assembly</button>
    </nav>
    <RoboticsSimulationPanel config={config} />
  </div>;
}
