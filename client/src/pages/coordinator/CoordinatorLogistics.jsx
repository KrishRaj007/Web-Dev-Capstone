import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function CoordinatorLogistics() {
  const [drives, setDrives] = useState([]);
  const [driveId, setDriveId] = useState('');
  const [venue, setVenue] = useState('');
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    const drive = drives.find((item) => item._id === driveId);
    setVenue(drive?.logistics?.venue || '');
    setScheduleNotes(drive?.logistics?.scheduleNotes || '');
  }, [driveId, drives]);

  const save = async (event) => {
    event.preventDefault();
    if (!driveId) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await client.patch(`/api/drives/${driveId}/logistics`, { venue: venue.trim(), scheduleNotes: scheduleNotes.trim() });
      setDrives((current) => current.map((drive) => drive._id === driveId ? response.data.data : drive));
      setNotice('Drive logistics saved.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save drive logistics.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="max-w-3xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading drives...</main>;

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Drive logistics</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!drives.length ? <p className="text-sm text-muted">No drives are available to coordinate.</p> : (
        <section className="p-5 bg-surface border border-border rounded-sm">
          <label htmlFor="coordinator-drive" className="mb-5 flex flex-col gap-1 text-sm font-medium">Placement drive
            <select id="coordinator-drive" value={driveId} onChange={(event) => setDriveId(event.target.value)} className="px-3 py-2 bg-canvas border border-border rounded-sm">
              {drives.map((drive) => <option key={drive._id} value={drive._id}>{drive.companyName} · {drive.roleTitle}</option>)}
            </select>
          </label>
          <form onSubmit={save} className="flex flex-col gap-4">
            <label htmlFor="venue" className="flex flex-col gap-1 text-sm font-medium">Venue location
              <input id="venue" value={venue} onChange={(event) => setVenue(event.target.value)} maxLength={200} className="px-3 py-2 bg-canvas border border-border rounded-sm" />
            </label>
            <label htmlFor="schedule-notes" className="flex flex-col gap-1 text-sm font-medium">Schedule notes
              <textarea id="schedule-notes" value={scheduleNotes} onChange={(event) => setScheduleNotes(event.target.value)} rows={5} maxLength={2000} className="px-3 py-2 bg-canvas border border-border rounded-sm resize-y" />
            </label>
            <button type="submit" disabled={saving || !driveId} className="self-start px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">{saving ? 'Saving...' : 'Save logistics'}</button>
          </form>
        </section>
      )}
    </main>
  );
}
