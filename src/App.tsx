import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
import { LearningRoutes } from './pages/Learning/LearningPage';
import { ComponentLibraryRoutes } from './pages/ComponentLibrary/ComponentLibraryPage';
import { ProgrammingLabPage } from './pages/ProgrammingLab/ProgrammingLabPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { AccountPage } from './pages/Account/AccountPage';

const ElectronicsLabPage = lazy(() => import('./features/electronics-lab/ElectronicsLabPage').then((module) => ({ default: module.ElectronicsLabPage })));
const RoboticsLab = lazy(() => import('./features/robotics-lab/RoboticsLab').then((module) => ({ default: module.RoboticsLab })));
const RoboticsSimulationPage = lazy(() => import('./pages/RoboticsSimulationPage').then((module) => ({ default: module.RoboticsSimulationPage })));

export default function App() {
  return <AppShell><Suspense fallback={<div className="section-page" role="status">Memuat ruang kerja…</div>}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/learn/*" element={<LearningRoutes />} />
    <Route path="/components/*" element={<ComponentLibraryRoutes />} />
    <Route path="/programming-lab" element={<ProgrammingLabPage />} />
    <Route path="/electronics-lab" element={<ElectronicsLabPage />} />
    <Route path="/robotics-lab" element={<RoboticsLab />} />
    <Route path="/robotics-simulation" element={<RoboticsSimulationPage />} />
    <Route path="/projects" element={<ProjectsPage />} />
    <Route path="/progress" element={<SectionPage title="Learning Progress" eyebrow="PERKEMBANGAN" description="Pantau perjalanan belajar dan capaian Anda." />} />
    <Route path="/docs" element={<SectionPage title="Documentation" eyebrow="PANDUAN" description="Panduan penggunaan TECHNOVERSE akan bertumbuh bersama fitur platform." />} />
    <Route path="/account" element={<AccountPage />} />
    <Route path="/settings" element={<Navigate to="/account" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense></AppShell>;
}
