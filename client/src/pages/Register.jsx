import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import { FormError, FormSuccess } from '../components/FormFeedback';

const branches = ['CSE', 'ECE', 'ME', 'CE', 'EEE', 'IT'];

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    name: '', email: '', password: '', rollNumber: '', branch: 'CSE',
    cgpa: '', backlogs: '0', companyName: '', designation: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role,
      ...(role === 'student'
        ? { rollNumber: form.rollNumber.trim(), branch: form.branch, cgpa: Number(form.cgpa), backlogs: Number(form.backlogs) }
        : { companyName: form.companyName.trim(), designation: form.designation.trim() }),
    };

    try {
      await client.post('/api/auth/register', payload);
      if (role === 'student') {
        await login(payload.email, payload.password);
        navigate('/student/drives', { replace: true });
      } else {
        setSuccess('Registration submitted. Your account is pending administrator approval.');
        setForm((current) => ({ ...current, password: '' }));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registration failed. Review your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full px-3 py-2 text-sm bg-canvas text-ink border border-border rounded-sm';
  const labelClass = 'text-sm font-medium';

  return (
    <main className="min-h-screen grid place-items-center p-4 bg-canvas text-ink">
      <section className="w-full max-w-lg p-8 bg-surface border border-border rounded-sm">
        <header className="mb-6">
          <h1 className="text-xl font-semibold mb-1">Create an account</h1>
          <p className="text-sm text-muted">Register for the CareerForge placement portal.</p>
        </header>

        <div className="grid grid-cols-2 gap-2 mb-5" role="group" aria-label="Account type">
          {['student', 'recruiter'].map((option) => (
            <button key={option} type="button" aria-pressed={role === option} onClick={() => setRole(option)}
              className={`py-2 text-sm font-medium capitalize border rounded-sm ${role === option ? 'bg-primary text-white border-primary' : 'bg-canvas text-ink border-border'}`}>
              {option}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className={labelClass} htmlFor="name">Full name</label>
            <input id="name" className={inputClass} value={form.name} onChange={update('name')} autoComplete="name" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelClass} htmlFor="email">Email</label>
            <input id="email" className={inputClass} type="email" value={form.email} onChange={update('email')} autoComplete="email" required />
          </div>
          <PasswordInput id="password" label="Password" value={form.password} onChange={update('password')} autoComplete="new-password" />

          {role === 'student' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className={labelClass} htmlFor="rollNumber">Roll number</label>
                  <input id="rollNumber" className={inputClass} value={form.rollNumber} onChange={update('rollNumber')} required />
                </div>
                <div className="flex flex-col gap-1">
                  <label className={labelClass} htmlFor="branch">Branch</label>
                  <select id="branch" className={inputClass} value={form.branch} onChange={update('branch')}>
                    {branches.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className={labelClass} htmlFor="cgpa">CGPA</label>
                  <input id="cgpa" className={inputClass} type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={update('cgpa')} required />
                </div>
                <div className="flex flex-col gap-1">
                  <label className={labelClass} htmlFor="backlogs">Backlogs</label>
                  <input id="backlogs" className={inputClass} type="number" min="0" step="1" value={form.backlogs} onChange={update('backlogs')} required />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <label className={labelClass} htmlFor="companyName">Company name</label>
                <input id="companyName" className={inputClass} value={form.companyName} onChange={update('companyName')} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className={labelClass} htmlFor="designation">Designation</label>
                <input id="designation" className={inputClass} value={form.designation} onChange={update('designation')} required />
              </div>
            </>
          )}

          <FormError message={error} />
          <FormSuccess message={success} />
          <button type="submit" disabled={loading} className="w-full py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-60">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">Already registered? <Link className="text-primary underline" to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
