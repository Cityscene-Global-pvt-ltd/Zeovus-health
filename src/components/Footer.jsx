import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { assetUrl } from '../utils/url';

export default function Footer({ navigation, settings }) {
  const navItems = Array.isArray(navigation) && navigation.length
    ? navigation
    : [
        { slug: 'home', path: '/', navLabel: 'Home' },
        { slug: 'about', path: '/about/', navLabel: 'About Us' },
        { slug: 'capabilities', path: '/capabilities/', navLabel: 'Capabilities' },
        { slug: 'products', path: '/products/', navLabel: 'Products' },
        { slug: 'contact', path: '/contact/', navLabel: 'Contact Us' },
      ];

  const companyName = settings?.company_name || 'Zeovus Health';
  const parentName = settings?.parent_organization_name || 'Zeovus Group';
  const parentUrl = settings?.parent_organization_url || 'https://www.zeovus.com/businesses';
  const email = settings?.contact_email || 'info@zeovushealth.com';
  const logoUrl = assetUrl(settings?.logo_url || '/assets/zeovus-health-logo.png');
  const tagline =
    settings?.footer_tagline ||
    'Finished pharmaceutical formulations exported from India for distributors, healthcare institutions and public-sector tenders worldwide.';

  return (
    <footer className="bg-zeovus-blue-deep text-slate-200 border-t border-zeovus-blue-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="inline-block bg-white px-4 py-2.5">
              <img
                src={logoUrl}
                alt={companyName}
                width="136"
                height="62"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">{tagline}</p>
            <div className="pt-1 text-sm">
              <span className="text-slate-400">Export Desk: </span>
              <a href={`mailto:${email}`} className="text-white font-semibold hover:underline">
                {email}
              </a>
            </div>
          </div>

          {/* Primary Navigation */}
          <div className="md:col-span-3">
            <h2 className="font-ui text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
              Navigation
            </h2>
            <ul className="space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.slug || item.path}>
                  <Link to={item.path} className="text-slate-200 hover:text-white transition-colors">
                    {item.navLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Group & Markets */}
          <div className="md:col-span-4">
            <h2 className="font-ui text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
              Corporate &amp; Global Markets
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about/#global-outlook" className="text-slate-200 hover:text-white transition-colors">
                  Our Global Outlook (20 Country Guides)
                </Link>
              </li>
              <li>
                <Link to="/news/" className="text-slate-200 hover:text-white transition-colors">
                  News &amp; Export Updates
                </Link>
              </li>
              <li>
                <a
                  href={parentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors"
                >
                  <span>Visit the {parentName}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {companyName}. Part of the {parentName}. Exported from India.
          </p>
          <p>For qualified pharmaceutical distributors, institutional buyers, and regulatory review.</p>
        </div>
      </div>
    </footer>
  );
}
