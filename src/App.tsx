import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';

const ElectronicsLabPage = lazy(() => import('./features/electronics-lab/ElectronicsLabPage').then((module) => ({ default: module.ElectronicsLabPage })));
const RoboticsLab = lazy(() => import('./features/robotics-lab/RoboticsLab').then((module) => ({ default: module.RoboticsLab })));
const RoboticsSimulationPage = lazy(() => import('./pages/RoboticsSimulationPage').then((module) => ({ default: module.RoboticsSimulationPage })));

export default function App() {
  return <AppShell><Suspense fallback={<div className="section-page" role="status">Memuat ruang kerja…</div>}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/learn" element={<SectionPage title="Learning Center" eyebrow="BELAJAR" description="Bangun pemahaman teknik secara bertahap, dari konsep dasar hingga sistem cerdas." />} />
    <Route path="/components" element={<SectionPage title="Component Library" eyebrow="REFERENSI" description="Jelajahi komponen, fungsi, dan cara penggunaannya dalam rangkaian elektronik." />} />
    <Route path="/electronics-lab" element={<ElectronicsLabPage />} />
    <Route path="/robotics-lab" element={<RoboticsLab />} />
    <Route path="/robotics-simulation" element={<RoboticsSimulationPage />} />
    <Route path="/projects" element={<SectionPage title="My Projects" eyebrow="KARYA" description="Simpan dan lanjutkan rancangan teknik Anda di satu tempat." />} />
    <Route path="/progress" element={<SectionPage title="Learning Progress" eyebrow="PERKEMBANGAN" description="Pantau perjalanan belajar dan capaian Anda." />} />
    <Route path="/docs" element={<SectionPage title="Documentation" eyebrow="PANDUAN" description="Panduan penggunaan TECHNOVERSE akan bertumbuh bersama fitur platform." />} />
    <Route path="/settings" element={<SectionPage title="Settings" eyebrow="PREFERENSI" description="Preferensi pengalaman belajar Anda." />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense></AppShell>;
}
