import { useState } from 'react';

export default function PasswordInput({ id, label, value, onChange, autoComplete = 'current-password', error }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full px-3 py-2 pr-12 text-sm bg-canvas text-ink border border-border rounded-sm"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs text-muted bg-canvas"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <p id={`${id}-error`} className="text-sm text-danger" role="alert">{error}</p>}
    </div>
  );
}
