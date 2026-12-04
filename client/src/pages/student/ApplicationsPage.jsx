import { useEffect, useState } from 'react';
import client from '../../api/client';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { FormError } from '../../components/FormFeedback';

const statusColors = {
  Applied: { bg: '#eff6ff', color: '#1d4ed8' },
  Shortlisted: { bg: '#fefce8', color: '#a16207' },
  Selected: { bg: '#f0fdf4', color: '#15803d' },
  Rejected: { bg: '#fef2f2', color: '#b91c1c' },
};

export default function StudentApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [correctionApp, setCorrectionApp] = useState(null);
  const [reason, setReason] = useState('');
  const [correctionError, setCorrectionError] = useState('');
  const [correctionSuccess, setCorrectionSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/student/applications');
      setApplications(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  const submitCorrection = async (e) => {
    e.preventDefault();
    setCorrectionError('');
    setCorrectionSuccess('');
    setSubmitting(true);
    try {
      await client.post('/api/corrections', { applicationId: correctionApp._id, reason });
      setCorrectionSuccess('Correction request submitted for administrative review.');
      setCorrectionApp(null);
      setReason('');
    } catch (err) {
      setCorrectionError(err.response?.data?.message || 'Failed to submit correction request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton rows={4} /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6" style={{ color: 'var(--color-text)' }}>My Applications</h1>
      <FormError message={error} />

      {applications.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>You have not applied to any drives yet.</p>
      ) : (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                {['Company', 'Role', 'Applied On', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-xs" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {applications.map((app, i) => {
                const sc = statusColors[app.status] || {};
                return (
                  <tr key={app._id} style={{ borderBottom: i < applications.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--color-text)' }}>{app.driveId?.companyName || '-'}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--color-text-muted)' }}>{app.driveId?.roleTitle || '-'}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--color-text-muted)' }}>{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ background: sc.bg, color: sc.color, borderRadius: 'var(--radius)' }}>{app.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      {app.isLocked && (
                        <button
                          onClick={() => setCorrectionApp(app)}
                          className="text-xs font-medium underline"
                          style={{ color: 'var(--color-primary)', background: 'transparent', border: 'none', cursor: 'pointer' }}
                        >
                          Request Correction
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Correction Request Modal */}
      {correctionApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }} role="dialog" aria-modal="true">
          <div className="w-full max-w-sm p-6" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
            <h2 className="font-semibold text-base mb-1" style={{ color: 'var(--color-text)' }}>Request Outcome Correction</h2>
            <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>
              {correctionApp.driveId?.companyName} - {correctionApp.driveId?.roleTitle}
            </p>
            <form onSubmit={submitCorrection} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Reason (min 10 characters)</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  minLength={10}
                  required
                  className="px-3 py-2 text-sm border outline-none resize-none"
                  style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                  placeholder="Describe the issue with your recorded outcome..."
                />
              </div>
              {correctionError && <div className="text-xs" style={{ color: 'var(--color-danger)' }}>{correctionError}</div>}
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setCorrectionApp(null)} className="text-sm px-4 py-2" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="text-sm font-medium px-4 py-2" style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {correctionSuccess && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 text-sm px-4 py-2 rounded shadow" style={{ background: 'var(--color-success)', color: '#fff', borderRadius: 'var(--radius)' }}>
          {correctionSuccess}
        </div>
      )}
    </div>
  );
}
