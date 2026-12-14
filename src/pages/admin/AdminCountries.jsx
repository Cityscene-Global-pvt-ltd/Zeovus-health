import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { adminFetch } from '../../utils/adminApi';

export default function AdminCountries() {
  const [countries, setCountries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await adminFetch('/api/admin/countries');
      const list = json.data || [];
      setCountries(list);
      if (list.length > 0 && !selectedId) setSelectedId(list[0].id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    load();
  }, [load]);

  const current = countries.find((c) => c.id === selectedId) || null;

  const updateField = (field, value) => {
    setCountries((prev) => prev.map((c) => (c.id === selectedId ? { ...c, [field]: value } : c)));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!current) return;
    setStatusMsg('');
    try {
      await adminFetch(`/api/admin/countries/${current.id}`, {
        method: 'PATCH',
        body: JSON.stringify(current),
      });
      setStatusMsg(`Saved country guide for ${current.name}.`);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="Country Guides (Our Global Outlook)">
      {loading && <LoadingState label="Loading country guides..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && current && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-zeovus-border max-h-[75vh] overflow-y-auto divide-y divide-zeovus-border">
            {countries.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedId(c.id);
                  setStatusMsg('');
                }}
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 ${
                  c.id === selectedId ? 'bg-zeovus-blue text-white' : 'hover:bg-zeovus-stone'
                }`}
              >
                <span className="flex items-center gap-3">
                  <img src={c.flagImage} alt="" width="24" height="16" className="w-6 h-4 object-cover" />
                  <span className="font-ui text-sm font-semibold">{c.name}</span>
                </span>
                <span className={`text-xs ${c.id === selectedId ? 'text-sky-200' : 'text-zeovus-muted'}`}>
                  {c.region}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="lg:col-span-8 bg-white border border-zeovus-border p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold uppercase text-zeovus-ink">
                {current.name} (/pharmaceutical-supply/{current.slug}/)
              </h2>
              <button
                type="submit"
                className="px-5 py-2.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold"
              >
                Save Guide
              </button>
            </div>

            {statusMsg && (
              <div role="status" className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-medium">
                {statusMsg}
              </div>
            )}

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">H1 Heading</label>
              <input
                type="text"
                value={current.h1}
                onChange={(e) => updateField('h1', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Intro Paragraph</label>
              <textarea
                rows={3}
                value={current.intro}
                onChange={(e) => updateField('intro', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Supply Heading</label>
                <input
                  type="text"
                  value={current.supplyHeading}
                  onChange={(e) => updateField('supplyHeading', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Regulatory Heading</label>
                <input
                  type="text"
                  value={current.regulatoryHeading}
                  onChange={(e) => updateField('regulatoryHeading', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Supply Body</label>
              <textarea
                rows={3}
                value={current.supplyBody}
                onChange={(e) => updateField('supplyBody', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Regulatory Body</label>
              <textarea
                rows={3}
                value={current.regulatoryBody}
                onChange={(e) => updateField('regulatoryBody', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Title Tag</label>
                <input
                  type="text"
                  value={current.metaTitle}
                  onChange={(e) => updateField('metaTitle', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Canonical URL</label>
                <input
                  type="url"
                  value={current.canonicalUrl}
                  onChange={(e) => updateField('canonicalUrl', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Meta Description</label>
              <textarea
                rows={2}
                value={current.metaDescription}
                onChange={(e) => updateField('metaDescription', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">
                Market References JSON ([&#123;&quot;label&quot;,&quot;url&quot;&#125;])
              </label>
              <textarea
                rows={3}
                value={current.referencesJson}
                onChange={(e) => updateField('referencesJson', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border font-mono text-xs"
              />
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
