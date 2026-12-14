import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { adminFetch } from '../../utils/adminApi';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    genericName: '',
    strength: '',
    dosageForm: 'Tablets',
    packSize: '',
    releaseType: '',
    therapeuticAreaId: '',
    registrationNotes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodJson, areaJson] = await Promise.all([
        adminFetch('/api/admin/products'),
        adminFetch('/api/admin/therapeutic-areas'),
      ]);
      setProducts(prodJson.data || []);
      const areaList = areaJson.data || [];
      setAreas(areaList);
      if (areaList.length > 0 && !form.therapeuticAreaId) {
        setForm((prev) => ({ ...prev, therapeuticAreaId: String(areaList[0].id) }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [form.therapeuticAreaId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const json = await adminFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setProducts((prev) => [...prev, json.data]);
      setForm((prev) => ({
        ...prev,
        genericName: '',
        strength: '',
        packSize: '',
        releaseType: '',
        registrationNotes: '',
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this finished formulation?')) return;
    try {
      await adminFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AdminLayout title="Products & Therapeutic Areas">
      {loading && <LoadingState label="Loading product catalogue..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="space-y-8">
          <form onSubmit={handleCreate} className="bg-white border border-zeovus-border p-6 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-zeovus-ink flex items-center gap-2">
              <Plus className="w-5 h-5 text-zeovus-blue" aria-hidden="true" />
              <span>Add Finished Formulation</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Generic Name *</label>
                <input
                  required
                  type="text"
                  value={form.genericName}
                  onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Strength *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. 500 mg"
                  value={form.strength}
                  onChange={(e) => setForm({ ...form, strength: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Dosage Form *</label>
                <input
                  required
                  type="text"
                  value={form.dosageForm}
                  onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Commercial Pack *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. 10 x 10 Blister Carton"
                  value={form.packSize}
                  onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Therapeutic Area *</label>
                <select
                  required
                  value={form.therapeuticAreaId}
                  onChange={(e) => setForm({ ...form, therapeuticAreaId: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm bg-white"
                >
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-ui text-xs font-bold uppercase text-zeovus-slate mb-1">Release / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Prolonged-release"
                  value={form.releaseType}
                  onChange={(e) => setForm({ ...form, releaseType: e.target.value })}
                  className="w-full px-3 py-2 border border-zeovus-border text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-zeovus-blue hover:bg-zeovus-blue-dark text-white font-ui text-sm font-semibold"
            >
              Add Formulation
            </button>
          </form>

          <div className="bg-white border border-zeovus-border overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-zeovus-surface border-b border-zeovus-border font-ui text-xs uppercase text-zeovus-muted">
                <tr>
                  <th className="px-4 py-3">Generic Name</th>
                  <th className="px-4 py-3">Strength</th>
                  <th className="px-4 py-3">Dosage Form</th>
                  <th className="px-4 py-3">Pack Size</th>
                  <th className="px-4 py-3">Therapeutic Area</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zeovus-border">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-zeovus-ink">{p.genericName}</td>
                    <td className="px-4 py-3">{p.strength}</td>
                    <td className="px-4 py-3 text-zeovus-slate">{p.dosageForm}</td>
                    <td className="px-4 py-3 text-zeovus-slate">{p.packSize}</td>
                    <td className="px-4 py-3 text-zeovus-slate">{p.therapeuticArea?.name}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        aria-label={`Delete ${p.genericName}`}
                        className="p-1.5 text-red-700 hover:bg-red-50 border border-zeovus-border"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
