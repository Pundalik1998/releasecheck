import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDisplayDate } from '../api';
import { EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';

export function ReleaseList() {
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadReleases();
  }, []);

  async function loadReleases() {
    try {
      setLoading(true);
      setError('');
      const data = await api.getReleases();
      setReleases(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteRelease(id);
      setReleases((current) => current.filter((release) => release.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-4 border-b border-gray-100">
        <h2 className="text-brand font-semibold text-lg">All releases</h2>
        <Link
          to="/releases/new"
          className="inline-flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <PlusIcon />
          New release
        </Link>
      </div>

      {error && (
        <div className="mx-4 sm:mx-6 mt-4 rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="px-6 py-12 text-center text-gray-500">Loading releases...</div>
      ) : releases.length === 0 ? (
        <div className="px-6 py-12 text-center text-gray-500">
          No releases yet. Create your first release to get started.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                <th className="px-4 sm:px-6 py-3 font-medium">Release</th>
                <th className="px-4 sm:px-6 py-3 font-medium">Date</th>
                <th className="px-4 sm:px-6 py-3 font-medium">Status</th>
                <th className="px-4 sm:px-6 py-3 font-medium text-right" colSpan={2}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {releases.map((release) => (
                <tr key={release.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 sm:px-6 py-4 font-medium text-gray-900">
                    {release.name}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-gray-600">
                    {formatDisplayDate(release.date)}
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <StatusBadge status={release.status} />
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <Link
                      to={`/releases/${release.id}`}
                      className="inline-flex items-center gap-1.5 text-brand hover:text-brand-dark text-sm font-medium"
                    >
                      <EyeIcon />
                      View
                    </Link>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(release.id, release.name)}
                      className="inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      <TrashIcon />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
