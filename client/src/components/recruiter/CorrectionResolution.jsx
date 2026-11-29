import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function CorrectionResolution() {
  const [requests, setRequests] = useState([]);
  const [outcomes, setOutcomes] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/recruiter/corrections/unlocked')
      .then((response) => { if (active) setRequests(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load correction requests.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (request) => {
    const outcome = outcomes[request._id];
    if (!outcome) return;
    setSubmitting(request._id);
    setError('');
    setNotice('');
    try {
      await client.patch(`/api/drives/${request.driveId._id}/applications/${request.applicationId._id}/correct-outcome`, { outcome });
      setRequests((current) => current.filter((item) => item._id !== request._id));
      setNotice(`Outcome updated to ${outcome} and the application was re-locked.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to resolve this correction.');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) return <section className="text-sm text-muted" role="status">Loading unlocked corrections...</section>;

  return (
    <section aria-labelledby="correction-resolution-title" className="flex flex-col gap-4">
      <h2 id="correction-resolution-title" className="text-lg font-semibold text-ink">Unlocked correction requests</h2>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="text-sm text-success" role="status">{notice}</p>}
      {!requests.length ? <p className="text-sm text-muted">No unlocked correction requests for your drives.</p> : requests.map((request) => (
        <article key={request._id} className="p-5 bg-surface border border-border rounded-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <h3 className="font-semibold text-ink">{request.applicationId?.studentId?.name || 'Student'} · {request.driveId?.companyName || 'Drive'}</h3>
              <p className="mt-1 text-sm text-muted">{request.driveId?.roleTitle || 'Role unavailable'} · Previous outcome: {request.applicationId?.status || 'Unknown'}</p>
            </div>
            <span className="h-fit px-2 py-1 text-xs border border-amber-300 bg-amber-50 text-amber-900 rounded-sm">Unlocked</span>
          </div>
          <div className="mt-4 p-3 bg-canvas border border-border rounded-sm">
            <p className="text-xs font-semibold text-muted">Student justification</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{request.reason}</p>
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-sm font-medium">Revised outcome
              <select value={outcomes[request._id] || ''} onChange={(event) => setOutcomes((current) => ({ ...current, [request._id]: event.target.value }))} className="px-3 py-2 bg-canvas border border-border rounded-sm">
                <option value="">Choose outcome</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>
            <button type="button" disabled={!outcomes[request._id] || submitting === request._id} onClick={() => submit(request)} className="px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">
              {submitting === request._id ? 'Submitting...' : 'Submit resolution'}
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
