import { useEffect, useState } from 'react';
import client from '../../api/client';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import ConfirmModal from '../../components/ConfirmModal';
import { FormError } from '../../components/FormFeedback';

export default function StudentOffersPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [acting, setActing] = useState(false);

  useEffect(() => { fetchOffers(); }, []);

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/student/offers');
      setOffers(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load offers.');
    } finally { setLoading(false); }
  };

  const handleAction = async () => {
    if (!confirmAction) return;
    setActing(true);
    try {
      const { offerId, type } = confirmAction;
      await client.post(`/api/student/offers/${offerId}/${type}`);
      setConfirmAction(null);
      await fetchOffers();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed. Please try again.');
    } finally { setActing(false); }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-8"><LoadingSkeleton rows={3} /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6" style={{ color: 'var(--color-text)' }}>My Offers</h1>
      <FormError message={error} />

      {offers.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No offers at this time.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {offers.map((offer) => (
            <div key={offer._id} className="p-5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-base" style={{ color: 'var(--color-text)' }}>{offer.driveId?.companyName}</h2>
                  <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{offer.driveId?.roleTitle}</p>
                </div>
                <span
                  className="text-xs font-medium px-2 py-1 rounded"
                  style={{
                    background: offer.status === 'Accepted' ? '#f0fdf4' : offer.status === 'Declined' ? '#fef2f2' : '#eff6ff',
                    color: offer.status === 'Accepted' ? 'var(--color-success)' : offer.status === 'Declined' ? 'var(--color-danger)' : 'var(--color-primary)',
                    borderRadius: 'var(--radius)',
                  }}
                >
                  {offer.status}
                </span>
              </div>
              {offer.driveId?.ctc && (
                <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>CTC: Rs. {(offer.driveId.ctc / 100000).toFixed(1)} LPA</p>
              )}
              {offer.status === 'Pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmAction({ offerId: offer._id, type: 'accept', label: 'accept', company: offer.driveId?.companyName })}
                    className="text-sm font-medium px-4 py-2"
                    style={{ background: 'var(--color-success)', color: '#fff', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer' }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => setConfirmAction({ offerId: offer._id, type: 'decline', label: 'decline', company: offer.driveId?.companyName })}
                    className="text-sm font-medium px-4 py-2"
                    style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-danger)', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmAction}
        title={`${confirmAction?.label === 'accept' ? 'Accept' : 'Decline'} offer?`}
        message={`Are you sure you want to ${confirmAction?.label} the offer from ${confirmAction?.company}? This action cannot be undone.`}
        confirmLabel={confirmAction?.label === 'accept' ? 'Accept' : 'Decline'}
        danger={confirmAction?.label === 'decline'}
        onConfirm={handleAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
