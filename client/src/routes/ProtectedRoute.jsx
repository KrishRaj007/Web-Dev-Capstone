import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main role="status" aria-live="polite" className="page-container">
        <p>Checking your session...</p>
        <LoadingSkeleton rows={3} />
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    return (
      <main aria-labelledby="forbidden-title" style={{ maxWidth: 720, margin: '4rem auto', padding: '0 1.5rem' }}>
        <p style={{ marginBottom: '0.5rem', color: '#475569', fontSize: '0.875rem', fontWeight: 600 }}>403 | ACCESS RESTRICTED</p>
        <h1 id="forbidden-title" style={{ margin: '0 0 0.75rem', color: '#111827', fontSize: '1.5rem' }}>You do not have access to this page</h1>
        <p style={{ marginBottom: '1.5rem', color: '#475569', lineHeight: 1.6 }}>
          Your account does not have the role required to view this institutional resource.
        </p>
        <Link to="/" style={{ color: '#1d4ed8', fontWeight: 600 }}>Return to the home page</Link>
      </main>
    );
  }

  return children || <Outlet />;
}
