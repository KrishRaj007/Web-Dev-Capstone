import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import { FormError } from '../components/FormFeedback';

const roleDestinations = {
  student: '/student/drives',
  recruiter: '/recruiter/drives',
  coordinator: '/coordinator/drives',
  admin: '/admin/recruiters',
};

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const normalizedEmail = email.trim();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    setEmailError(validEmail ? '' : 'Enter a valid email address.');
    setPasswordError(password ? '' : 'Enter your password.');
    if (!validEmail || !password) return;

    try {
      const user = await login(normalizedEmail, password);
      navigate(roleDestinations[user.role] || '/', { replace: true });
    } catch (error) {
      setFormError(error.response?.data?.message || 'Unable to sign in. Check your credentials and try again.');
    }
  };

  return (
    <main className="min-h-screen grid place-items-center p-4 bg-canvas text-ink">
      <section className="w-full max-w-sm p-8 bg-surface border border-border rounded-sm">
        <header className="mb-6">
          <h1 className="text-xl font-semibold mb-1">Sign in</h1>
          <p className="text-sm text-muted">CareerForge Placement Portal</p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'email-error' : undefined}
              className={`px-3 py-2 text-sm bg-canvas text-ink border rounded-sm ${emailError ? 'border-danger' : 'border-border'}`}
            />
            {emailError && <p id="email-error" className="text-sm text-danger" role="alert">{emailError}</p>}
          </div>

          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={passwordError}
          />
          <FormError message={formError} />

          <button type="submit" disabled={loading} className="w-full py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 text-sm text-center text-muted">
          No account? <Link to="/register" className="text-primary underline">Register</Link>
        </p>
      </section>
    </main>
  );
}
