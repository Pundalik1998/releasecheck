import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { CheckIcon, TrashIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';

const emptyForm = {
  name: '',
  date: '',
  additionalInfo: '',
  completedSteps: [],
};

export function ReleaseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const [steps, setSteps] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setError('');
        const stepsResponse = await api.getSteps();
        setSteps(stepsResponse.steps);

        if (isNew) {
          setForm({
            ...emptyForm,
            completedSteps: Array(stepsResponse.steps.length).fill(false),
          });
          setLoading(false);
          return;
        }

        const release = await api.getRelease(id);
        setForm({
          name: release.name,
          date: release.date,
          additionalInfo: release.additionalInfo,
          completedSteps: release.completedSteps,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id, isNew]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleStep(index) {
    setForm((current) => {
      const completedSteps = [...current.completedSteps];
      completedSteps[index] = !completedSteps[index];
      return { ...current, completedSteps };
    });
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError('Release name is required');
      return;
    }
    if (!form.date) {
      setError('Release date is required');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload = {
        name: form.name.trim(),
        date: form.date,
        additionalInfo: form.additionalInfo,
        completedSteps: form.completedSteps,
      };

      if (isNew) {
        const created = await api.createRelease(payload);
        navigate(`/releases/${created.id}`);
      } else {
        await api.updateRelease(id, payload);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) return;

    if (!window.confirm(`Delete "${form.name}"? This cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteRelease(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  const currentStatus = form.completedSteps.length
    ? form.completedSteps.every(Boolean)
      ? 'done'
      : form.completedSteps.some(Boolean)
        ? 'ongoing'
        : 'planned'
    : 'planned';

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading release...</div>;
  }

  return (
    <div>
      <nav className="mb-6">
        <Link to="/" className="text-brand hover:text-brand-dark text-sm font-medium">
          All releases
        </Link>
        <span className="text-gray-400 mx-2">&gt;</span>
        <span className="text-gray-700 text-sm font-medium">
          {isNew ? 'New release' : form.name || 'Release'}
        </span>
      </nav>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-brand font-semibold text-lg">
              {isNew ? 'New release' : form.name}
            </h2>
            {!isNew && <StatusBadge status={currentStatus} />}
          </div>
          {!isNew && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <TrashIcon />
              Delete
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-6">
          {error && (
            <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Release
              </label>
              <input
                id="name"
                type="text"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="Version 1.0.1"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                required
              />
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1.5">
                Date
              </label>
              <input
                id="date"
                type="date"
                value={form.date}
                onChange={(event) => updateField('date', event.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Checklist</h3>
            <ul className="space-y-3">
              {steps.map((step, index) => (
                <li key={step}>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={Boolean(form.completedSteps[index])}
                      onChange={() => toggleStep(index)}
                      className="mt-0.5 w-4 h-4 rounded border-gray-300 text-brand focus:ring-brand"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">
                      {step}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label
              htmlFor="additionalInfo"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Additional remarks / tasks
            </label>
            <textarea
              id="additionalInfo"
              value={form.additionalInfo}
              onChange={(event) => updateField('additionalInfo', event.target.value)}
              placeholder="Please enter any other important notes for the release..."
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent resize-y"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <CheckIcon />
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
