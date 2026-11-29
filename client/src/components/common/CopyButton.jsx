import { useState } from 'react';

export default function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(text ?? ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch { setCopied(false); }
  };
  return <button type="button" onClick={copy} disabled={!text} className="px-2 py-1 text-xs border border-border rounded-sm" aria-label={copied ? 'Copied to clipboard' : `${label} to clipboard`}>{copied ? 'Copied' : label}</button>;
}
