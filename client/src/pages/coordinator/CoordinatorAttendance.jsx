import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function CoordinatorAttendance() {
  const [drives, setDrives] = useState([]);
  const [driveId, setDriveId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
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
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!driveId) { setApplicants([]); return undefined; }
    let active = true;
    setLoading(true);
    setError('');
    client.get(`/api/drives/${driveId}/applications`)
      .then((response) => { if (active) setApplicants(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load the attendance roster.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [driveId]);

  const mark = async (application, attendance) => {
    setSaving(application._id);
    setError('');
    setNotice('');
    try {
      const response = await client.patch(`/api/drives/${driveId}/applications/${application._id}/attendance`, { attendance });
      setApplicants((current) => current.map((item) => item._id === application._id ? { ...item, attendance: response.data.data.attendance } : item));
      setNotice(`${application.student?.name || 'Student'} marked ${attendance.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update attendance.');
    } finally {
      setSaving(null);
    }
  };

  if (loading && !drives.length) return <main className="max-w-5xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading drives...</main>;

  const selectedDrive = drives.find((drive) => drive._id === driveId);
  return (
    <main className="max-w-5xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Candidate attendance</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!drives.length ? <p className="text-sm text-muted">No drives are available.</p> : (
        <>
          <label htmlFor="attendance-drive" className="mb-5 flex max-w-xl flex-col gap-1 text-sm font-medium">Placement drive
            <select id="attendance-drive" value={driveId} onChange={(event) => setDriveId(event.target.value)} className="px-3 py-2 bg-canvas border border-border rounded-sm">
              {drives.map((drive) => <option key={drive._id} value={drive._id}>{drive.companyName} · {drive.roleTitle}</option>)}
            </select>
          </label>
          {loading ? <p className="text-sm text-muted" role="status">Loading candidates...</p> : !applicants.length ? (
            <p className="text-sm text-muted">No candidates have applied to this drive.</p>
          ) : (
            <div className="overflow-x-auto border border-border rounded-sm">
              <table className="w-full min-w-[700px] border-collapse text-sm">
                <thead className="bg-surface text-left text-xs text-muted"><tr>{['Student', 'Roll number', 'Branch', 'Attendance', 'Mark attendance'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
                <tbody>
                  {applicants.map((application) => {
                    const disabled = application.isLocked || selectedDrive?.status === 'Published' || saving === application._id;
                    return (
                      <tr key={application._id} className="border-t border-border">
                        <td className="px-4 py-3 font-medium">{application.student?.name || 'Student'}</td>
                        <td className="px-4 py-3">{application.student?.rollNumber || 'Not provided'}</td>
                        <td className="px-4 py-3">{application.student?.branch || 'Not provided'}</td>
                        <td className="px-4 py-3">{application.attendance || 'Unmarked'}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            {['Present', 'Absent'].map((value) => (
                              <button key={value} type="button" onClick={() => mark(application, value)} disabled={disabled} aria-pressed={application.attendance === value}
                                className={`px-3 py-1.5 text-xs font-medium border rounded-sm disabled:opacity-50 ${application.attendance === value ? 'bg-primary text-white border-primary' : 'bg-canvas text-ink border-border'}`}>
                                {value}
                              </button>
                            ))}
                          </div>
                          {application.isLocked && <p className="mt-1 text-xs text-muted">Application is locked.</p>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
