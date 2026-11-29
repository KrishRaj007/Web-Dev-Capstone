import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import client from './api/client';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Header from './components/common/Header';
import ScrollProgress from './components/common/ScrollProgress';
import BackToTop from './components/common/BackToTop';
import CookieBanner from './components/common/CookieBanner';
import FloatingContact from './components/common/FloatingContact';
import FAQItem from './components/common/FAQItem';
import LastUpdated from './components/common/LastUpdated';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfileSummary from './components/student/ProfileSummary';
import StudentDrives from './pages/student/StudentDrives';
import StudentApplications from './pages/student/StudentApplications';
import StudentOffers from './pages/student/StudentOffers';
import RecruiterDrives from './pages/recruiter/RecruiterDrives';
import DriveApplicants from './pages/recruiter/DriveApplicants';
import CorrectionResolution from './components/recruiter/CorrectionResolution';
import CoordinatorLogistics from './pages/coordinator/CoordinatorLogistics';
import CoordinatorAttendance from './pages/coordinator/CoordinatorAttendance';
import RecruiterQueue from './pages/admin/RecruiterQueue';
import CorrectionQueue from './pages/admin/CorrectionQueue';
import StudentDebarment from './pages/admin/StudentDebarment';
import AuditLogs from './pages/admin/AuditLogs';
import { useUTMTracking } from './hooks/useUTM';

function getInitialTheme() {
  try { return window.localStorage.getItem('careerforge-theme') === 'dark'; } catch { return false; }
}

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const destinations = { student: '/student/drives', recruiter: '/recruiter/drives', coordinator: '/coordinator/logistics', admin: '/admin/recruiters' };
  return <Navigate to={destinations[user.role] || '/login'} replace />;
}

function SearchResults() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const query = (params.get('q') || '').trim().toLowerCase();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    client.get('/api/drives')
      .then((response) => { if (active) setDrives(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to search drives.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  if (!user) return <main className="page-container"><h1>Search drives</h1><p>Sign in to search placement drives.</p><Link to="/login">Sign in</Link></main>;
  const results = drives.filter((drive) => `${drive.companyName} ${drive.roleTitle}`.toLowerCase().includes(query));
  return <main className="page-container">
    <h1>Search results</h1>
    <p className="text-muted">Showing drives matching “{query}”.</p>
    {loading && <p role="status">Searching drives...</p>}
    {error && <p className="text-danger" role="alert">{error}</p>}
    {!loading && !error && !results.length && <p>No matching drives found.</p>}
    <ul className="search-results">{results.map((drive) => <li key={drive._id}><span><strong>{drive.companyName}</strong> · {drive.roleTitle}</span><Link to={user.role === 'student' ? '/student/drives' : '/recruiter/drives'}>Open</Link></li>)}</ul>
  </main>;
}

export default function App() {
  const [dark, setDark] = useState(getInitialTheme);
  useUTMTracking();

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { window.localStorage.setItem('careerforge-theme', dark ? 'dark' : 'light'); } catch { /* Storage may be disabled. */ }
  }, [dark]);

  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <ScrollProgress />
    <Header dark={dark} onThemeToggle={() => setDark((value) => !value)} />
    <div id="main-content" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/search" element={<SearchResults />} />

        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student/profile" element={<main className="page-container"><ProfileSummary /></main>} />
          <Route path="/student/drives" element={<StudentDrives />} />
          <Route path="/student/applications" element={<StudentApplications />} />
          <Route path="/student/offers" element={<StudentOffers />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
          <Route path="/recruiter/drives" element={<RecruiterDrives />} />
          <Route path="/recruiter/applicants" element={<DriveApplicants />} />
          <Route path="/recruiter/corrections" element={<main className="page-container"><CorrectionResolution /></main>} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['coordinator']} />}>
          <Route path="/coordinator/logistics" element={<CoordinatorLogistics />} />
          <Route path="/coordinator/attendance" element={<CoordinatorAttendance />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin/recruiters" element={<RecruiterQueue />} />
          <Route path="/admin/corrections" element={<CorrectionQueue />} />
          <Route path="/admin/students" element={<StudentDebarment />} />
          <Route path="/admin/audit" element={<AuditLogs />} />
        </Route>

        <Route path="*" element={<main className="page-container"><h1>Page not found</h1><Link to="/">Return home</Link></main>} />
      </Routes>
    </div>
    <footer className="site-footer">
      <section aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently asked questions</h2>
        <FAQItem question="How do I get help with my account?" answer="Use the Contact support link or contact your placement office." />
        <FAQItem question="Where can I review placement activity?" answer="Your portal navigation shows the drives, applications, offers, or reviews available to your role." />
      </section>
      <p>Last updated: <LastUpdated /></p>
    </footer>
    <CookieBanner />
    <BackToTop />
    <FloatingContact />
  </>;
}
