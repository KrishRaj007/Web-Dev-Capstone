export default function FloatingContact() {
  return (
    <a
      href="mailto:support@careerforge.edu"
      aria-label="Contact support"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 shadow-md no-print"
      style={{
        background: 'var(--color-primary)',
        color: '#fff',
        borderRadius: 'var(--radius)',
        textDecoration: 'none',
        fontSize: '0.875rem',
        fontWeight: '500',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
      Contact
    </a>
  );
}
