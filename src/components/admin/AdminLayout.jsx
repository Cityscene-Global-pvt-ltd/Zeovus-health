import React from 'react';
import { Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  FileText,
  Globe2,
  Pill,
  Newspaper,
  HelpCircle,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import LoadingState from '../LoadingState';

const NAV_LINKS = [
  { to: '/admin', label: 'Dashboard & Attribution', icon: LayoutDashboard, end: true },
  { to: '/admin/enquiries', label: 'Export Enquiries', icon: Inbox },
  { to: '/admin/pages', label: 'Pages & Sections', icon: FileText },
  { to: '/admin/countries', label: 'Country Guides', icon: Globe2 },
  { to: '/admin/products', label: 'Products & Areas', icon: Pill },
  { to: '/admin/news', label: 'News Updates', icon: Newspaper },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/admin/settings', label: 'Settings & Media', icon: Settings },
];

export default function AdminLayout({ title, children }) {
  const { user, loading, logout } = useAdminAuth();
  const navigate = useNavigate();

  if (loading) {
    return <LoadingState label="Verifying administrator session..." />;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-zeovus-stone flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-zeovus-blue-deep text-slate-200 flex flex-col shrink-0 border-b lg:border-b-0 lg:border-r border-zeovus-blue-dark">
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="font-ui text-xs font-bold uppercase tracking-widest text-sky-300">Zeovus Health</p>
            <p className="font-ui text-sm font-bold text-white">Export CMS Admin</p>
          </div>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            title="Open live website"
            className="p-2 text-slate-300 hover:text-white border border-white/15"
            aria-label="Open live website in new tab"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="p-3 flex-1 overflow-x-auto lg:overflow-visible">
          <ul className="flex lg:flex-col gap-1 min-w-max lg:min-w-0">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 text-sm font-ui font-medium transition-colors ${
                        isActive
                          ? 'bg-zeovus-blue text-white'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-ui font-semibold border border-white/20 text-slate-200 hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-zeovus-border px-6 py-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-zeovus-ink">
            {title}
          </h1>
        </header>
        <div className="p-6 max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
