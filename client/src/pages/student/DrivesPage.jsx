import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { FormError } from '../../components/FormFeedback';
import ConfirmModal from '../../components/ConfirmModal';

const statusColors = {
  Applied: { bg: '#eff6ff', color: '#1d4ed8' },
  Shortlisted: { bg: '#fefce8', color: '#a16207' },
  Selected: { bg: '#f0fdf4', color: '#15803d' },
  Rejected: { bg: '#fef2f2', color: '#b91c1c' },
};

export default function StudentDrivesPage() {
  const [drives, setDrives] = useState([]);
  const [eligibility, setEligibility] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(null);
  const [confirmDrive, setConfirmDrive] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/drives');
      setDrives(res.data.data || []);
      // Fetch eligibility for each open drive
      await Promise.allSettled(
        (res.data.data || []).map(async (d) => {
          if (d.status === 'Open') {
            try {
              const elig = await client.get(`/api/drives/${d._id}/eligibility`);
              setEligibility((prev) => ({ ...prev, [d._id]: elig.data.data }));
            } catch (err) {
              const reason = err.response?.data?.data?.reason || 'Not eligible';
              setEligibility((prev) => ({ ...prev, [d._id]: { eligible: false, reason } }));
            }
          }
        })
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load drives.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (driveId) => {
    setApplying(driveId);
    try {
      await client.post(`/api/drives/${driveId}/apply`);
      setConfirmDrive(null);
      navigate('/student/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not apply. Please try again.');
    } finally {
      setApplying(null);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton rows={4} /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6" style={{ color: 'var(--color-text)' }}>Placement Drives</h1>

      <FormError message={error} />

      {drives.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No active drives available at this time.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {drives.map((drive) => {
            const elig = eligibility[drive._id];
            return (
              <div
                key={drive._id}
                className="p-5"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-semibold text-base" style={{ color: 'var(--color-text)' }}>{drive.companyName}</h2>
                    <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{drive.roleTitle}</p>
                  </div>
                  <span
                    className="text-xs font-medium px-2 py-1 rounded shrink-0"
                    style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius)' }}
                  >
                    {drive.driveType}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>
                  <span>CTC: {drive.ctc ? `Rs. ${(drive.ctc / 100000).toFixed(1)} LPA` : 'N/A'}</span>
                  <span>Min CGPA: {drive.minCgpa}</span>
                  <span>Max Backlogs: {drive.maxBacklogs}</span>
                  <span>Deadline: {new Date(drive.deadline).toLocaleDateString()}</span>
                </div>

                {drive.allowedBranches?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {drive.allowedBranches.map((b) => (
                      <span key={b} className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius)' }}>{b}</span>
                    ))}
                  </div>
                )}

                {drive.status === 'Open' && elig && (
                  <div
                    className="text-xs px-3 py-2 rounded mb-3"
                    style={{
                      background: elig.eligible ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${elig.eligible ? '#bbf7d0' : '#fecaca'}`,
                      color: elig.eligible ? 'var(--color-success)' : 'var(--color-danger)',
                      borderRadius: 'var(--radius)',
                    }}
                  >
                    {elig.eligible ? 'You are eligible to apply.' : `Not eligible: ${elig.reason}`}
                  </div>
                )}

                {drive.status === 'Open' && elig?.eligible && (
                  <button
                    onClick={() => setConfirmDrive(drive)}
                    disabled={applying === drive._id}
                    className="text-sm font-medium px-4 py-2"
                    style={{
                      background: 'var(--color-primary)',
                      color: '#fff',
                      borderRadius: 'var(--radius)',
                      border: 'none',
                      cursor: applying === drive._id ? 'not-allowed' : 'pointer',
                      opacity: applying === drive._id ? 0.7 : 1,
                    }}
                  >
                    {applying === drive._id ? 'Applying...' : 'Apply'}
                  </button>
                )}

                {drive.status !== 'Open' && (
                  <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Drive is {drive.status.toLowerCase()}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmDrive}
        title="Confirm Application"
        message={`Apply to ${confirmDrive?.companyName} for ${confirmDrive?.roleTitle}? This action cannot be undone.`}
        confirmLabel="Apply"
        onConfirm={() => handleApply(confirmDrive._id)}
        onCancel={() => setConfirmDrive(null)}
      />
    </div>
  );
}
