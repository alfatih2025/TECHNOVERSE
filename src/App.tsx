import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
export default function App() {
  return <AppShell><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/learn" element={<SectionPage title="Learning Center" eyebrow="BELAJAR" description="Bangun pemahaman teknik secara bertahap, dari konsep dasar hingga sistem cerdas." />} />
    <Route path="/components" element={<SectionPage title="Component Library" eyebrow="REFERENSI" description="Jelajahi komponen, fungsi, dan cara penggunaannya dalam rangkaian elektronik." />} />
    <Route path="/electronics-lab" element={<SectionPage title="Virtual Electronics Lab" eyebrow="LABORATORIUM" description="Ruang kerja rangkaian interaktif disiapkan untuk tahap berikutnya." />} />
    <Route path="/robotics-lab" element={<SectionPage title="Robotics Laboratory" eyebrow="ROBOTIKA" description="Ruang desain dan eksperimen robot akan hadir pada tahap pengembangan robotika." />} />
    <Route path="/projects" element={<SectionPage title="My Projects" eyebrow="KARYA" description="Simpan dan lanjutkan rancangan teknik Anda di satu tempat." />} />
    <Route path="/progress" element={<SectionPage title="Learning Progress" eyebrow="PERKEMBANGAN" description="Pantau perjalanan belajar dan capaian Anda." />} />
    <Route path="/docs" element={<SectionPage title="Documentation" eyebrow="PANDUAN" description="Panduan penggunaan TECHNOVERSE akan bertumbuh bersama fitur platform." />} />
    <Route path="/settings" element={<SectionPage title="Settings" eyebrow="PREFERENSI" description="Preferensi pengalaman belajar Anda." />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AppShell>;
}
