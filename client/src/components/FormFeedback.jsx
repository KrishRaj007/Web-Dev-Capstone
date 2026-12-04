export function FormSuccess({ message }) {
  if (!message) return null;
  return (
    <div
      className="text-sm px-4 py-3 rounded flex items-start gap-2"
      role="alert"
      aria-live="polite"
      style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: 'var(--color-success)', borderRadius: 'var(--radius)' }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div
      className="text-sm px-4 py-3 rounded flex items-start gap-2"
      role="alert"
      aria-live="assertive"
      style={{ background: '#fef2f2', border: '1px solid #fecaca', color: 'var(--color-danger)', borderRadius: 'var(--radius)' }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span>{message}</span>
    </div>
  );
}
