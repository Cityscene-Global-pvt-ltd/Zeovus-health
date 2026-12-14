import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { adminFetch } from '../../utils/adminApi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await adminFetch('/api/admin/dashboard');
      setData(json.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AdminLayout title="Dashboard & Enquiry Attribution">
      {loading && <LoadingState label="Loading dashboard metrics..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && data && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { label: 'Main Pages', val: data.counts.pages },
              { label: 'Country Guides', val: data.counts.countries },
              { label: 'Active Products', val: data.counts.products },
              { label: 'Published News', val: data.counts.news },
              { label: 'Total Enquiries', val: data.counts.enquiriesTotal },
              { label: 'New Enquiries', val: data.counts.newEnquiries },
            ].map((card) => (
              <div key={card.label} className="bg-white border border-zeovus-border p-4">
                <p className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-muted mb-1">
                  {card.label}
                </p>
                <p className="font-display text-3xl font-bold text-zeovus-blue">{card.val}</p>
              </div>
            ))}
          </div>

          {/* Client-requested Attribution Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-zeovus-border p-6">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight text-zeovus-ink mb-4">
                Qualified Enquiries by Landing Page
              </h2>
              {data.attribution.topLandingPages.length === 0 ? (
                <p className="text-sm text-zeovus-slate">No enquiry submissions recorded yet.</p>
              ) : (
                <ul className="divide-y divide-zeovus-border text-sm">
                  {data.attribution.topLandingPages.map((row) => (
                    <li key={row.landingPage} className="py-2.5 flex items-center justify-between gap-4">
                      <code className="text-xs bg-zeovus-stone px-2 py-0.5 text-zeovus-ink">{row.landingPage}</code>
                      <span className="font-ui font-bold text-zeovus-blue">{row.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white border border-zeovus-border p-6">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight text-zeovus-ink mb-4">
                Enquiries by Buyer Destination Country
              </h2>
              {data.attribution.topDestinations.length === 0 ? (
                <p className="text-sm text-zeovus-slate">No buyer destinations recorded yet.</p>
              ) : (
                <ul className="divide-y divide-zeovus-border text-sm">
                  {data.attribution.topDestinations.map((row) => (
                    <li key={row.destinationCountry} className="py-2.5 flex items-center justify-between gap-4">
                      <span className="font-medium text-zeovus-ink">{row.destinationCountry}</span>
                      <span className="font-ui font-bold text-zeovus-brown">{row.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="bg-white border border-zeovus-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight text-zeovus-ink">
                Recent Enquiries
              </h2>
              <Link to="/admin/enquiries" className="font-ui text-xs font-bold uppercase tracking-wider text-zeovus-blue hover:underline">
                Manage all
              </Link>
            </div>
            {data.recentEnquiries.length === 0 ? (
              <p className="text-sm text-zeovus-slate">No enquiries submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="border-b border-zeovus-border text-xs font-ui uppercase text-zeovus-muted">
                    <tr>
                      <th className="py-2.5 pr-4">Company</th>
                      <th className="py-2.5 pr-4">Destination</th>
                      <th className="py-2.5 pr-4">Type</th>
                      <th className="py-2.5 pr-4">Landing Page</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zeovus-border">
                    {data.recentEnquiries.map((e) => (
                      <tr key={e.id}>
                        <td className="py-2.5 pr-4 font-semibold text-zeovus-ink">{e.company}</td>
                        <td className="py-2.5 pr-4">{e.destinationCountry}</td>
                        <td className="py-2.5 pr-4">{e.enquiryType}</td>
                        <td className="py-2.5 pr-4"><code className="text-xs">{e.landingPage}</code></td>
                        <td className="py-2.5 font-ui text-xs font-bold">{e.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
