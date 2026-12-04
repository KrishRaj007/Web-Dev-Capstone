import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import CopyButton from './CopyButton';
import MobileMenu from './MobileMenu';
import SiteSearch from './SiteSearch';
import ThemeToggle from './ThemeToggle';

const roleLinks = {
  student: [
    { label: 'Profile', to: '/student/profile' },
    { label: 'Drives', to: '/student/drives' },
    { label: 'Applications', to: '/student/applications' },
    { label: 'Offers', to: '/student/offers' },
  ],
  recruiter: [
    { label: 'Drives', to: '/recruiter/drives' },
    { label: 'Applicants', to: '/recruiter/applicants' },
    { label: 'Corrections', to: '/recruiter/corrections' },
  ],
  coordinator: [
    { label: 'Logistics', to: '/coordinator/logistics' },
    { label: 'Attendance', to: '/coordinator/attendance' },
  ],
  admin: [
    { label: 'Recruiters', to: '/admin/recruiters' },
    { label: 'Corrections', to: '/admin/corrections' },
    { label: 'Students', to: '/admin/students' },
    { label: 'Audit log', to: '/admin/audit' },
  ],
};

export default function Header({ dark, onThemeToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user ? roleLinks[user.role] || [] : [];
  const signOut = async () => {
    try { await logout(); } finally { navigate('/login', { replace: true }); }
  };

  return <header className="site-header no-print">
    <div className="site-header-inner">
      <Link className="brand" to="/">CareerForge</Link>
      <nav aria-label="Main navigation" className="desktop-navigation">
        {links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
      </nav>
      <div className="header-actions">
        <div className="desktop-search"><SiteSearch /></div>
        {user && <div className="user-email"><span className="text-xs text-muted">{user.email}</span><CopyButton text={user.email} label="Copy email" /></div>}
        <ThemeToggle dark={dark} onToggle={onThemeToggle} />
        {user ? <button type="button" onClick={signOut} className="sign-out">Sign out</button> : <Link to="/login" className="sign-in">Sign in</Link>}
        <div className="mobile-navigation"><MobileMenu links={links} user={user} onLogout={signOut} /></div>
      </div>
    </div>
  </header>;
}
