import { useEffect, useState } from 'react';
import client from '../../api/client';
import ConfirmModal from '../../components/common/ConfirmModal';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export default function StudentDrives() {
  const [drives, setDrives] = useState([]);
  const [eligibility, setEligibility] = useState({});
  const [applied, setApplied] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmDrive, setConfirmDrive] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await client.get('/api/drives');
        const activeDrives = (response.data.data || []).filter((drive) => drive.status === 'Open');
        const checks = await Promise.all(activeDrives.map(async (drive) => {
          try {
            const result = await client.get(`/api/drives/${drive._id}/eligibility`);
            return [drive._id, result.data.data];
          } catch (requestError) {
            return [drive._id, { eligible: false, reason: requestError.response?.data?.message || 'Eligibility could not be checked.' }];
          }
        }));
        if (active) {
          setDrives(activeDrives);
          setEligibility(Object.fromEntries(checks));
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || 'Unable to load placement drives.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const apply = async (drive) => {
    setApplying(drive._id);
    setError('');
    setNotice('');
    try {
      await client.post(`/api/drives/${drive._id}/apply`);
      setApplied((current) => new Set(current).add(drive._id));
      setNotice(`Application submitted for ${drive.roleTitle} at ${drive.companyName}.`);
      setConfirmDrive(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to submit your application.');
      setConfirmDrive(null);
    } finally {
      setApplying(null);
    }
  };

  if (loading) return <main className="max-w-5xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading placement drives...</main>;

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 text-ink">
      <h1 className="text-xl font-semibold mb-6">Active placement drives</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!drives.length ? (
        <p className="text-sm text-muted">There are no open placement drives right now.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {drives.map((drive) => {
            const result = eligibility[drive._id];
            const isEligible = Boolean(result?.eligible);
            const alreadyApplied = applied.has(drive._id);
            return (
              <li key={drive._id} className="p-5 bg-surface border border-border rounded-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted">{drive.companyName}</p>
                    <h2 className="text-lg font-semibold">{drive.roleTitle}</h2>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold border rounded-sm ${isEligible ? 'bg-green-50 text-green-800 border-green-300' : 'bg-red-50 text-red-800 border-red-300'}`}>
                    {!result ? 'Checking eligibility...' : isEligible ? 'Eligible' : result.reason}
                  </span>
                </div>
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 text-sm">
                  <div><dt className="text-xs text-muted">CTC</dt><dd className="mt-1 font-medium">{money.format(drive.ctc)}</dd></div>
                  <div><dt className="text-xs text-muted">Drive type</dt><dd className="mt-1 font-medium">{drive.driveType}</dd></div>
                  <div><dt className="text-xs text-muted">Deadline</dt><dd className="mt-1 font-medium">{new Date(drive.deadline).toLocaleDateString()}</dd></div>
                  <div><dt className="text-xs text-muted">Status</dt><dd className="mt-1 font-medium">{drive.status}</dd></div>
                </dl>
                <button type="button" onClick={() => setConfirmDrive(drive)} disabled={!isEligible || alreadyApplied || applying === drive._id}
                  className="mt-5 px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50 disabled:cursor-not-allowed">
                  {alreadyApplied ? 'Applied' : applying === drive._id ? 'Applying...' : 'Apply'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmModal
        isOpen={Boolean(confirmDrive)}
        title="Confirm application"
        message={`Apply to ${confirmDrive?.companyName} for ${confirmDrive?.roleTitle}?`}
        confirmLabel={applying ? 'Applying...' : 'Apply'}
        busy={Boolean(applying)}
        onConfirm={() => confirmDrive && apply(confirmDrive)}
        onCancel={() => setConfirmDrive(null)}
      />
    </main>
  );
}
