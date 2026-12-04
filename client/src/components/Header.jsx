import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  );
}

export default function Header({ darkMode, toggleDark }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const roleLinks = {
    student: [
      { label: 'Drives', to: '/student/drives' },
      { label: 'Applications', to: '/student/applications' },
      { label: 'Offers', to: '/student/offers' },
    ],
    recruiter: [
      { label: 'My Drives', to: '/recruiter/drives' },
    ],
    coordinator: [
      { label: 'Drives', to: '/coordinator/drives' },
    ],
    admin: [
      { label: 'Recruiters', to: '/admin/recruiters' },
      { label: 'Corrections', to: '/admin/corrections' },
      { label: 'Audit Log', to: '/admin/audit' },
    ],
  };

  const links = user ? (roleLinks[user.role] || []) : [];

  return (
    <header
      className="sticky top-0 z-50 w-full transition-shadow"
      style={{
        background: 'var(--color-bg)',
        borderBottom: '1px solid var(--color-border)',
        boxShadow: scrolled ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="font-semibold text-base mr-2 no-underline"
          style={{ color: 'var(--color-text)' }}
        >
          CareerForge
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="px-3 py-1.5 rounded text-sm font-medium transition-colors no-underline"
              style={{
                color: 'var(--color-text-muted)',
                borderRadius: 'var(--radius)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-surface)'; e.currentTarget.style.color = 'var(--color-text)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Site Search */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 flex-1 max-w-xs">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search drives..."
            aria-label="Search drives"
            className="w-full px-3 py-1.5 text-sm border rounded outline-none"
            style={{
              background: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
              borderRadius: 'var(--radius)',
            }}
          />
        </form>

        {/* Right side actions */}
        <div className="ml-auto flex items-center gap-2">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded transition-colors"
            style={{
              color: 'var(--color-text-muted)',
              borderRadius: 'var(--radius)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-surface)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded font-medium" style={{ background: 'var(--color-surface)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius)' }}>
                {user.role}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium px-3 py-1.5 rounded transition-colors"
                style={{ color: 'var(--color-danger)', borderRadius: 'var(--radius)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-surface)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="text-sm font-medium px-3 py-1.5 rounded no-underline transition-colors"
              style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)' }}
            >
              Sign in
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            style={{ borderRadius: 'var(--radius)' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12"/>
              ) : (
                <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="md:hidden border-t px-4 py-3 flex flex-col gap-2"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
        >
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search drives..."
              className="flex-1 px-3 py-1.5 text-sm border rounded"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
            />
          </form>
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium py-2 no-underline"
              style={{ color: 'var(--color-text)' }}
            >
              {l.label}
            </Link>
          ))}
          {user && (
            <button
              onClick={() => { setMenuOpen(false); handleLogout(); }}
              className="text-sm font-medium py-2 text-left"
              style={{ color: 'var(--color-danger)' }}
            >
              Sign out
            </button>
          )}
        </div>
      )}
    </header>
  );
}
