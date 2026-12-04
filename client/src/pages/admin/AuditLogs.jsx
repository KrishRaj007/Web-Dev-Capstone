import { useEffect, useState } from 'react';
import client from '../../api/client';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    client.get('/api/admin/audit-logs')
      .then((response) => { if (active) setLogs(response.data.data || []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load audit logs.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <main className="max-w-7xl mx-auto px-4 py-8 text-sm text-muted" role="status">Loading audit trail...</main>;

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Audit log</h1>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {!logs.length ? <p className="text-sm text-muted">No audit records are available.</p> : (
        <div className="overflow-x-auto border border-border rounded-sm">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead className="bg-surface text-left text-xs text-muted"><tr>{['Timestamp', 'Actor role', 'Entity type', 'Entity ID', 'Action', 'Metadata'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} className="border-t border-border align-top">
                  <td className="whitespace-nowrap px-4 py-3">{log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Time unavailable'}</td>
                  <td className="px-4 py-3 capitalize">{log.actorRole}</td>
                  <td className="px-4 py-3">{log.entityType}</td>
                  <td className="px-4 py-3 font-mono text-xs">{String(log.entityId)}</td>
                  <td className="px-4 py-3 font-medium">{log.action}</td>
                  <td className="px-4 py-3">
                    <details>
                      <summary className="cursor-pointer text-primary underline underline-offset-2">View metadata</summary>
                      <pre className="mt-2 max-w-xl overflow-auto whitespace-pre-wrap break-words bg-surface p-3 text-xs text-ink border border-border rounded-sm">{JSON.stringify(log.metadata ?? {}, null, 2)}</pre>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
