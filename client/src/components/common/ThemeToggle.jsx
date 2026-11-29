export default function ThemeToggle({ dark, onToggle }) {
  return <button type="button" onClick={onToggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} aria-pressed={dark} className="px-3 py-2 text-sm border border-border rounded-sm">{dark ? 'Light theme' : 'Dark theme'}</button>;
}
