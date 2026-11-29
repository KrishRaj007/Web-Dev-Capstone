import { useState } from 'react';

function hasConsent() {
  try { return window.localStorage.getItem('careerforge-cookie-consent') === 'accepted'; } catch { return false; }
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(() => !hasConsent());
  if (!visible) return null;
  const accept = () => {
    try { window.localStorage.setItem('careerforge-cookie-consent', 'accepted'); } catch { /* Storage may be disabled. */ }
    setVisible(false);
  };
  return <aside className="cookie-banner no-print" aria-label="Cookie notice">
    <p>CareerForge stores your session and theme preferences in this browser.</p>
    <button type="button" onClick={accept} className="px-3 py-2 text-sm bg-primary text-white border border-primary rounded-sm">Got it</button>
  </aside>;
}
