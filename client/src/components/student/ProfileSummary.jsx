import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function ProfileSummary() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/student/profile')
      .then((response) => { if (active) setProfile(response.data.data); })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load your academic profile.');
      });
    return () => { active = false; };
  }, []);

  if (error) return <p className="p-4 text-sm text-danger bg-surface border border-border rounded-sm" role="alert">{error}</p>;
  if (!profile) return <p className="p-4 text-sm text-muted bg-surface border border-border rounded-sm" role="status">Loading academic profile...</p>;

  const fields = [
    ['Roll number', profile.rollNumber],
    ['Branch', profile.branch],
    ['CGPA', Number(profile.cgpa).toFixed(2)],
    ['Backlogs', profile.backlogs],
    ['Placement status', profile.placementStatus],
  ];

  return (
    <section aria-labelledby="profile-summary-title" className="flex flex-col gap-4">
      {profile.isDebarred && (
        <div role="alert" className="p-4 bg-red-50 text-red-900 border border-red-300 rounded-sm">
          <h2 className="font-semibold">Placement access suspended</h2>
          <p className="mt-1 text-sm">{profile.debarReason || 'Contact the placement office for more information.'}</p>
        </div>
      )}
      <div className="p-5 bg-surface border border-border rounded-sm">
        <h2 id="profile-summary-title" className="mb-4 text-base font-semibold text-ink">Academic profile</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium text-muted">{label}</dt>
              <dd className="mt-1 text-sm font-medium text-ink">{value ?? 'Not provided'}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
