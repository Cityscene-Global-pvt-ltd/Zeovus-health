import React, { useState } from 'react';
import { Phone, MapPin, User } from 'lucide-react';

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
    // India pin position on the SVG map (0-1000 x 0-500 viewBox)
    pinX: 695,
    pinY: 222,
    backdrop: 'from-[#071D49] via-[#13325C] to-[#473024]',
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
    pinX: 245,
    pinY: 190,
    backdrop: 'from-[#071D49] via-[#00356B] to-[#004C97]',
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
    pinX: 608,
    pinY: 205,
    backdrop: 'from-[#071D49] via-[#2B3E5A] to-[#5F4131]',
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
      className="py-16 sm:py-20 bg-[#FBF9F6] border-b border-zeovus-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Office Pill Selector */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <h2
            id="global-offices-heading"
            className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-zeovus-brown-dark"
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
                      ? 'bg-zeovus-brown text-white border-zeovus-brown shadow-sm'
                      : 'bg-white text-zeovus-navy border-zeovus-border hover:border-zeovus-brown hover:text-zeovus-brown'
                  }`}
                >
                  {office.country}
                </button>
              );
            })}
          </div>
        </div>

        {/* Map + Office Detail Card (matching zeovus.com/contact) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Interactive World Map */}
          <div className="lg:col-span-8 relative">
            <svg
              viewBox="0 0 1000 480"
              role="img"
              aria-label="World map highlighting Zeovus global offices in USA, Qatar, and India"
              className="w-full h-auto select-none"
            >
              {/* Stylized Continent Silhouettes in Brand Brown (#5F4131) */}
              <g fill="#5F4131" fillOpacity="0.92" stroke="#FBF9F6" strokeWidth="1.2">
                {/* North & Central America */}
                <path d="M88,88 L152,62 L238,58 L302,82 L318,118 L280,154 L268,188 L235,208 L208,236 L192,262 L176,258 L162,232 L134,194 L108,162 L74,132 Z" />
                {/* Greenland */}
                <path d="M332,38 L398,32 L416,66 L364,88 L334,70 Z" />
                {/* South America */}
                <path d="M236,268 L282,272 L322,306 L312,358 L284,412 L254,446 L238,440 L236,392 L222,344 L224,296 Z" />
                {/* Europe */}
                <path d="M446,138 L472,108 L518,90 L578,94 L592,126 L562,150 L516,158 L468,162 L444,154 Z" />
                {/* Africa */}
                <path d="M446,178 L508,172 L560,188 L592,236 L582,296 L546,356 L516,390 L492,386 L478,324 L452,272 L434,224 Z" />
                {/* Middle East / Arabian Peninsula */}
                <path d="M562,178 L612,176 L632,204 L616,236 L582,228 L562,204 Z" />
                {/* Asia / CIS / India / SE Asia */}
                <path d="M578,86 L678,68 L792,76 L878,108 L896,152 L858,188 L814,202 L790,234 L758,242 L732,216 L706,248 L688,248 L674,212 L636,204 L594,168 L576,126 Z" />
                {/* Japan / East Asian Islands */}
                <path d="M870,152 L886,144 L890,174 L874,186 Z" />
                {/* Indonesia / Archipelago */}
                <path d="M768,266 L816,272 L846,282 L812,294 L772,282 Z" />
                {/* Australia */}
                <path d="M776,322 L844,312 L886,342 L878,392 L826,406 L782,384 L768,354 Z" />
              </g>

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
                      <circle r="18" fill="#8CC63F" fillOpacity="0.28">
                        <animate attributeName="r" values="14;22;14" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      r={isSelected ? 12 : 9}
                      fill={isSelected ? '#8CC63F' : '#A6C752'}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M-4,-1 L0,3.5 L5,-3"
                      fill="none"
                      stroke="#071D49"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text
                      y={24}
                      textAnchor="middle"
                      fontFamily="Poppins, Inter, sans-serif"
                      fontSize="12"
                      fontWeight={isSelected ? '700' : '600'}
                      fill="#071D49"
                    >
                      {office.country}
                    </text>
                  </g>
                );
              })}
            </svg>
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
