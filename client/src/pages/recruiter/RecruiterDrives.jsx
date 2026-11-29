import { useEffect, useState } from 'react';
import client from '../../api/client';
import ApprovalBanner from '../../components/recruiter/ApprovalBanner';

const branches = ['CSE', 'ECE', 'ME', 'CE', 'EEE', 'IT'];
const initialForm = { roleTitle: '', ctc: '', driveType: 'Criteria', minCgpa: '0', maxBacklogs: '0', allowedBranches: ['CSE'], deadline: '' };

export default function RecruiterDrives() {
  const [profile, setProfile] = useState(null);
  const [drives, setDrives] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = async () => {
    const [profileResponse, drivesResponse] = await Promise.all([
      client.get('/api/recruiter/profile'),
      client.get('/api/drives'),
    ]);
    setProfile(profileResponse.data.data);
    setDrives(drivesResponse.data.data || []);
  };

  useEffect(() => {
    let active = true;
    Promise.all([client.get('/api/recruiter/profile'), client.get('/api/drives')])
      .then(([profileResponse, drivesResponse]) => {
        if (!active) return;
        setProfile(profileResponse.data.data);
        setDrives(drivesResponse.data.data || []);
      })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load recruiter drives.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const toggleBranch = (branch) => setForm((current) => ({
    ...current,
    allowedBranches: current.allowedBranches.includes(branch)
      ? current.allowedBranches.filter((value) => value !== branch)
      : [...current.allowedBranches, branch],
  }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await client.post('/api/drives', {
        ...form,
        ctc: Number(form.ctc),
        minCgpa: Number(form.minCgpa),
        maxBacklogs: Number(form.maxBacklogs),
        deadline: new Date(form.deadline).toISOString(),
      });
      setForm(initialForm);
      setShowForm(false);
      setNotice('Drive created as a draft.');
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create the drive.');
    } finally {
      setSaving(false);
    }
  };

  const transition = async (drive, status) => {
    setError('');
    setNotice('');
    try {
      await client.patch(`/api/drives/${drive._id}`, { status });
      setNotice(`${drive.roleTitle} moved to ${status}.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Unable to move the drive to ${status}.`);
    }
  };

  if (loading) return <main className="max-w-5xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading recruiter drives...</main>;

  const inputClass = 'w-full px-3 py-2 text-sm bg-canvas text-ink border border-border rounded-sm';
  return (
    <main className="max-w-5xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Recruiter drives</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      <ApprovalBanner approvalStatus={profile?.approvalStatus} onCreateDrive={() => setShowForm((value) => !value)} />

      {showForm && profile?.approvalStatus === 'Approved' && (
        <section className="my-6 p-5 bg-surface border border-border rounded-sm">
          <h2 className="mb-4 font-semibold">Create a placement drive</h2>
          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-sm font-medium">Role title<input className={inputClass} value={form.roleTitle} onChange={updateField('roleTitle')} minLength={3} required /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">CTC (INR)<input className={inputClass} type="number" min="1" step="any" value={form.ctc} onChange={updateField('ctc')} required /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Drive type<select className={inputClass} value={form.driveType} onChange={updateField('driveType')}><option>Criteria</option><option>Open</option></select></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Minimum CGPA<input className={inputClass} type="number" min="0" max="10" step="0.01" value={form.minCgpa} onChange={updateField('minCgpa')} required /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Maximum backlogs<input className={inputClass} type="number" min="0" step="1" value={form.maxBacklogs} onChange={updateField('maxBacklogs')} required /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Application deadline<input className={inputClass} type="datetime-local" value={form.deadline} onChange={updateField('deadline')} min={new Date().toISOString().slice(0, 16)} required /></label>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">Allowed branches</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {branches.map((branch) => <label key={branch} className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={form.allowedBranches.includes(branch)} onChange={() => toggleBranch(branch)} />{branch}</label>)}
              </div>
            </fieldset>
            {!form.allowedBranches.length && <p className="sm:col-span-2 text-sm text-danger" role="alert">Select at least one branch.</p>}
            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" disabled={saving || !form.allowedBranches.length} className="px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">{saving ? 'Creating...' : 'Create draft'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border border-border rounded-sm">Cancel</button>
            </div>
          </form>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-4 font-semibold">Your drives</h2>
        {!drives.length ? <p className="text-sm text-muted">No drives created yet.</p> : (
          <ul className="flex flex-col gap-3">
            {drives.map((drive) => (
              <li key={drive._id} className="flex flex-wrap items-center justify-between gap-4 p-4 bg-surface border border-border rounded-sm">
                <div><h3 className="font-medium">{drive.roleTitle}</h3><p className="mt-1 text-sm text-muted">{drive.driveType} · {drive.status}</p></div>
                {drive.status === 'Draft' && <button type="button" onClick={() => transition(drive, 'Open')} className="px-3 py-2 text-sm bg-primary text-white border border-primary rounded-sm">Open drive</button>}
                {drive.status === 'Open' && <button type="button" onClick={() => transition(drive, 'Closed')} className="px-3 py-2 text-sm bg-canvas text-ink border border-border rounded-sm">Close drive</button>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
