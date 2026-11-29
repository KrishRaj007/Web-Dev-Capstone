import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SiteSearch({ onNavigate }) {
  const inputId = useId();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const submit = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    navigate(`/search?q=${encodeURIComponent(value)}`);
    setQuery('');
    onNavigate?.();
  };
  return <form role="search" onSubmit={submit} className="flex gap-2">
    <label className="sr-only" htmlFor={inputId}>Search CareerForge</label>
    <input id={inputId} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search drives" className="min-w-0 px-3 py-2 text-sm bg-canvas border border-border rounded-sm" />
    <button type="submit" className="px-3 py-2 text-sm border border-border rounded-sm">Search</button>
  </form>;
}
