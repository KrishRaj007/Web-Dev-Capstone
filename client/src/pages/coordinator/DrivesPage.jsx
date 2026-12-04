import { useEffect, useState } from 'react';
import client from '../../api/client';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { FormError, FormSuccess } from '../../components/FormFeedback';

export default function CoordinatorDrivesPage() {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [logistics, setLogistics] = useState({ venue: '', scheduleNotes: '' });
  const [savingLogistics, setSavingLogistics] = useState(false);

  useEffect(() => { fetchDrives(); }, []);

  const fetchDrives = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/drives');
      setDrives(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load drives.');
    } finally { setLoading(false); }
  };

  const openDrive = async (drive) => {
    setSelectedDrive(drive);
    setLogistics({ venue: drive.logistics?.venue || '', scheduleNotes: drive.logistics?.scheduleNotes || '' });
    setLoadingApplicants(true);
    try {
      const res = await client.get(`/api/drives/${drive._id}/applications`);
      setApplicants(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load applicants.');
    } finally { setLoadingApplicants(false); }
  };

  const saveLogistics = async (e) => {
    e.preventDefault();
    setSavingLogistics(true); setError(''); setSuccess('');
    try {
      await client.patch(`/api/drives/${selectedDrive._id}/logistics`, logistics);
      setSuccess('Logistics updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update logistics.');
    } finally { setSavingLogistics(false); }
  };

  const markAttendance = async (applicationId, attendance) => {
    setError(''); setSuccess('');
    try {
      await client.patch(`/api/drives/${selectedDrive._id}/applications/${applicationId}/attendance`, { attendance });
      setApplicants((prev) => prev.map((a) => a._id === applicationId ? { ...a, attendance } : a));
      setSuccess(`Attendance marked as ${attendance}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance.');
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8"><LoadingSkeleton rows={4} /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <FormError message={error} />
      <FormSuccess message={success} />

      {!selectedDrive ? (
        <>
          <h1 className="text-xl font-semibold mb-6" style={{ color: 'var(--color-text)' }}>Placement Drives</h1>
          {drives.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No drives available.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {drives.map((drive) => (
                <div key={drive._id} className="p-5 flex items-center justify-between" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
                  <div>
                    <h2 className="font-semibold" style={{ color: 'var(--color-text)' }}>{drive.companyName}</h2>
                    <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{drive.roleTitle} - {drive.status}</p>
                  </div>
                  <button onClick={() => openDrive(drive)} className="text-sm font-medium px-4 py-2" style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer' }}>
                    Manage
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setSelectedDrive(null)} className="text-sm" style={{ color: 'var(--color-primary)', background: 'transparent', border: 'none', cursor: 'pointer' }}>
              Back to drives
            </button>
            <span style={{ color: 'var(--color-border)' }}>/</span>
            <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>{selectedDrive.companyName}</h1>
          </div>

          {/* Logistics Editor */}
          <div className="mb-6 p-5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
            <h2 className="font-semibold text-sm mb-3" style={{ color: 'var(--color-text)' }}>Logistics</h2>
            <form onSubmit={saveLogistics} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Venue</label>
                <input
                  type="text"
                  value={logistics.venue}
                  onChange={(e) => setLogistics((l) => ({ ...l, venue: e.target.value }))}
                  className="px-3 py-2 text-sm border outline-none"
                  style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Schedule Notes</label>
                <textarea
                  value={logistics.scheduleNotes}
                  onChange={(e) => setLogistics((l) => ({ ...l, scheduleNotes: e.target.value }))}
                  rows={3}
                  className="px-3 py-2 text-sm border outline-none resize-none"
                  style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius)' }}
                />
              </div>
              <button type="submit" disabled={savingLogistics} className="self-start text-sm font-medium px-4 py-2" style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: savingLogistics ? 'not-allowed' : 'pointer' }}>
                {savingLogistics ? 'Saving...' : 'Save Logistics'}
              </button>
            </form>
          </div>

          {/* Attendance Roster */}
          <h2 className="font-semibold text-sm mb-3" style={{ color: 'var(--color-text)' }}>Candidate Attendance</h2>
          {loadingApplicants ? <LoadingSkeleton rows={3} /> : applicants.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No candidates found.</p>
          ) : (
            <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                    {['Student', 'Roll No.', 'Branch', 'Attendance'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 font-medium text-xs" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {applicants.map((app, i) => (
                    <tr key={app._id} style={{ borderBottom: i < applicants.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                      <td className="px-4 py-3 font-medium" style={{ color: 'var(--color-text)' }}>{app.studentId?.name || '-'}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{app.studentProfile?.rollNumber || '-'}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>{app.studentProfile?.branch || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {['Present', 'Absent'].map((val) => (
                            <button
                              key={val}
                              onClick={() => !app.isLocked && markAttendance(app._id, val)}
                              disabled={app.isLocked}
                              className="text-xs font-medium px-3 py-1"
                              style={{
                                background: app.attendance === val ? (val === 'Present' ? '#f0fdf4' : '#fef2f2') : 'var(--color-surface)',
                                border: `1px solid ${app.attendance === val ? (val === 'Present' ? '#bbf7d0' : '#fecaca') : 'var(--color-border)'}`,
                                color: app.attendance === val ? (val === 'Present' ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--color-text-muted)',
                                borderRadius: 'var(--radius)',
                                cursor: app.isLocked ? 'not-allowed' : 'pointer',
                                opacity: app.isLocked ? 0.6 : 1,
                              }}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
