import { ReactNode, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { navigation } from '../navigation/items';
export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Navigasi utama">
      <NavLink to="/" className="brand" onClick={() => setOpen(false)} aria-label="TECHNOVERSE, beranda"><span className="brand-mark" aria-hidden="true"><span /></span><span className="brand-name">TECHNO<span>VERSE</span></span></NavLink>
      <div className="nav-label">WORKSPACE</div><nav className="nav-list">{navigation.map(({ label, path, Icon }) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-foot"><span className="status-dot"/> Mode eksplorasi <span className="local-tag">LOKAL</span></div>
    </aside>
    {open && <button className="mobile-scrim" aria-label="Tutup navigasi" onClick={() => setOpen(false)}/>}
    <div className="main-column"><header className="topbar"><button className="menu-button" aria-label={open ? 'Tutup navigasi' : 'Buka navigasi'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button><div className="breadcrumb"><span>TECHNOVERSE</span><span className="crumb-sep">/</span><span>Engineering workspace</span></div><div className="topbar-right"><span className="online-indicator"><i/> Demo lokal</span><div className="avatar" aria-label="Profil pengguna demo">E</div></div></header><main id="main-content" tabIndex={-1}>{children}</main></div>
  </div>;
}
