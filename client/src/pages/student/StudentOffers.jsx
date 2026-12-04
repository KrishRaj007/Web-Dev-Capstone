import { useEffect, useState } from 'react';
import client from '../../api/client';

const formatCtc = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

export default function StudentOffers() {
  const [offers, setOffers] = useState([]);
  const [action, setAction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/student/offers')
      .then((response) => { if (active) setOffers(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load your offers.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const confirmAction = async () => {
    if (!action) return;
    setSubmitting(true);
    setError('');
    try {
      await client.post(`/api/student/offers/${action.offer._id}/${action.type}`);
      setOffers((current) => current.map((offer) => offer._id === action.offer._id
        ? { ...offer, status: action.type === 'accept' ? 'Accepted' : 'Declined' }
        : offer));
      setNotice(action.type === 'accept'
        ? 'Offer accepted. Your placement status is now Placed.'
        : 'Offer declined.');
      setAction(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update this offer.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="max-w-4xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading offers...</main>;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Placement offers</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!offers.length ? <p className="text-sm text-muted">You do not have any offers yet.</p> : (
        <ul className="flex flex-col gap-4">
          {offers.map((offer) => (
            <li key={offer._id} className="p-5 bg-surface border border-border rounded-sm">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{offer.driveId?.companyName || 'Company unavailable'}</h2>
                  <p className="mt-1 text-sm text-muted">{offer.driveId?.roleTitle || 'Role unavailable'}</p>
                </div>
                <span className="h-fit px-2 py-1 text-xs font-medium border border-border bg-canvas rounded-sm">{offer.status}</span>
              </div>
              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div><dt className="text-xs text-muted">CTC</dt><dd className="mt-1 font-medium">{formatCtc(offer.driveId?.ctc)}</dd></div>
                <div><dt className="text-xs text-muted">Issued</dt><dd className="mt-1 font-medium">{offer.createdAt ? new Date(offer.createdAt).toLocaleDateString() : 'Date unavailable'}</dd></div>
              </dl>
              {offer.status === 'Pending' && (
                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => setAction({ offer, type: 'accept' })} className="px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm">Accept offer</button>
                  <button type="button" onClick={() => setAction({ offer, type: 'decline' })} className="px-4 py-2 text-sm bg-canvas text-ink border border-border rounded-sm">Decline</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {action && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50">
          <section role="dialog" aria-modal="true" aria-labelledby="offer-confirm-title" className="w-full max-w-md p-6 bg-canvas text-ink border border-border rounded-sm shadow-lg">
            <h2 id="offer-confirm-title" className="text-lg font-semibold">{action.type === 'accept' ? 'Accept this offer?' : 'Decline this offer?'}</h2>
            {action.type === 'accept' ? (
              <p className="mt-3 text-sm text-muted">Accepting this offer marks you as Placed and activates the single-offer lock. You will no longer be eligible for Criteria drives while the offer is accepted.</p>
            ) : (
              <p className="mt-3 text-sm text-muted">This records your decision to decline the offer from {action.offer.driveId?.companyName || 'this company'}.</p>
            )}
            {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setAction(null)} disabled={submitting} className="px-4 py-2 text-sm bg-surface text-ink border border-border rounded-sm">Cancel</button>
              <button type="button" onClick={confirmAction} disabled={submitting} className="px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">
                {submitting ? 'Saving...' : action.type === 'accept' ? 'Confirm acceptance' : 'Confirm decline'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
