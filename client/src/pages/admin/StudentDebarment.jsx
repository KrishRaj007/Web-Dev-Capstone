import { useState } from 'react';
import client from '../../api/client';

export default function StudentDebarment() {
  const [rollNumber, setRollNumber] = useState('');
  const [students, setStudents] = useState([]);
  const [reasons, setReasons] = useState({});
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const search = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const response = await client.get('/api/admin/students', { params: { rollNumber: rollNumber.trim() } });
      setStudents(response.data.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to search students.');
    } finally {
      setLoading(false);
    }
  };

  const toggle = async (student) => {
    const reason = (reasons[student._id] || '').trim();
    if (reason.length < 10) {
      setError('Enter a written reason of at least 10 characters before changing status.');
      return;
    }
    setUpdating(student._id);
    setError('');
    setNotice('');
    try {
      const response = await client.patch(`/api/admin/students/${student._id}/debarment`, {
        isDebarred: !student.isDebarred,
        reason,
      });
      setStudents((current) => current.map((item) => item._id === student._id ? response.data.data : item));
      setReasons((current) => ({ ...current, [student._id]: '' }));
      setNotice(`${student.rollNumber} is now ${response.data.data.isDebarred ? 'debarred' : 'eligible for placement activities'}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update the student status.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 text-ink">
      <h1 className="mb-6 text-xl font-semibold">Student debarment governance</h1>
      <form onSubmit={search} className="mb-5 flex flex-wrap items-end gap-3">
        <label htmlFor="roll-search" className="flex min-w-64 flex-col gap-1 text-sm font-medium">Search by roll number
          <input id="roll-search" value={rollNumber} onChange={(event) => setRollNumber(event.target.value)} className="px-3 py-2 bg-canvas border border-border rounded-sm" placeholder="Enter roll number" />
        </label>
        <button type="submit" disabled={loading || !rollNumber.trim()} className="px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">{loading ? 'Searching...' : 'Search'}</button>
      </form>
      {error && <p className="mb-4 text-sm text-danger" role="alert">{error}</p>}
      {notice && <p className="mb-4 text-sm text-success" role="status">{notice}</p>}
      {!loading && rollNumber.trim() && !students.length && <p className="text-sm text-muted">No students found for that roll number.</p>}
      {students.length > 0 && (
        <ul className="flex flex-col gap-4">
          {students.map((student) => (
            <li key={student._id} className="p-5 bg-surface border border-border rounded-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <div><h2 className="font-semibold">{student.userId?.name || 'Student'} · {student.rollNumber}</h2><p className="mt-1 text-sm text-muted">{student.userId?.email || ''} · {student.branch}</p></div>
                <span className={`h-fit px-2 py-1 text-xs font-medium border rounded-sm ${student.isDebarred ? 'bg-red-50 text-red-900 border-red-300' : 'bg-green-50 text-green-900 border-green-300'}`}>{student.isDebarred ? 'Debarred' : 'Not debarred'}</span>
              </div>
              {student.debarReason && <p className="mt-3 text-sm text-muted">Current reason: {student.debarReason}</p>}
              <div className="mt-4 flex flex-col gap-2">
                <label htmlFor={`reason-${student._id}`} className="text-sm font-medium">Written reason for this status change</label>
                <textarea id={`reason-${student._id}`} value={reasons[student._id] || ''} onChange={(event) => setReasons((current) => ({ ...current, [student._id]: event.target.value }))} rows={3} minLength={10} maxLength={1000} required className="px-3 py-2 bg-canvas border border-border rounded-sm resize-y" />
                <button type="button" onClick={() => toggle(student)} disabled={updating === student._id || (reasons[student._id] || '').trim().length < 10} className="self-start px-4 py-2 text-sm font-medium bg-primary text-white border border-primary rounded-sm disabled:opacity-50">
                  {updating === student._id ? 'Saving...' : student.isDebarred ? 'Remove debarment' : 'Debar student'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
