import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import PasswordInput from '../components/PasswordInput';
import { FormError } from '../components/FormFeedback';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await client.post('/api/auth/login', { email, password });
      login(res.data.data.user, res.data.data.token);
      const role = res.data.data.user.role;
      const dest = {
        student: '/student/drives',
        recruiter: '/recruiter/drives',
        coordinator: '/coordinator/drives',
        admin: '/admin/recruiters',
      };
      navigate(dest[role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--color-bg)' }}>
      <div
        className="w-full max-w-sm p-8"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}
      >
        <div className="mb-6">
          <h1 className="text-xl font-semibold mb-1" style={{ color: 'var(--color-text)' }}>Sign in</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>CareerForge Placement Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              required
              className="px-3 py-2 text-sm border outline-none"
              style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
            />
          </div>

          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <FormError message={error} />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 text-sm font-medium transition-opacity"
            style={{
              background: 'var(--color-primary)',
              color: '#fff',
              borderRadius: 'var(--radius)',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 text-sm text-center" style={{ color: 'var(--color-text-muted)' }}>
          No account?{' '}
          <Link to="/register" style={{ color: 'var(--color-primary)' }}>
            Register
          </Link>
        </p>

        <p className="mt-6 text-xs text-center" style={{ color: 'var(--color-text-muted)' }}>
          Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}
