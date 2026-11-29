import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function CorrectionQueue() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/admin/corrections')
      .then((response) => { if (active) setRequests((response.data.data || []).filter((item) => item.status === 'Pending')); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load correction requests.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const review = async (request, decision) => {
    setActing(request._id);
    setError('');
    setNotice('');
    try {
      await client.patch(`/api/admin/corrections/${request._id}/review`, { decision });
      setRequests((current) => current.filter((item) => item._id !== request._id));
      setNotice(`Correction request ${decision === 'Unlocked' ? 'unlocked' : 'rejected'}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to review the correction request.');
    } finally {
      setActing(null);
    }
  };

  if (loading) return <main className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading correction requests...</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Result correction requests</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!requests.length ? <p className="text-sm text-muted">There are no pending correction requests.</p> : (
        <div className="overflow-x-auto border border-border rounded-sm">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead className="bg-surface text-left text-xs text-muted"><tr>{['Applicant', 'Drive', 'Reason', 'Requested by', 'Actions'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request._id} className="border-t border-border align-top">
                  <td className="px-4 py-3 font-medium">{request.applicationId?.studentId?.name || 'Applicant unavailable'}</td>
                  <td className="px-4 py-3"><span className="block font-medium">{request.driveId?.companyName || 'Drive unavailable'}</span><span className="text-xs text-muted">{request.driveId?.roleTitle || ''}</span></td>
                  <td className="max-w-md whitespace-pre-wrap px-4 py-3">{request.reason}</td>
                  <td className="px-4 py-3"><span className="block">{request.requestedBy?.name || 'User'}</span><span className="text-xs text-muted capitalize">{request.requesterRole}</span></td>
                  <td className="px-4 py-3"><div className="flex flex-col gap-2">
                    <button type="button" disabled={acting === request._id} onClick={() => review(request, 'Unlocked')} className="px-3 py-1.5 text-xs font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">{acting === request._id ? 'Saving...' : 'Unlock'}</button>
                    <button type="button" disabled={acting === request._id} onClick={() => review(request, 'Rejected')} className="px-3 py-1.5 text-xs font-medium bg-canvas text-danger border border-border rounded-sm disabled:opacity-50">Reject</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
