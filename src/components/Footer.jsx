import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowUp, Mail, Phone } from 'lucide-react';
import { assetUrl } from '../utils/url';

const DEFAULT_GROUP_BRANDS = [
  { name: 'Zeovus Group', url: 'https://www.zeovus.com/businesses' },
  { name: 'Zeovus Life', url: 'https://www.zeovuslife.com' },
  { name: 'Zeovus Food', url: 'https://www.zeovusfood.com' },
  { name: 'Zeovus Herbs', url: 'https://www.zeovusherbs.com' },
  { name: 'Zeovus Vet', url: 'https://www.zeovusvet.com' },
];

function parseGroupBrands(settings) {
  if (settings?.group_brands_json) {
    try {
      const parsed = JSON.parse(settings.group_brands_json);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // fall through to defaults
    }
  }
  return DEFAULT_GROUP_BRANDS;
}

export default function Footer({ navigation, settings }) {
  const navItems =
    Array.isArray(navigation) && navigation.length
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
  const email = settings?.contact_email || 'info@zeovushealth.com';
  const phone = settings?.contact_phone || '+91 9721062811';
  const logoUrl = assetUrl(settings?.logo_url || '/assets/zeovus-health-logo.png');
  const tagline =
    settings?.footer_tagline ||
    'Finished pharmaceutical formulations exported from India for distributors, healthcare institutions and public-sector tenders worldwide.';
  const groupBrands = parseGroupBrands(settings);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-zeovus-surface pt-4 sm:pt-6">
      <footer className="relative bg-white text-zeovus-navy rounded-tl-[40px] sm:rounded-tl-[64px] border-t border-zeovus-border">
        {/* Back to Top Button (AbbVie-style floating circle at top-right) */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="absolute -top-6 right-6 sm:right-12 lg:right-16 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-zeovus-blue-light hover:bg-zeovus-blue text-zeovus-navy hover:text-white border border-zeovus-border shadow-md flex items-center justify-center transition-colors z-10"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12 sm:pt-16 sm:pb-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
            {/* Column 1: Brand Logo & Direct Export Desk */}
            <div className="md:col-span-3 space-y-5">
              <Link to="/" className="inline-block" aria-label={`${companyName} Home`}>
                <img
                  src={logoUrl}
                  alt={companyName}
                  width="148"
                  height="67"
                  className="h-11 sm:h-12 w-auto object-contain"
                />
              </Link>
              <p className="text-xs text-zeovus-slate leading-relaxed max-w-[240px]">
                {tagline}
              </p>
              <div className="space-y-2 text-xs text-zeovus-navy pt-1">
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2 font-medium hover:text-zeovus-blue transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-zeovus-blue shrink-0" aria-hidden="true" />
                  <span>{email}</span>
                </a>
                <a
                  href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-2 font-medium hover:text-zeovus-blue transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-zeovus-blue shrink-0" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
              </div>
            </div>

            {/* Column 2: Large Stacked Primary Navigation Links (AbbVie style) */}
            <div className="md:col-span-3">
              <ul className="space-y-3">
                {navItems.map((item) => (
                  <li key={item.slug || item.path}>
                    <Link
                      to={item.path}
                      className="font-display text-2xl sm:text-[26px] font-medium tracking-[-0.02em] text-zeovus-navy hover:text-zeovus-blue transition-colors leading-tight inline-block"
                    >
                      {item.navLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Popular Pages */}
            <div className="md:col-span-2">
              <h2 className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-muted mb-4">
                Popular Pages
              </h2>
              <ul className="space-y-3 text-sm font-medium text-zeovus-navy">
                <li>
                  <Link to="/products/" className="hover:text-zeovus-blue transition-colors">
                    Therapeutic Areas
                  </Link>
                </li>
                <li>
                  <Link to="/capabilities/" className="hover:text-zeovus-blue transition-colors">
                    Dosage Forms
                  </Link>
                </li>
                <li>
                  <Link to="/about/#global-outlook" className="hover:text-zeovus-blue transition-colors">
                    Global Markets (20)
                  </Link>
                </li>
                <li>
                  <Link to="/news/" className="hover:text-zeovus-blue transition-colors">
                    News &amp; Updates
                  </Link>
                </li>
                <li>
                  <Link to="/contact/#enquiry-form" className="hover:text-zeovus-blue transition-colors">
                    Request a Quotation
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: External Links — All Zeovus Group Brands */}
            <div className="md:col-span-4">
              <h2 className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zeovus-muted mb-4">
                Our Brands &amp; Group
              </h2>
              <ul className="space-y-3 text-sm font-medium text-zeovus-navy">
                {groupBrands.map((brand) => (
                  <li key={brand.url}>
                    <a
                      href={brand.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-zeovus-blue transition-colors"
                    >
                      <span>{brand.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zeovus-blue shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>

              <p className="mt-8 text-[11px] leading-relaxed text-zeovus-muted max-w-sm">
                For qualified pharmaceutical distributors, institutional buyers, and regulatory review. All product names, strengths, and pack specifications are quoted subject to destination-market registration and licensing requirements.
              </p>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-zeovus-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zeovus-muted">
            <p>
              &copy; {new Date().getFullYear()} {companyName}. Part of the {parentName}. Exported from India.
            </p>
            <p>Mumbai &middot; Tampa &middot; Doha</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
