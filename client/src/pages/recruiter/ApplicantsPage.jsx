import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../../api/client';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { FormError, FormSuccess } from '../../components/FormFeedback';

const statusOptions = ['Shortlisted', 'Selected', 'Rejected'];
const statusColors = {
  Applied: { bg: '#eff6ff', color: '#1d4ed8' },
  Shortlisted: { bg: '#fefce8', color: '#a16207' },
  Selected: { bg: '#f0fdf4', color: '#15803d' },
  Rejected: { bg: '#fef2f2', color: '#b91c1c' },
};

export default function ApplicantsPage() {
  const { driveId } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => { fetchApplicants(); }, [driveId]);

  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const res = await client.get(`/api/drives/${driveId}/applications`);
      setApplicants(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load applicants.');
    } finally { setLoading(false); }
  };

  const updateStatus = async (applicationId, status) => {
    setError(''); setSuccess('');
    try {
      await client.patch(`/api/drives/${driveId}/applications/${applicationId}/status`, { status });
      setSuccess(`Status updated to ${status}.`);
      await fetchApplicants();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8"><LoadingSkeleton rows={5} /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6" style={{ color: 'var(--color-text)' }}>Applicant Roster</h1>
      <FormError message={error} />
      <FormSuccess message={success} />

      {applicants.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No applicants yet.</p>
      ) : (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                {['Student', 'Roll No.', 'Branch', 'CGPA', 'Attendance', 'Status', 'Already Placed', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-xs" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {applicants.map((app, i) => {
                const sc = statusColors[app.status] || {};
                return (
                  <tr key={app._id} style={{ borderBottom: i < applicants.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--color-text)' }}>{app.studentId?.name || '-'}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{app.studentProfile?.rollNumber || '-'}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{app.studentProfile?.branch || '-'}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{app.studentProfile?.cgpa ?? '-'}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{app.attendance}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ background: sc.bg, color: sc.color, borderRadius: 'var(--radius)' }}>{app.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      {app.alreadyPlaced && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ background: '#fef9c3', color: '#a16207', borderRadius: 'var(--radius)' }}>Already placed</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {!app.isLocked ? (
                        <select
                          value={app.status}
                          onChange={(e) => updateStatus(app._id, e.target.value)}
                          className="text-xs border px-2 py-1 outline-none"
                          style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                        >
                          <option value={app.status} disabled>{app.status}</option>
                          {statusOptions.filter((s) => s !== app.status).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Locked</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
