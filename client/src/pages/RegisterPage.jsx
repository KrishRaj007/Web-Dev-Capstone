import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import PasswordInput from '../components/PasswordInput';
import { FormError, FormSuccess } from '../components/FormFeedback';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Student fields
  const [rollNumber, setRollNumber] = useState('');
  const [branch, setBranch] = useState('CSE');
  const [cgpa, setCgpa] = useState('');
  const [backlogs, setBacklogs] = useState('0');
  // Recruiter fields
  const [companyName, setCompanyName] = useState('');
  const [designation, setDesignation] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = { name, email, password, role };
    if (role === 'student') {
      payload.rollNumber = rollNumber;
      payload.branch = branch;
      payload.cgpa = parseFloat(cgpa);
      payload.backlogs = parseInt(backlogs, 10);
    } else {
      payload.companyName = companyName;
      payload.designation = designation;
    }

    try {
      const res = await client.post('/api/auth/register', payload);
      if (role === 'recruiter') {
        setSuccess('Registration submitted. Your account is pending admin approval.');
      } else {
        login(res.data.data.user, res.data.data.token);
        navigate('/student/drives');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const branches = ['CSE', 'ECE', 'ME', 'CE', 'EEE', 'IT'];

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--color-bg)' }}>
      <div
        className="w-full max-w-md p-8"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}
      >
        <div className="mb-6">
          <h1 className="text-xl font-semibold mb-1" style={{ color: 'var(--color-text)' }}>Create account</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>CareerForge Placement Portal</p>
        </div>

        {/* Role toggle */}
        <div
          className="flex mb-5 p-1 gap-1"
          style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}
          role="group"
          aria-label="Account type"
        >
          {['student', 'recruiter'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className="flex-1 py-1.5 text-sm font-medium capitalize transition-colors"
              style={{
                background: role === r ? 'var(--color-primary)' : 'transparent',
                color: role === r ? '#fff' : 'var(--color-text-muted)',
                borderRadius: 'calc(var(--radius) - 2px)',
                border: 'none',
                cursor: 'pointer',
              }}
              aria-pressed={role === r}
            >
              {r}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1">
            <label htmlFor="name" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Full name</label>
            <input
              id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
              required placeholder="Your full name"
              className="px-3 py-2 text-sm border outline-none"
              style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Email</label>
            <input
              id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              required placeholder="you@example.com"
              className="px-3 py-2 text-sm border outline-none"
              style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
            />
          </div>

          <PasswordInput id="password" label="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />

          {role === 'student' && (
            <>
              <div className="flex gap-3">
                <div className="flex flex-col gap-1 flex-1">
                  <label htmlFor="roll" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Roll number</label>
                  <input
                    id="roll" type="text" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)}
                    required className="px-3 py-2 text-sm border outline-none"
                    style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                  />
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <label htmlFor="branch" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Branch</label>
                  <select
                    id="branch" value={branch} onChange={(e) => setBranch(e.target.value)}
                    className="px-3 py-2 text-sm border outline-none"
                    style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                  >
                    {branches.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex flex-col gap-1 flex-1">
                  <label htmlFor="cgpa" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>CGPA</label>
                  <input
                    id="cgpa" type="number" min="0" max="10" step="0.01" value={cgpa} onChange={(e) => setCgpa(e.target.value)}
                    required className="px-3 py-2 text-sm border outline-none"
                    style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                  />
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <label htmlFor="backlogs" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Backlogs</label>
                  <input
                    id="backlogs" type="number" min="0" value={backlogs} onChange={(e) => setBacklogs(e.target.value)}
                    required className="px-3 py-2 text-sm border outline-none"
                    style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                  />
                </div>
              </div>
            </>
          )}

          {role === 'recruiter' && (
            <>
              <div className="flex flex-col gap-1">
                <label htmlFor="company" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Company name</label>
                <input
                  id="company" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                  required className="px-3 py-2 text-sm border outline-none"
                  style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="designation" className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Designation</label>
                <input
                  id="designation" type="text" value={designation} onChange={(e) => setDesignation(e.target.value)}
                  required className="px-3 py-2 text-sm border outline-none"
                  style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                />
              </div>
            </>
          )}

          <FormError message={error} />
          <FormSuccess message={success} />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 text-sm font-medium"
            style={{
              background: 'var(--color-primary)',
              color: '#fff',
              borderRadius: 'var(--radius)',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Registering...' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-sm text-center" style={{ color: 'var(--color-text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-primary)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
