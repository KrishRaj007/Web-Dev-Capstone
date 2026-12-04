import { useEffect } from 'react';

export function useUTMTracking() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const utm = {
      source: params.get('utm_source'),
      medium: params.get('utm_medium'),
      campaign: params.get('utm_campaign'),
      term: params.get('utm_term'),
      content: params.get('utm_content'),
    };
    const hasUTM = Object.values(utm).some(Boolean);
    if (hasUTM) {
      sessionStorage.setItem('utm', JSON.stringify(utm));
    }
  }, []);
}
