import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function RecruiterQueue() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/admin/recruiters', { params: { approvalStatus: 'Pending' } })
      .then((response) => { if (active) setRecruiters(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load recruiter applications.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const review = async (recruiter, decision) => {
    setActing(recruiter._id);
    setError('');
    setNotice('');
    try {
      await client.patch(`/api/admin/recruiters/${recruiter._id}/review`, { decision });
      setRecruiters((current) => current.filter((item) => item._id !== recruiter._id));
      setNotice(`${recruiter.companyName} ${decision.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to review this recruiter.');
    } finally {
      setActing(null);
    }
  };

  if (loading) return <main className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading recruiter queue...</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Recruiter onboarding review</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!recruiters.length ? <p className="text-sm text-muted">There are no pending recruiter applications.</p> : (
        <div className="overflow-x-auto border border-border rounded-sm">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead className="bg-surface text-left text-xs text-muted"><tr>{['Recruiter', 'Company', 'Designation', 'Submitted', 'Actions'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
            <tbody>
              {recruiters.map((recruiter) => (
                <tr key={recruiter._id} className="border-t border-border">
                  <td className="px-4 py-3"><span className="block font-medium">{recruiter.userId?.name || 'Recruiter'}</span><span className="text-xs text-muted">{recruiter.userId?.email || 'Email unavailable'}</span></td>
                  <td className="px-4 py-3">{recruiter.companyName}</td>
                  <td className="px-4 py-3">{recruiter.designation}</td>
                  <td className="px-4 py-3">{recruiter.createdAt ? new Date(recruiter.createdAt).toLocaleDateString() : 'Date unavailable'}</td>
                  <td className="px-4 py-3"><div className="flex gap-2">
                    <button type="button" onClick={() => review(recruiter, 'Approved')} disabled={acting === recruiter._id} className="px-3 py-1.5 text-xs font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">{acting === recruiter._id ? 'Saving...' : 'Approve'}</button>
                    <button type="button" onClick={() => review(recruiter, 'Rejected')} disabled={acting === recruiter._id} className="px-3 py-1.5 text-xs font-medium bg-canvas text-danger border border-border rounded-sm disabled:opacity-50">Reject</button>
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
