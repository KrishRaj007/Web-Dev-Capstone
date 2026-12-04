import { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteSearch from './SiteSearch';

export default function MobileMenu({ links, user, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <div className="mobile-menu">
    <button type="button" className="mobile-menu-toggle px-3 py-2 border border-border rounded-sm" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((value) => !value)}>{open ? 'Close menu' : 'Menu'}</button>
    {open && <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-menu-panel">
      <SiteSearch onNavigate={close} />
      {links.map((link) => <Link key={link.to} to={link.to} onClick={close} className="block py-2">{link.label}</Link>)}
      {user ? <button type="button" onClick={() => { close(); onLogout(); }} className="py-2 text-left text-danger">Sign out</button> : <Link to="/login" onClick={close} className="py-2">Sign in</Link>}
    </nav>}
  </div>;
}
