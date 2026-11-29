import { useEffect, useState } from 'react';
import client from '../../api/client';
import CorrectionModal from '../../components/student/CorrectionModal';

const statuses = ['Applied', 'Shortlisted', 'Selected', 'Rejected'];

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/student/applications')
      .then((response) => { if (active) setApplications(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load your applications.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <main className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading application history...</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Application history</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!applications.length ? (
        <p className="text-sm text-muted">You have not applied to any drives yet.</p>
      ) : (
        <div className="overflow-x-auto border border-border rounded-sm">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead className="bg-surface text-left text-xs text-muted">
              <tr>{['Company', 'Role', 'Status', 'Attendance', 'Lock state', 'Actions'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{application.driveId?.companyName || 'Drive unavailable'}</td>
                  <td className="px-4 py-3">{application.driveId?.roleTitle || 'Role unavailable'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-1 text-xs border rounded-sm ${statuses.includes(application.status) ? 'bg-surface text-ink border-border' : 'bg-red-50 text-red-800 border-red-300'}`}>{application.status}</span>
                  </td>
                  <td className="px-4 py-3">{['Present', 'Absent', 'Unmarked'].includes(application.attendance) ? application.attendance : 'Unmarked'}</td>
                  <td className="px-4 py-3">{application.isLocked ? 'Locked' : 'Unlocked'}</td>
                  <td className="px-4 py-3">
                    {application.isLocked && (
                      <button type="button" onClick={() => setSelected(application)} className="text-xs font-medium text-primary underline underline-offset-2">
                        Request Correction
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <CorrectionModal
        isOpen={Boolean(selected)}
        applicationId={selected?._id}
        applicationLabel={selected ? `${selected.driveId?.companyName || 'Placement drive'}: ${selected.driveId?.roleTitle || 'Application'}` : ''}
        onClose={() => setSelected(null)}
        onSubmitted={() => setNotice('Correction request submitted for review.')}
      />
    </main>
  );
}
