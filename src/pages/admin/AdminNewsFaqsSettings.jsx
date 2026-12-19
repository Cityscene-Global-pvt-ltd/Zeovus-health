import React, { useEffect, useState, useCallback } from 'react';
import { Trash2, Plus, Upload } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { adminFetch } from '../../utils/adminApi';

export function AdminNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    category: 'Market Access',
    excerpt: '',
    body: '',
    imageUrl: '/assets/editorial/export-logistics.jpg',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await adminFetch('/api/admin/news');
      setArticles(json.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const json = await adminFetch('/api/admin/news', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setArticles((prev) => [json.data, ...prev]);
      setForm({
        title: '',
        category: 'Market Access',
        excerpt: '',
        body: '',
        imageUrl: '/assets/editorial/export-logistics.jpg',
      });
    } catch (err) {
      alert(err.message);
    }
  };

  const togglePublish = async (article) => {
    try {
      const json = await adminFetch(`/api/admin/news/${article.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !article.isPublished }),
      });
      setArticles((prev) => prev.map((a) => (a.id === article.id ? json.data : a)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this news article?')) return;
    try {
      await adminFetch(`/api/admin/news/${id}`, { method: 'DELETE' });
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="News Updates">
      {loading && <LoadingState label="Loading news articles..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="space-y-8">
          <form onSubmit={handleCreate} className="bg-white border border-zeovus-border p-6 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink flex items-center gap-2">
              <Plus className="w-5 h-5 text-zeovus-blue" aria-hidden="true" />
              <span>Publish New Update</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Headline *</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Category</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Short Summary *</label>
              <textarea
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Article Body *</label>
              <textarea
                required
                rows={4}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Image Path</label>
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-zeovus-blue text-white font-ui text-sm font-semibold">
              Publish Article
            </button>
          </form>

          <div className="space-y-3">
            {articles.map((a) => (
              <div key={a.id} className="bg-white border border-zeovus-border p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-ui text-xs font-bold uppercase text-zeovus-brown mb-1">
                    {a.category} &bull; {a.isPublished ? 'Published' : 'Draft'}
                  </p>
                  <h3 className="font-ui text-base font-bold text-zeovus-ink">{a.title}</h3>
                  <p className="text-sm text-zeovus-slate mt-1">{a.excerpt}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(a)}
                    className="px-3 py-1.5 border border-zeovus-border text-xs font-ui font-semibold"
                  >
                    {a.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    aria-label={`Delete ${a.title}`}
                    className="p-2 text-red-700 border border-zeovus-border hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export function AdminFaqs() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ question: '', answer: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await adminFetch('/api/admin/faqs');
      setFaqs(json.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const json = await adminFetch('/api/admin/faqs', {
        method: 'POST',
        body: JSON.stringify({ ...form, sortOrder: faqs.length + 1 }),
      });
      setFaqs((prev) => [...prev, json.data]);
      setForm({ question: '', answer: '' });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return;
    try {
      await adminFetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
      setFaqs((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="Frequently Asked Questions">
      {loading && <LoadingState label="Loading FAQs..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="space-y-6">
          <form onSubmit={handleCreate} className="bg-white border border-zeovus-border p-6 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink">Add FAQ</h2>
            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Question *</label>
              <input
                required
                type="text"
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Answer *</label>
              <textarea
                required
                rows={3}
                value={form.answer}
                onChange={(e) => setForm({ ...form, answer: e.target.value })}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-zeovus-blue text-white font-ui text-sm font-semibold">
              Add FAQ
            </button>
          </form>

          <div className="space-y-3">
            {faqs.map((f) => (
              <div key={f.id} className="bg-white border border-zeovus-border p-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-ui text-base font-bold text-zeovus-ink">{f.question}</h3>
                  <p className="text-sm text-zeovus-slate mt-1">{f.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(f.id)}
                  aria-label="Delete FAQ"
                  className="p-2 text-red-700 border border-zeovus-border hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export function AdminSettings() {
  const [settingsMap, setSettingsMap] = useState({});
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sJson, mJson] = await Promise.all([
        adminFetch('/api/admin/settings'),
        adminFetch('/api/admin/media'),
      ]);
      const obj = {};
      for (const row of sJson.data || []) obj[row.key] = row.value;
      setSettingsMap(obj);
      setMedia(mJson.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings: settingsMap }),
      });
      setSavedMsg('Site settings saved to MySQL.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUploadMedia = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name);
    try {
      const json = await adminFetch('/api/admin/media', { method: 'POST', body: fd });
      setMedia((prev) => [json.data, ...prev]);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="Settings & Media Library">
      {loading && <LoadingState label="Loading settings..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="space-y-8">
          <form onSubmit={handleSaveSettings} className="bg-white border border-zeovus-border p-6 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink">
              Corporate Identity &amp; Organization Settings
            </h2>

            {savedMsg && (
              <div role="status" className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm">
                {savedMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(settingsMap).map(([key, val]) => (
                <div key={key}>
                  <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">{key}</label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => setSettingsMap({ ...settingsMap, [key]: e.target.value })}
                    className="w-full px-3 py-2 border border-zeovus-border text-sm"
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="px-5 py-2.5 bg-zeovus-blue text-white font-ui text-sm font-semibold">
              Save Settings
            </button>
          </form>

          <div className="bg-white border border-zeovus-border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink">Uploaded Media (Images &amp; Videos)</h2>
                <p className="text-xs text-zeovus-slate mt-1">
                  Upload images or MP4/WEBM videos here, then paste the path into{' '}
                  <code className="text-zeovus-blue">home_hero_video_url</code>,{' '}
                  <code className="text-zeovus-blue">home_hero_video_secondary_url</code>, or{' '}
                  <code className="text-zeovus-blue">capabilities_hero_video_url</code> above.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-zeovus-blue text-white font-ui text-xs font-bold uppercase cursor-pointer">
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload Image / Video</span>
                <input type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.mp4,.webm" onChange={handleUploadMedia} className="sr-only" />
              </label>
            </div>

            {media.length === 0 ? (
              <p className="text-sm text-zeovus-slate">No custom media uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {media.map((m) => {
                  const isVideo = /\.(mp4|webm)$/i.test(m.filePath || '') || (m.mimeType || '').startsWith('video/');
                  return (
                    <div key={m.id} className="border border-zeovus-border p-3 bg-zeovus-stone space-y-2">
                      {isVideo ? (
                        <video src={m.filePath} controls muted className="w-full aspect-video object-cover bg-zeovus-navy" />
                      ) : (
                        <img src={m.filePath} alt={m.title} className="w-full aspect-video object-cover bg-white" />
                      )}
                      <p className="text-xs font-semibold truncate">{m.title}</p>
                      <code className="block text-[11px] text-zeovus-blue break-all">{m.filePath}</code>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
