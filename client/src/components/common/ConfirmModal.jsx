import { useEffect, useRef } from 'react';

export default function ConfirmModal({ isOpen, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel, danger = false, busy = false }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return undefined;
    cancelRef.current?.focus();
    const closeOnEscape = (event) => { if (event.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onCancel, busy]);
  if (!isOpen) return null;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title" className="confirm-modal">
      <h2 id="confirm-modal-title">{title}</h2><p>{message}</p>
      <div className="confirm-modal-actions">
        <button ref={cancelRef} type="button" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
        <button type="button" onClick={onConfirm} disabled={busy} className={danger ? 'danger-button' : 'primary-button'}>{busy ? 'Please wait...' : confirmLabel}</button>
      </div>
    </section>
  </div>;
}
