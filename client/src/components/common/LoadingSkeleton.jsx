export default function LoadingSkeleton({ rows = 3, className = '' }) {
  return <div className={`skeleton-list ${className}`} aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }, (_, index) => <div key={index} className="skeleton" />)}
  </div>;
}
