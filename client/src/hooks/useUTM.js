import { useEffect } from 'react';

export function useUTMTracking() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const values = Object.fromEntries(['source', 'medium', 'campaign', 'term', 'content'].map((key) => [key, params.get(`utm_${key}`)]));
    if (!Object.values(values).some(Boolean)) return;
    try { window.sessionStorage.setItem('careerforge-utm', JSON.stringify(values)); } catch { /* Storage may be disabled. */ }
  }, []);
}
