import { useEffect, useState } from 'react';
import client from '../../api/client';

const outcomes = ['Shortlisted', 'Selected', 'Rejected'];

export default function DriveApplicants() {
  const [drives, setDrives] = useState([]);
  const [driveId, setDriveId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loadingDrives, setLoadingDrives] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/drives')
      .then((response) => {
        if (!active) return;
        const list = response.data.data || [];
        setDrives(list);
        if (list.length) setDriveId(list[0]._id);
      })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load drives.'); })
      .finally(() => { if (active) setLoadingDrives(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!driveId) { setApplicants([]); return undefined; }
    let active = true;
    setLoadingApplicants(true);
    setError('');
    client.get(`/api/drives/${driveId}/applications`)
      .then((response) => { if (active) setApplicants(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load applicants.'); })
      .finally(() => { if (active) setLoadingApplicants(false); });
    return () => { active = false; };
  }, [driveId]);

  const drive = drives.find((item) => item._id === driveId);

  const updateOutcome = async (application, status) => {
    setUpdating(application._id);
    setError('');
    setNotice('');
    try {
      await client.patch(`/api/drives/${driveId}/applications/${application._id}/status`, { status });
      setApplicants((current) => current.map((item) => item._id === application._id ? { ...item, status } : item));
      setNotice(`Outcome updated for ${application.student?.name || 'candidate'}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update candidate outcome.');
    } finally {
      setUpdating(null);
    }
  };

  const publish = async () => {
    setPublishing(true);
    setError('');
    try {
      await client.post(`/api/drives/${driveId}/publish-results`);
      setConfirmPublish(false);
      setDrives((current) => current.map((item) => item._id === driveId ? { ...item, status: 'Published' } : item));
      const response = await client.get(`/api/drives/${driveId}/applications`);
      setApplicants(response.data.data || []);
      setNotice('Results published. Candidate outcomes are now locked.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to publish results.');
    } finally {
      setPublishing(false);
    }
  };

  if (loadingDrives) return <main className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading drives...</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Drive applicants</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!drives.length ? <p className="text-sm text-muted">No drives found.</p> : (
        <>
          <label htmlFor="drive-select" className="mb-5 flex max-w-xl flex-col gap-1 text-sm font-medium">Select drive
            <select id="drive-select" className="px-3 py-2 bg-canvas border border-border rounded-sm" value={driveId} onChange={(event) => setDriveId(event.target.value)}>
              {drives.map((item) => <option key={item._id} value={item._id}>{item.companyName} · {item.roleTitle} ({item.status})</option>)}
            </select>
          </label>
          {loadingApplicants ? <p className="text-sm text-muted" role="status">Loading applicants...</p> : !applicants.length ? (
            <p className="text-sm text-muted">No applicants for this drive.</p>
          ) : (
            <div className="overflow-x-auto border border-border rounded-sm">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead className="bg-surface text-left text-xs text-muted"><tr>{['Candidate', 'Roll number', 'Branch', 'CGPA', 'Outcome'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
                <tbody>
                  {applicants.map((application) => (
                    <tr key={application._id} className="border-t border-border">
                      <td className="px-4 py-3">
                        <span className="font-medium">{application.student?.name || 'Candidate'}</span>
                        {drive?.driveType === 'Open' && application.alreadyPlaced && <span className="ml-2 inline-block px-2 py-1 text-[11px] text-amber-950 bg-amber-100 border border-amber-300 rounded-sm">Already placed</span>}
                      </td>
                      <td className="px-4 py-3">{application.student?.rollNumber || 'Not provided'}</td>
                      <td className="px-4 py-3">{application.student?.branch || 'Not provided'}</td>
                      <td className="px-4 py-3">{application.student?.cgpa ?? 'Not provided'}</td>
                      <td className="px-4 py-3">
                        {application.isLocked ? application.status : (
                          <select aria-label={`Outcome for ${application.student?.name || 'candidate'}`} value={outcomes.includes(application.status) ? application.status : ''} disabled={updating === application._id}
                            onChange={(event) => { if (event.target.value) updateOutcome(application, event.target.value); }} className="px-2 py-1 bg-canvas border border-border rounded-sm">
                            <option value="">Set outcome</option>
                            {outcomes.map((outcome) => <option key={outcome} value={outcome}>{outcome}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {drive && ['Open', 'Closed'].includes(drive.status) && (
            <button type="button" onClick={() => setConfirmPublish(true)} className="mt-5 px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm">Publish results</button>
          )}
        </>
      )}
      {confirmPublish && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50">
          <section role="dialog" aria-modal="true" aria-labelledby="publish-title" className="w-full max-w-md p-6 bg-canvas text-ink border border-border rounded-sm shadow-lg">
            <h2 id="publish-title" className="text-lg font-semibold">Publish results?</h2>
            <p className="mt-3 text-sm text-muted">Publishing finalizes candidate outcomes, locks applications, and creates offers for selected candidates. This action cannot be undone.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" disabled={publishing} onClick={() => setConfirmPublish(false)} className="px-4 py-2 text-sm border border-border rounded-sm">Cancel</button>
              <button type="button" disabled={publishing} onClick={publish} className="px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">{publishing ? 'Publishing...' : 'Confirm publish'}</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
