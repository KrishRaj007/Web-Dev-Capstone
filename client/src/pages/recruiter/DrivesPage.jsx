import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { FormError, FormSuccess } from '../../components/FormFeedback';
import ConfirmModal from '../../components/ConfirmModal';

export default function RecruiterDrivesPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmClose, setConfirmClose] = useState(null);
  const [confirmPublish, setConfirmPublish] = useState(null);
  const [acting, setActing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    companyName: '', roleTitle: '', ctc: '', driveType: 'Criteria',
    minCgpa: '', maxBacklogs: '0', allowedBranches: 'CSE', deadline: '',
    venue: '', scheduleNotes: '',
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, drivesRes] = await Promise.all([
        client.get('/api/auth/me'),
        client.get('/api/drives'),
      ]);
      setProfile(profileRes.data.data?.profile);
      setDrives(drivesRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data.');
    } finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true); setError('');
    try {
      await client.post('/api/drives', {
        companyName: form.companyName,
        roleTitle: form.roleTitle,
        ctc: parseInt(form.ctc, 10),
        driveType: form.driveType,
        minCgpa: parseFloat(form.minCgpa),
        maxBacklogs: parseInt(form.maxBacklogs, 10),
        allowedBranches: form.allowedBranches.split(',').map((b) => b.trim()),
        deadline: new Date(form.deadline).toISOString(),
        logistics: { venue: form.venue, scheduleNotes: form.scheduleNotes },
      });
      setSuccess('Drive created as Draft.');
      setShowCreate(false);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create drive.');
    } finally { setCreating(false); }
  };

  const transition = async (driveId, status) => {
    setActing(true); setError('');
    try {
      await client.patch(`/api/drives/${driveId}`, { status });
      await fetchData();
      setSuccess(`Drive ${status.toLowerCase()} successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Status transition failed.');
    } finally { setActing(false); setConfirmClose(null); }
  };

  const publishResults = async (driveId) => {
    setActing(true); setError('');
    try {
      await client.post(`/api/drives/${driveId}/publish-results`);
      await fetchData();
      setSuccess('Results published and candidates notified.');
      setConfirmPublish(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish results.');
    } finally { setActing(false); }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton rows={4} /></div>;

  const approvalStatus = profile?.approvalStatus || 'Pending';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {approvalStatus !== 'Approved' && (
        <div className="mb-5 px-4 py-3 rounded text-sm" style={{ background: '#fefce8', border: '1px solid #fde68a', color: '#92400e', borderRadius: 'var(--radius)' }}>
          {approvalStatus === 'Pending'
            ? 'Your recruiter account is pending admin approval. You cannot post drives until approved.'
            : 'Your recruiter account was rejected. Contact an admin for assistance.'}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>My Drives</h1>
        {approvalStatus === 'Approved' && (
          <button onClick={() => setShowCreate(true)} className="text-sm font-medium px-4 py-2" style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer' }}>
            New Drive
          </button>
        )}
      </div>

      <FormError message={error} />
      <FormSuccess message={success} />

      {/* Drive List */}
      {drives.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No drives yet. Create one to get started.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {drives.map((drive) => (
            <div key={drive._id} className="p-5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h2 className="font-semibold" style={{ color: 'var(--color-text)' }}>{drive.companyName}</h2>
                  <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{drive.roleTitle}</p>
                </div>
                <span className="text-xs font-medium px-2 py-1 rounded" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius)' }}>{drive.status}</span>
              </div>
              <div className="flex flex-wrap gap-4 text-sm mb-3" style={{ color: 'var(--color-text-muted)' }}>
                <span>Deadline: {new Date(drive.deadline).toLocaleDateString()}</span>
                <span>{drive.driveType}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Link to={`/recruiter/drives/${drive._id}/applicants`} className="text-xs font-medium px-3 py-1.5 no-underline" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}>
                  View Applicants
                </Link>
                {drive.status === 'Draft' && (
                  <button onClick={() => transition(drive._id, 'Open')} disabled={acting} className="text-xs font-medium px-3 py-1.5" style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: acting ? 'not-allowed' : 'pointer' }}>
                    Open Drive
                  </button>
                )}
                {drive.status === 'Open' && (
                  <button onClick={() => setConfirmClose(drive)} className="text-xs font-medium px-3 py-1.5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius)', cursor: 'pointer' }}>
                    Close Drive
                  </button>
                )}
                {drive.status === 'Closed' && (
                  <button onClick={() => setConfirmPublish(drive)} className="text-xs font-medium px-3 py-1.5" style={{ background: 'var(--color-success)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer' }}>
                    Publish Results
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Drive Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-lg my-8 p-6" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
            <h2 className="font-semibold text-base mb-4" style={{ color: 'var(--color-text)' }}>Create New Drive</h2>
            <form onSubmit={handleCreate} className="flex flex-col gap-3">
              {[
                { id: 'companyName', label: 'Company Name', type: 'text' },
                { id: 'roleTitle', label: 'Role Title', type: 'text' },
                { id: 'ctc', label: 'CTC (in Rs.)', type: 'number' },
                { id: 'minCgpa', label: 'Min CGPA', type: 'number' },
                { id: 'maxBacklogs', label: 'Max Backlogs', type: 'number' },
                { id: 'allowedBranches', label: 'Allowed Branches (comma-separated)', type: 'text' },
                { id: 'deadline', label: 'Application Deadline', type: 'datetime-local' },
                { id: 'venue', label: 'Venue', type: 'text' },
                { id: 'scheduleNotes', label: 'Schedule Notes', type: 'text' },
              ].map(({ id, label, type }) => (
                <div key={id} className="flex flex-col gap-1">
                  <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{label}</label>
                  <input
                    type={type}
                    value={form[id]}
                    onChange={(e) => setForm((f) => ({ ...f, [id]: e.target.value }))}
                    required
                    className="px-3 py-2 text-sm border outline-none"
                    style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                  />
                </div>
              ))}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Drive Type</label>
                <select value={form.driveType} onChange={(e) => setForm((f) => ({ ...f, driveType: e.target.value }))} className="px-3 py-2 text-sm border outline-none" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}>
                  <option>Criteria</option>
                  <option>Open</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end mt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="text-sm px-4 py-2" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="text-sm font-medium px-4 py-2" style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: creating ? 'not-allowed' : 'pointer', opacity: creating ? 0.7 : 1 }}>
                  {creating ? 'Creating...' : 'Create Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal isOpen={!!confirmClose} title="Close Drive" message={`Close ${confirmClose?.companyName} drive? Students will no longer be able to apply.`} confirmLabel="Close Drive" onConfirm={() => transition(confirmClose._id, 'Closed')} onCancel={() => setConfirmClose(null)} />
      <ConfirmModal isOpen={!!confirmPublish} title="Publish Results" message={`Publish final results for ${confirmPublish?.companyName}? All applications will be hard-locked. This cannot be undone.`} confirmLabel="Publish Results" danger onConfirm={() => publishResults(confirmPublish._id)} onCancel={() => setConfirmPublish(null)} />
    </div>
  );
}
