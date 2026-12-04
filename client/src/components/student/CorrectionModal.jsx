import { useEffect, useRef, useState } from 'react';
import client from '../../api/client';

export default function CorrectionModal({ isOpen, applicationId, applicationLabel, onClose, onSubmitted }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    textareaRef.current?.focus();
    const onKeyDown = (event) => { if (event.key === 'Escape' && !submitting) onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const submit = async (event) => {
    event.preventDefault();
    const cleanedReason = reason.trim();
    if (cleanedReason.length < 10) {
      setError('Please provide at least 10 characters describing the correction.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await client.post('/api/corrections', { applicationId, reason: cleanedReason });
      setReason('');
      onSubmitted?.();
      onClose();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to submit the correction request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const characterCount = reason.trim().length;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="correction-title" aria-describedby="correction-description" className="w-full max-w-lg p-6 bg-canvas text-ink border border-border rounded-sm shadow-lg">
        <h2 id="correction-title" className="text-lg font-semibold">Request a result correction</h2>
        {applicationLabel && <p id="correction-description" className="mt-1 text-sm text-muted">{applicationLabel}</p>}
        <form onSubmit={submit} className="mt-5 flex flex-col gap-3">
          <label htmlFor="correction-reason" className="text-sm font-medium">Reason for your request</label>
          <textarea
            ref={textareaRef}
            id="correction-reason"
            value={reason}
            onChange={(event) => { setReason(event.target.value); setError(''); }}
            rows={5}
            maxLength={1000}
            required
            aria-describedby={error ? 'correction-count correction-error' : 'correction-count'}
            className="w-full p-3 text-sm bg-canvas text-ink border border-border rounded-sm resize-y"
            placeholder="Describe the result that needs review and why."
          />
          <div className="flex justify-between text-xs text-muted">
            <span id="correction-count">{characterCount}/1000 characters; at least 10 required</span>
            {characterCount < 10 && <span>Minimum not met</span>}
          </div>
          {error && <p id="correction-error" className="text-sm text-danger" role="alert">{error}</p>}
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} disabled={submitting} className="px-4 py-2 text-sm bg-surface text-ink border border-border rounded-sm disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={submitting || characterCount < 10} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">
              {submitting && <span aria-hidden="true" className="inline-block size-4 rounded-full border-2 border-white border-r-transparent animate-spin" />}
              {submitting ? 'Submitting...' : 'Submit request'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
