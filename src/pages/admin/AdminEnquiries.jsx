import React, { useEffect, useState, useCallback } from 'react';
import { Download, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { adminFetch, getAdminToken } from '../../utils/adminApi';

const STATUS_OPTIONS = ['NEW', 'IN_REVIEW', 'QUOTED', 'ARCHIVED'];

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [attribution, setAttribution] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const url = statusFilter ? `/api/admin/enquiries?status=${encodeURIComponent(statusFilter)}` : '/api/admin/enquiries';
      const json = await adminFetch(url);
      setEnquiries(json.data || []);
      setAttribution(json.attribution || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id, status) => {
    try {
      await adminFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry record permanently?')) return;
    try {
      await adminFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDownload = async (id, filename) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}/attachment`, {
        headers: { Authorization: `Bearer ${getAdminToken()}` },
      });
      if (!res.ok) throw new Error('Unable to download attachment.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'attachment';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="Export Enquiries & Attribution">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label htmlFor="filter-status" className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-slate">
            Status:
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-zeovus-border text-sm"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        {attribution && (
          <p className="text-xs font-ui text-zeovus-slate">
            Showing {enquiries.length} enquiries across {attribution.byDestinationCountry?.length || 0} destination countries
          </p>
        )}
      </div>

      {loading && <LoadingState label="Loading enquiries..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        enquiries.length === 0 ? (
          <div className="bg-white border border-zeovus-border p-8 text-sm text-zeovus-slate">
            No enquiries match the selected filter.
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((item) => (
              <div key={item.id} className="bg-white border border-zeovus-border p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-1">
                      <span className="font-ui text-base font-bold text-zeovus-ink">{item.company}</span>
                      <span className="px-2 py-0.5 text-xs font-ui font-bold bg-zeovus-blue-light text-zeovus-blue">
                        {item.destinationCountry}
                      </span>
                      <span className="px-2 py-0.5 text-xs font-ui font-semibold bg-zeovus-stone text-zeovus-brown border border-zeovus-border">
                        {item.enquiryType}
                      </span>
                    </div>
                    <p className="text-sm text-zeovus-slate">
                      {item.name} &bull;{' '}
                      <a href={`mailto:${item.workEmail}`} className="text-zeovus-blue hover:underline">
                        {item.workEmail}
                      </a>{' '}
                      &bull; {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Update status for ${item.company}`}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className="px-3 py-1.5 border border-zeovus-border text-xs font-ui font-bold bg-zeovus-stone"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete enquiry from ${item.company}`}
                      className="p-2 text-red-700 hover:bg-red-50 border border-zeovus-border"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-zeovus-ink whitespace-pre-line bg-zeovus-stone p-4 border border-zeovus-border">
                  {item.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zeovus-slate">
                  <div className="flex flex-wrap gap-4">
                    <span>
                      Landing page: <code className="bg-zeovus-stone px-1.5 py-0.5">{item.landingPage}</code>
                    </span>
                    {item.sourcePage && (
                      <span>
                        Source page: <code className="bg-zeovus-stone px-1.5 py-0.5">{item.sourcePage}</code>
                      </span>
                    )}
                  </div>
                  {item.attachmentName && (
                    <button
                      type="button"
                      onClick={() => handleDownload(item.id, item.attachmentName)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zeovus-blue text-white font-ui font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download {item.attachmentName}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </AdminLayout>
  );
}
