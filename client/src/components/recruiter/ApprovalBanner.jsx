export default function ApprovalBanner({ approvalStatus, onCreateDrive, loading = false }) {
  const approved = approvalStatus === 'Approved';
  const message = approvalStatus === 'Rejected'
    ? 'Recruiter verification was rejected. Drive creation is disabled. Contact the placement office for assistance.'
    : approvalStatus === 'Pending'
      ? 'Your recruiter account is awaiting administrator approval. Drive creation is disabled until approval is complete.'
      : 'Recruiter approval is required before you can create drives.';

  return (
    <section aria-label="Recruiter approval status" className="flex flex-col gap-3">
      {!approved && (
        <div role="alert" className="p-4 bg-amber-50 text-amber-950 border border-amber-300 rounded-sm">
          <p className="text-xs font-semibold uppercase tracking-wide">Approval status: {approvalStatus || 'Unavailable'}</p>
          <p className="mt-1 text-sm">{message}</p>
        </div>
      )}
      <button
        type="button"
        onClick={onCreateDrive}
        disabled={!approved || loading}
        aria-describedby={!approved ? 'drive-creation-restriction' : undefined}
        className="self-start px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Opening form...' : 'Create drive'}
      </button>
      {!approved && <span id="drive-creation-restriction" className="sr-only">Drive creation is unavailable until recruiter approval is granted.</span>}
    </section>
  );
}
