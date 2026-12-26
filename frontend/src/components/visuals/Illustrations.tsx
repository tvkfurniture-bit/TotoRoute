import React from 'react';
import { CheckCircle2, MapPin, Navigation, ShieldCheck, Train } from 'lucide-react';
import { BookingStatus } from '../../types';

export const BrandLogoMark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${dim} shrink-0`}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#174D3A" />
      <path d="M14 40h36" stroke="#23845A" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
      <circle cx="21" cy="44" r="5.5" fill="#F2A541" />
      <circle cx="43" cy="44" r="5.5" fill="#F2A541" />
      <path d="M16 39V25c0-4 3-7 7-7h17l7 10v11H16z" fill="#E5F2E9" />
      <rect x="22" y="21" width="13" height="8" rx="2" fill="#174D3A" />
      <circle cx="48" cy="18" r="4" fill="#F2A541" />
    </svg>
  );
};

/**
 * Custom Destination Vector Artwork for Popular Destinations & Explore Purbasthali.
 * Renders crisply at zero network cost on slow rural connections.
 */
export const DestinationArtwork: React.FC<{
  theme: 'bird' | 'temple' | 'station' | 'river';
  className?: string;
}> = ({ theme, className = 'h-36 w-full' }) => {
  if (theme === 'bird') {
    return (
      <svg viewBox="0 0 320 160" className={className} role="img" aria-label="Chupi Bird Sanctuary illustration">
        <defs>
          <linearGradient id="skyBird" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E5F2E9" />
            <stop offset="100%" stopColor="#F8F7F2" />
          </linearGradient>
        </defs>
        <rect width="320" height="160" fill="url(#skyBird)" />
        <circle cx="255" cy="42" r="22" fill="#F2A541" opacity="0.85" />
        <path d="M0 105 Q80 92 160 105 T320 105 L320 160 L0 160 Z" fill="#174D3A" opacity="0.18" />
        <path d="M0 118 Q90 108 180 118 T320 118 L320 160 L0 160 Z" fill="#23845A" opacity="0.28" />
        <path d="M40 128 Q90 122 140 128" stroke="#174D3A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* Migratory birds silhouette */}
        <path d="M78 52 Q86 42 94 50 Q102 42 110 52" stroke="#174D3A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M126 38 Q132 30 138 36 Q144 30 150 38" stroke="#174D3A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M168 62 Q175 54 182 60 Q189 54 196 62" stroke="#174D3A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {/* Watchtower / Reed reeds */}
        <path d="M36 142 L44 96 L56 96 L64 142" stroke="#174D3A" strokeWidth="2.5" fill="none" />
        <rect x="40" y="88" width="20" height="8" rx="2" fill="#174D3A" />
        {/* Boat */}
        <path d="M195 130 Q225 142 255 130 Z" fill="#174D3A" />
        <line x1="210" y1="130" x2="225" y2="112" stroke="#F2A541" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'station') {
    return (
      <svg viewBox="0 0 320 160" className={className} role="img" aria-label="Purbasthali Railway Station illustration">
        <rect width="320" height="160" fill="#F8F7F2" />
        <rect x="0" y="118" width="320" height="42" fill="#E5F2E9" />
        {/* Station Canopy */}
        <polygon points="35,62 285,62 270,42 50,42" fill="#174D3A" />
        <line x1="70" y1="62" x2="70" y2="118" stroke="#174D3A" strokeWidth="4" />
        <line x1="250" y1="62" x2="250" y2="118" stroke="#174D3A" strokeWidth="4" />
        {/* Iconic Yellow Station Board */}
        <rect x="108" y="70" width="104" height="24" rx="4" fill="#F2A541" stroke="#174D3A" strokeWidth="2" />
        <rect x="122" y="78" width="76" height="4" rx="2" fill="#174D3A" />
        <rect x="136" y="85" width="48" height="3" rx="1.5" fill="#174D3A" opacity="0.7" />
        {/* Waiting Electric Toto */}
        <rect x="115" y="102" width="44" height="24" rx="6" fill="#174D3A" />
        <rect x="121" y="107" width="14" height="9" rx="2" fill="#E5F2E9" />
        <circle cx="125" cy="128" r="5" fill="#F2A541" />
        <circle cx="150" cy="128" r="5" fill="#F2A541" />
        {/* Rail track */}
        <line x1="0" y1="142" x2="320" y2="142" stroke="#263238" strokeWidth="2" opacity="0.3" />
      </svg>
    );
  }

  if (theme === 'temple') {
    return (
      <svg viewBox="0 0 320 160" className={className} role="img" aria-label="Ambika Kalna 108 Shiva Temples illustration">
        <rect width="320" height="160" fill="#FEF5E7" />
        <rect x="0" y="122" width="320" height="38" fill="#E5F2E9" />
        {[65, 115, 165, 215].map((x, idx) => (
          <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 52 : 58})`}>
            <polygon points="0,70 18,16 36,70" fill={idx % 2 === 0 ? '#174D3A' : '#C97B18'} opacity="0.9" />
            <circle cx="18" cy="12" r="3" fill="#F2A541" />
            <rect x="12" y="48" width="12" height="22" rx="6" fill="#F8F7F2" />
          </g>
        ))}
      </svg>
    );
  }

  // river / market
  return (
    <svg viewBox="0 0 320 160" className={className} role="img" aria-label="Kasthashali Riverfront and Local Market illustration">
      <rect width="320" height="160" fill="#E5F2E9" />
      <circle cx="72" cy="44" r="18" fill="#F2A541" opacity="0.9" />
      <path d="M0 95 Q85 84 165 95 T320 95 L320 160 L0 160 Z" fill="#174D3A" opacity="0.22" />
      <path d="M0 116 Q100 108 200 118 T320 116 L320 160 L0 160 Z" fill="#23845A" opacity="0.35" />
      {/* Village Palm / Trees */}
      <line x1="255" y1="100" x2="262" y2="54" stroke="#174D3A" strokeWidth="3.5" />
      <path d="M262 54 Q242 46 234 58 M262 54 Q282 46 290 58 M262 54 Q260 36 276 38" stroke="#174D3A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Boats at ghat */}
      <path d="M72 124 Q102 136 132 124 Z" fill="#174D3A" />
      <path d="M148 130 Q174 140 200 130 Z" fill="#263238" opacity="0.8" />
    </svg>
  );
};

/**
 * Hero Mobility Showcase Illustration: Stylized Purbasthali route + Electric Toto + Honest Fare Card.
 */
export const HeroMobilityShowcase: React.FC<{ lang: 'en' | 'bn' }> = ({ lang }) => (
  <div className="relative rounded-3xl bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 p-5 sm:p-6 text-white shadow-soft overflow-hidden border border-forest-600/50">
    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-warm/15 blur-2xl pointer-events-none" />
    <div className="flex items-center justify-between mb-4">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-mint">
        <ShieldCheck className="h-3.5 w-3.5 text-amber-warm" />
        {lang === 'bn' ? 'যাচাইকৃত স্থানীয় টোটো নেটওয়ার্ক' : 'Verified Rural Toto Network'}
      </span>
      <span className="text-xs font-medium text-mint/80">Purbasthali • Chupi</span>
    </div>

    {/* Custom SVG Route & Electric Toto */}
    <svg viewBox="0 0 380 145" className="w-full h-36 rounded-2xl bg-ivory/95 p-2 mb-4" aria-hidden="true">
      <path d="M35 106 C110 106, 125 46, 200 46 S280 96, 342 74" stroke="#C5E1CF" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M35 106 C110 106, 125 46, 200 46 S280 96, 342 74" stroke="#174D3A" strokeWidth="3" strokeDasharray="6 6" fill="none" strokeLinecap="round" />

      {/* Station Node */}
      <circle cx="35" cy="106" r="10" fill="#174D3A" />
      <circle cx="35" cy="106" r="4" fill="#F2A541" />
      <text x="20" y="130" fontSize="10" fontWeight="700" fill="#263238">Station</text>

      {/* Electric Toto on route */}
      <g transform="translate(172, 20)">
        <rect x="0" y="0" width="54" height="32" rx="9" fill="#174D3A" />
        <path d="M6 10h18v11H6z" fill="#E5F2E9" />
        <path d="M28 10h15l5 11H28z" fill="#E5F2E9" />
        <circle cx="13" cy="33" r="6" fill="#F2A541" />
        <circle cx="41" cy="33" r="6" fill="#F2A541" />
      </g>

      {/* Chupi Bird Sanctuary Node */}
      <circle cx="342" cy="74" r="10" fill="#23845A" />
      <circle cx="342" cy="74" r="4" fill="#FFFFFF" />
      <text x="292" y="102" fontSize="10" fontWeight="700" fill="#263238">Chupi Char</text>
    </svg>

    {/* Honest Illustrative Dispatch Card */}
    <div className="rounded-2xl bg-white text-charcoal p-4 shadow-sm">
      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
        <span className="font-semibold text-forest-700 flex items-center gap-1">
          <Train className="h-3.5 w-3.5" />
          {lang === 'bn' ? 'উদাহরণ রুট প্রিভিউ' : 'Sample Route Preview'}
        </span>
        <span className="rounded bg-mint px-2 py-0.5 text-[11px] font-semibold text-forest-800">
          {lang === 'bn' ? 'স্বচ্ছ ভাড়া' : 'Transparent Fare'}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-charcoal">Purbasthali Stn → Chupi Char</p>
          <p className="text-xs text-slate-500">
            {lang === 'bn' ? 'প্রায় ৪.৫ কিমি • ৪ জন পর্যন্ত' : '~4.5 km • Up to 4 passengers'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-extrabold text-forest-700 rr-tabular">₹60</p>
          <p className="text-[11px] text-slate-500">{lang === 'bn' ? 'আনুমানিক' : 'Indicative'}</p>
        </div>
      </div>
    </div>
  </div>
);

/**
 * Screen 4 Honest Landmark Route Visualizer (never fabricates live GPS telemetry).
 */
export const HonestLandmarkRouteCard: React.FC<{
  pickup: string;
  drop: string;
  status: BookingStatus;
  lang: 'en' | 'bn';
}> = ({ pickup, drop, status, lang }) => {
  const steps: Array<{ key: BookingStatus; labelEn: string; labelBn: string }> = [
    { key: 'CONFIRMED', labelEn: 'Driver Accepted', labelBn: 'চালক গ্রহণ করেছেন' },
    { key: 'EN_ROUTE', labelEn: 'Driver on the Way', labelBn: 'চালক আসছেন' },
    { key: 'DRIVER_ARRIVED', labelEn: 'Driver Arrived', labelBn: 'চালক পৌঁছেছেন' },
    { key: 'IN_PROGRESS', labelEn: 'Journey Started', labelBn: 'যাত্রা শুরু হয়েছে' },
    { key: 'COMPLETED', labelEn: 'Journey Completed', labelBn: 'যাত্রা সম্পন্ন' }
  ];

  const activeIdx = steps.findIndex((s) => s.key === status);

  return (
    <div className="rounded-2xl bg-forest-50 border border-forest-200 p-4 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-forest-700 shrink-0" />
            <span className="font-semibold text-charcoal">{pickup}</span>
          </div>
          <div className="ml-2 h-4 border-l-2 border-dashed border-forest-300" />
          <div className="flex items-center gap-2 text-sm">
            <Navigation className="h-4 w-4 text-amber-dark shrink-0" />
            <span className="font-semibold text-charcoal">{drop}</span>
          </div>
        </div>
        <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 border border-slate-200">
          {lang === 'bn' ? 'ল্যান্ডমার্ক ট্র্যাকিং' : 'Milestone Status'}
        </span>
      </div>

      <div className="space-y-2 pt-2 border-t border-forest-200/80">
        {steps.map((step, idx) => {
          const done = activeIdx >= idx;
          const current = activeIdx === idx;
          return (
            <div key={step.key} className="flex items-center gap-2.5 text-xs sm:text-sm">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  done ? 'text-brandSuccess' : 'text-slate-300'
                }`}
              />
              <span
                className={
                  current
                    ? 'font-bold text-forest-800'
                    : done
                    ? 'font-medium text-charcoal'
                    : 'text-slate-400'
                }
              >
                {lang === 'bn' ? step.labelBn : step.labelEn}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
