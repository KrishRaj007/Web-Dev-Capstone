import { useState } from 'react';

export default function CookieBanner() {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem('cookie-consent') === '1';
  });

  if (dismissed) return null;

  const accept = () => {
    localStorage.setItem('cookie-consent', '1');
    setDismissed(true);
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between gap-4 px-5 py-3 no-print"
      style={{
        background: 'var(--color-surface)',
        borderTop: '1px solid var(--color-border)',
      }}
      role="region"
      aria-label="Cookie consent"
    >
      <p className="text-sm" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
        We use cookies to keep you signed in and improve your experience.
      </p>
      <button
        onClick={accept}
        className="text-sm font-medium px-4 py-1.5 shrink-0"
        style={{
          background: 'var(--color-primary)',
          color: '#fff',
          borderRadius: 'var(--radius)',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Accept
      </button>
    </div>
  );
}
