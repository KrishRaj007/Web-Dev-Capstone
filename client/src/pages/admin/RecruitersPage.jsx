import { useEffect, useState } from 'react';
import client from '../../api/client';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { FormError, FormSuccess } from '../../components/FormFeedback';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('Pending');
  const [confirmAction, setConfirmAction] = useState(null);
  const [acting, setActing] = useState(false);

  useEffect(() => { fetchRecruiters(); }, [filter]);

  const fetchRecruiters = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/admin/recruiters', { params: { approvalStatus: filter || undefined } });
      setRecruiters(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load recruiters.');
    } finally { setLoading(false); }
  };

  const handleReview = async () => {
    if (!confirmAction) return;
    setActing(true); setError(''); setSuccess('');
    try {
      await client.patch(`/api/admin/recruiters/${confirmAction.profileId}/review`, { decision: confirmAction.decision });
      setSuccess(`Recruiter ${confirmAction.decision.toLowerCase()} successfully.`);
      setConfirmAction(null);
      await fetchRecruiters();
    } catch (err) {
      setError(err.response?.data?.message || 'Review action failed.');
    } finally { setActing(false); }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton rows={4} /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6" style={{ color: 'var(--color-text)' }}>Recruiter Onboarding</h1>
      <FormError message={error} />
      <FormSuccess message={success} />

      <div className="flex gap-2 mb-5">
        {['', 'Pending', 'Approved', 'Rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="text-sm font-medium px-3 py-1.5"
            style={{
              background: filter === s ? 'var(--color-primary)' : 'var(--color-surface)',
              color: filter === s ? '#fff' : 'var(--color-text-muted)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius)',
              cursor: 'pointer',
            }}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {recruiters.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No recruiters found for this filter.</p>
      ) : (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                {['Name', 'Email', 'Company', 'Designation', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-xs" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recruiters.map((r, i) => (
                <tr key={r._id} style={{ borderBottom: i < recruiters.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                  <td className="px-4 py-3 font-medium" style={{ color: 'var(--color-text)' }}>{r.userId?.name || '-'}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{r.userId?.email || '-'}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{r.companyName}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{r.designation}</td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded"
                      style={{
                        background: r.approvalStatus === 'Approved' ? '#f0fdf4' : r.approvalStatus === 'Rejected' ? '#fef2f2' : '#fefce8',
                        color: r.approvalStatus === 'Approved' ? 'var(--color-success)' : r.approvalStatus === 'Rejected' ? 'var(--color-danger)' : '#a16207',
                        borderRadius: 'var(--radius)',
                      }}
                    >
                      {r.approvalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {r.approvalStatus === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setConfirmAction({ profileId: r._id, decision: 'Approved', name: r.userId?.name })}
                          className="text-xs font-medium px-3 py-1"
                          style={{ background: 'var(--color-success)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer' }}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setConfirmAction({ profileId: r._id, decision: 'Rejected', name: r.userId?.name })}
                          className="text-xs font-medium px-3 py-1"
                          style={{ background: 'var(--color-danger)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer' }}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmAction}
        title={`${confirmAction?.decision} Recruiter`}
        message={`${confirmAction?.decision} ${confirmAction?.name}? This action will update their account status.`}
        confirmLabel={confirmAction?.decision}
        danger={confirmAction?.decision === 'Rejected'}
        onConfirm={handleReview}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
