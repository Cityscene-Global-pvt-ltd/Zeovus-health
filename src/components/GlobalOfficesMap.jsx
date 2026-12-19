import React, { useState } from 'react';
import { Phone, MapPin, User } from 'lucide-react';
import { assetUrl } from '../utils/url';

const OFFICES = [
  {
    id: 'india',
    country: 'India',
    title: 'India Office',
    contactPerson: 'Kushagra Didwania',
    phone: '+91 9721062811',
    addressLines: [
      'Unit No. 419, 4th Floor, Master Mind V',
      'Royal Palms Estate, Aarey Milk Colony',
      'Goregaon (East), Mumbai - 400065, India',
    ],
    // Exact Natural Earth Equirectangular projection for Mumbai (72.88E, 19.08N)
    pinX: 693.9,
    pinY: 213.3,
    backdrop: 'from-[#071D49] via-[#00356B] to-[#004C97]',
    landmarkLabel: 'Mumbai Headquarters',
  },
  {
    id: 'usa',
    country: 'USA',
    title: 'USA Office',
    contactPerson: 'Vishal Mehta',
    phone: '+1 856-313-7067',
    addressLines: [
      '11634 Ecclesia Drive',
      'Tampa, Florida 33626',
      'USA',
    ],
    // Exact Natural Earth Equirectangular projection for Tampa (82.46W, 27.95N)
    pinX: 250.1,
    pinY: 184.2,
    backdrop: 'from-[#071D49] via-[#00356B] to-[#0066CC]',
    landmarkLabel: 'North America Desk',
  },
  {
    id: 'qatar',
    country: 'Qatar',
    title: 'Qatar Office',
    contactPerson: 'Karishma Desai',
    phone: '+974 3374 3896',
    addressLines: [
      'West Bay',
      'Doha',
      'Qatar',
    ],
    // Exact Natural Earth Equirectangular projection for Doha (51.53E, 25.29N)
    pinX: 632.9,
    pinY: 192.9,
    backdrop: 'from-[#071D49] via-[#0B3B75] to-[#0057A8]',
    landmarkLabel: 'Middle East Desk',
  },
];

export default function GlobalOfficesMap() {
  const [selectedId, setSelectedId] = useState('india');
  const activeOffice = OFFICES.find((o) => o.id === selectedId) || OFFICES[0];

  return (
    <section
      id="global-offices"
      aria-labelledby="global-offices-heading"
      className="py-16 sm:py-20 bg-zeovus-surface border-b border-zeovus-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Office Pill Selector */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <h2
            id="global-offices-heading"
            className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-zeovus-navy"
          >
            Global Offices
          </h2>
          <p className="text-sm sm:text-base text-zeovus-slate">
            Reach out to our offices worldwide for partnerships and business enquiries.
          </p>

          <div
            role="tablist"
            aria-label="Zeovus global office locations"
            className="pt-3 inline-flex items-center gap-2.5 flex-wrap justify-center"
          >
            {OFFICES.map((office) => {
              const isSelected = office.id === activeOffice.id;
              return (
                <button
                  key={office.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(office.id)}
                  className={`px-5 py-2 rounded-full text-xs sm:text-sm font-ui font-semibold border transition-colors ${
                    isSelected
                      ? 'bg-zeovus-blue text-white border-zeovus-blue shadow-sm'
                      : 'bg-white text-zeovus-navy border-zeovus-border hover:border-zeovus-blue hover:text-zeovus-blue'
                  }`}
                >
                  {office.country}
                </button>
              );
            })}
          </div>
        </div>

        {/* Map + Office Detail Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Interactive Natural Earth World Map in Zeovus Blue Shades */}
          <div className="lg:col-span-8 relative">
            <div className="relative w-full aspect-[1000/460] select-none">
              <img
                src={assetUrl('/assets/world-map-blue.svg')}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-contain pointer-events-none"
              />
              <svg
                viewBox="0 0 1000 460"
                role="img"
                aria-label="World map highlighting Zeovus global offices in USA, Qatar, and India"
                className="absolute inset-0 w-full h-full"
              >
                {/* Clickable Office Pins */}
                {OFFICES.map((office) => {
                  const isSelected = office.id === activeOffice.id;
                  return (
                    <g
                      key={office.id}
                      transform={`translate(${office.pinX}, ${office.pinY})`}
                      onClick={() => setSelectedId(office.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(office.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`View ${office.title}`}
                      className="cursor-pointer focus:outline-none"
                    >
                      {isSelected && (
                        <circle r="20" fill="#3898EC" fillOpacity="0.34">
                          <animate attributeName="r" values="14;24;14" dur="2s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle
                        r={isSelected ? 12 : 9}
                        fill={isSelected ? '#3898EC' : '#60B0F4'}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M-3.5,-0.5 L-0.5,3 L4.5,-2.8"
                        fill="none"
                        stroke="#071D49"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <text
                        y={25}
                        textAnchor="middle"
                        fontFamily="Poppins, Inter, sans-serif"
                        fontSize="12"
                        fontWeight={isSelected ? '700' : '600'}
                        fill="#071D49"
                        stroke="#F4F7FB"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                      >
                        {office.country}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right: Atmospheric Dark Landmark Office Card */}
          <div className="lg:col-span-4">
            <div
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${activeOffice.backdrop} text-white p-7 sm:p-8 min-h-[340px] flex flex-col justify-between shadow-[0_18px_42px_rgba(7,29,73,0.18)]`}
            >
              {/* Subtle geometric skyline backdrop silhouette */}
              <svg
                viewBox="0 0 320 220"
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 w-full h-44 opacity-20 pointer-events-none"
              >
                <g fill="#FFFFFF">
                  <rect x="24" y="110" width="26" height="110" />
                  <rect x="60" y="75" width="32" height="145" />
                  <rect x="102" y="95" width="22" height="125" />
                  <rect x="136" y="45" width="38" height="175" />
                  <polygon points="155,15 174,45 136,45" />
                  <rect x="186" y="88" width="28" height="132" />
                  <rect x="224" y="64" width="36" height="156" />
                  <rect x="270" y="102" width="26" height="118" />
                </g>
              </svg>

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200">
                  {activeOffice.landmarkLabel}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-ui text-[11px] font-semibold">
                  {activeOffice.country}
                </span>
              </div>

              <div className="relative z-10 space-y-4 pt-8">
                <h3 className="text-2xl font-bold tracking-tight border-b border-white/25 pb-3">
                  {activeOffice.title}
                </h3>

                <div className="space-y-2.5 text-sm text-slate-100">
                  <p className="flex items-start gap-2.5">
                    <User className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong className="text-white">Contact Person:</strong> {activeOffice.contactPerson}
                    </span>
                  </p>

                  <p className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong className="text-white">Phone:</strong>{' '}
                      <a
                        href={`tel:${activeOffice.phone.replace(/[^+\d]/g, '')}`}
                        className="hover:underline text-white"
                      >
                        {activeOffice.phone}
                      </a>
                    </span>
                  </p>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <strong className="text-white block">Address:</strong>
                      <address className="not-italic text-slate-200 leading-relaxed">
                        {activeOffice.addressLines.map((line, i) => (
                          <span key={i} className="block">
                            {line}
                          </span>
                        ))}
                      </address>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
