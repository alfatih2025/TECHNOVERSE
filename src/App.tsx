import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
import { LearningRoutes } from './pages/Learning/LearningPage';
import { ComponentLibraryRoutes } from './pages/ComponentLibrary/ComponentLibraryPage';
import { ProgrammingLabPage } from './pages/ProgrammingLab/ProgrammingLabPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { AccountPage } from './pages/Account/AccountPage';
export default function App() {
  return <AppShell><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/learn/*" element={<LearningRoutes />} />
    <Route path="/components/*" element={<ComponentLibraryRoutes />} />
    <Route path="/programming-lab" element={<ProgrammingLabPage />} />
    <Route path="/electronics-lab" element={<SectionPage title="Virtual Electronics Lab" eyebrow="LABORATORIUM" description="Ruang kerja rangkaian interaktif disiapkan untuk tahap berikutnya." />} />
    <Route path="/robotics-lab" element={<SectionPage title="Robotics Laboratory" eyebrow="ROBOTIKA" description="Ruang desain dan eksperimen robot akan hadir pada tahap pengembangan robotika." />} />
    <Route path="/projects" element={<ProjectsPage />} />
    <Route path="/progress" element={<SectionPage title="Learning Progress" eyebrow="PERKEMBANGAN" description="Pantau perjalanan belajar dan capaian Anda." />} />
    <Route path="/docs" element={<SectionPage title="Documentation" eyebrow="PANDUAN" description="Panduan penggunaan TECHNOVERSE akan bertumbuh bersama fitur platform." />} />
    <Route path="/account" element={<AccountPage />} />
    <Route path="/settings" element={<Navigate to="/account" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AppShell>;
}
