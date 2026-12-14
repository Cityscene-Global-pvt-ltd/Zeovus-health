import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { adminFetch } from '../../utils/adminApi';

export default function AdminPages() {
  const [pages, setPages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingMsg, setSavingMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await adminFetch('/api/admin/pages');
      const list = json.data || [];
      setPages(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    load();
  }, [load]);

  const currentPage = pages.find((p) => p.id === selectedId) || null;

  const updateLocalPage = (field, val) => {
    setPages((prev) => prev.map((p) => (p.id === selectedId ? { ...p, [field]: val } : p)));
  };

  const updateLocalSection = (secId, field, val) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === selectedId
          ? { ...p, sections: p.sections.map((s) => (s.id === secId ? { ...s, [field]: val } : s)) }
          : p
      )
    );
  };

  const savePageMeta = async (e) => {
    e.preventDefault();
    if (!currentPage) return;
    setSavingMsg('');
    try {
      await adminFetch(`/api/admin/pages/${currentPage.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          navLabel: currentPage.navLabel,
          h1: currentPage.h1,
          lead: currentPage.lead,
          metaTitle: currentPage.metaTitle,
          metaDescription: currentPage.metaDescription,
          canonicalUrl: currentPage.canonicalUrl,
        }),
      });
      setSavingMsg(`Saved "${currentPage.navLabel}" page metadata.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const saveSection = async (sec) => {
    setSavingMsg('');
    try {
      await adminFetch(`/api/admin/sections/${sec.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          eyebrow: sec.eyebrow,
          heading: sec.heading,
          subheading: sec.subheading,
          body: sec.body,
          ctaText: sec.ctaText,
          ctaUrl: sec.ctaUrl,
          secondaryCtaText: sec.secondaryCtaText,
          secondaryCtaUrl: sec.secondaryCtaUrl,
          imageUrl: sec.imageUrl,
          itemsJson: sec.itemsJson,
        }),
      });
      setSavingMsg(`Saved section "${sec.sectionKey}".`);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="Pages & Sections">
      {loading && <LoadingState label="Loading CMS pages..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && currentPage && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedId(p.id);
                  setSavingMsg('');
                }}
                className={`px-4 py-2 font-ui text-sm font-semibold border ${
                  p.id === selectedId
                    ? 'bg-zeovus-blue text-white border-zeovus-blue'
                    : 'bg-white text-zeovus-ink border-zeovus-border hover:bg-zeovus-surface'
                }`}
              >
                {p.navLabel || p.slug} ({p.path})
              </button>
            ))}
          </div>

          {savingMsg && (
            <div role="status" className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-medium">
              {savingMsg}
            </div>
          )}

          <form onSubmit={savePageMeta} className="bg-white border border-zeovus-border p-6 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink">
              Page H1 &amp; SEO Metadata ({currentPage.path})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Navigation Label</label>
                <input
                  type="text"
                  value={currentPage.navLabel || ''}
                  onChange={(e) => updateLocalPage('navLabel', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Canonical URL</label>
                <input
                  type="url"
                  value={currentPage.canonicalUrl}
                  onChange={(e) => updateLocalPage('canonicalUrl', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Primary H1</label>
              <input
                type="text"
                value={currentPage.h1}
                onChange={(e) => updateLocalPage('h1', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Lead Paragraph</label>
              <textarea
                rows={3}
                value={currentPage.lead}
                onChange={(e) => updateLocalPage('lead', e.target.value)}
                className="w-full px-3 py-2 border border-zeovus-border text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Title Tag</label>
                <input
                  type="text"
                  value={currentPage.metaTitle}
                  onChange={(e) => updateLocalPage('metaTitle', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={currentPage.metaDescription}
                  onChange={(e) => updateLocalPage('metaDescription', e.target.value)}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold"
            >
              Save Page Metadata
            </button>
          </form>

          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink">Page Sections</h2>
            {currentPage.sections.map((sec) => (
              <div key={sec.id} className="bg-white border border-zeovus-border p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-brown">
                    Section: {sec.sectionKey}
                  </span>
                  <button
                    type="button"
                    onClick={() => saveSection(sec)}
                    className="px-4 py-2 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-xs font-bold uppercase tracking-wider"
                  >
                    Save Section
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Eyebrow</label>
                    <input
                      type="text"
                      value={sec.eyebrow || ''}
                      onChange={(e) => updateLocalSection(sec.id, 'eyebrow', e.target.value)}
                      className="w-full px-3 py-2 border border-zeovus-border text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Heading</label>
                    <input
                      type="text"
                      value={sec.heading || ''}
                      onChange={(e) => updateLocalSection(sec.id, 'heading', e.target.value)}
                      className="w-full px-3 py-2 border border-zeovus-border text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Body Copy</label>
                  <textarea
                    rows={3}
                    value={sec.body || ''}
                    onChange={(e) => updateLocalSection(sec.id, 'body', e.target.value)}
                    className="w-full px-3 py-2 border border-zeovus-border text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">CTA Text</label>
                    <input
                      type="text"
                      value={sec.ctaText || ''}
                      onChange={(e) => updateLocalSection(sec.id, 'ctaText', e.target.value)}
                      className="w-full px-3 py-2 border border-zeovus-border text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">CTA URL</label>
                    <input
                      type="text"
                      value={sec.ctaUrl || ''}
                      onChange={(e) => updateLocalSection(sec.id, 'ctaUrl', e.target.value)}
                      className="w-full px-3 py-2 border border-zeovus-border text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Image Path / URL</label>
                    <input
                      type="text"
                      value={sec.imageUrl || ''}
                      onChange={(e) => updateLocalSection(sec.id, 'imageUrl', e.target.value)}
                      className="w-full px-3 py-2 border border-zeovus-border text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
