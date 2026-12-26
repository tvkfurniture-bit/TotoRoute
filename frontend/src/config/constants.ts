import { ServiceType } from '../types';

export const APP_META = {
  name: 'RickshawRoute™',
  taglineEn: 'Every Village. Every Ride. Connected.',
  taglineBn: 'প্রতিটি গ্রাম। প্রতিটি রাইড। সংযুক্ত।',
  regionEn: 'Purbasthali • Chupi • Kasthashali • Kalna',
  regionBn: 'পূর্বস্থলী • চুপি • কাষ্ঠশালী • কালনা',
  copyrightYear: new Date().getFullYear()
};

const STORAGE_GAS_URL_KEY = 'rr_gas_api_url';

/**
 * Resolves the public Google Apps Script Web App (/exec) endpoint.
 * Note: This is a public API URL; no secret credentials are ever stored in frontend code.
 */
export function getGasApiUrl(): string {
  const envUrl = (import.meta.env.VITE_GAS_API_URL as string | undefined) || '';
  if (envUrl.trim()) return envUrl.trim();
  try {
    return (localStorage.getItem(STORAGE_GAS_URL_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setRuntimeGasApiUrl(url: string): void {
  try {
    const clean = url.trim();
    if (clean) {
      localStorage.setItem(STORAGE_GAS_URL_KEY, clean);
    } else {
      localStorage.removeItem(STORAGE_GAS_URL_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

export interface CoreServiceMeta {
  id: ServiceType;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  badgeEn: string;
  badgeBn: string;
}

export const CORE_SERVICES: CoreServiceMeta[] = [
  {
    id: 'POINT_TO_POINT',
    titleEn: 'Local Point-to-Point Toto',
    titleBn: 'লোকাল পয়েন্ট-টু-পয়েন্ট টোটো',
    descEn: 'Quick village, market, clinic, and ghat rides with transparent indicative fares.',
    descBn: 'গ্রাম, বাজার, হাসপাতাল ও ঘাটে স্বচ্ছ ভাড়ায় দ্রুত টোটো বুকিং।',
    badgeEn: 'Everyday',
    badgeBn: 'দৈনিক রাইড'
  },
  {
    id: 'RAILWAY_PICKUP',
    titleEn: 'Railway Station Pickup & Drop',
    titleBn: 'রেলওয়ে স্টেশন পিকআপ ও ড্রপ',
    descEn: 'Guaranteed station transfers synced with Purbasthali, Bhandartikuri, Samudragarh & Kalna trains.',
    descBn: 'পূর্বস্থলী, সমুদ্রগড় ও কালনা স্টেশনে নিশ্চিত পিকআপ ও ড্রপ।',
    badgeEn: 'Train Sync',
    badgeBn: 'ট্রেন অনুযায়ী'
  },
  {
    id: 'SCHEDULED_RIDE',
    titleEn: 'Advance & Scheduled Rides',
    titleBn: 'আগাম ও নির্ধারিত সময়ের রাইড',
    descEn: 'Pre-book early morning or evening pickups with Google Calendar reminders.',
    descBn: 'ভোর বা সন্ধ্যার রাইড আগে থেকেই বুক করুন ক্যালেন্ডার রিমাইন্ডার সহ।',
    badgeEn: 'Pre-Book',
    badgeBn: 'আগাম বুকিং'
  },
  {
    id: 'SIGHTSEEING_PACKAGE',
    titleEn: 'Tourist Sightseeing Packages',
    titleBn: 'পর্যটন ও দর্শনীয় স্থান ভ্রমণ',
    descEn: 'Curated 2-hr & 4-hr circuits for Chupi Bird Sanctuary and Kalna 108 Shiva Temples.',
    descBn: 'চুপি পাখিরালয় ও কালনা ১০৮ শিব মন্দিরের ২ ও ৪ ঘণ্টার প্যাকেজ।',
    badgeEn: 'Popular',
    badgeBn: 'জনপ্রিয়'
  },
  {
    id: 'FULL_DAY_RESERVATION',
    titleEn: 'Full-Day Toto Charter',
    titleBn: 'সারা দিনের টোটো রিজার্ভ',
    descEn: 'Reserve a dedicated electric toto and verified driver for up to 8 hours.',
    descBn: '৮ ঘণ্টা পর্যন্ত পরিবার বা কাজের জন্য সম্পূর্ণ টোটো রিজার্ভ করুন।',
    badgeEn: '8 Hours',
    badgeBn: '৮ ঘণ্টা'
  },
  {
    id: 'ROUND_TRIP',
    titleEn: 'Round-Trip & Return Journeys',
    titleBn: 'রাউন্ড-ট্রিপ ও ফেরার যাত্রা',
    descEn: 'Guaranteed return ride with waiting coordination and transparent round-trip pricing.',
    descBn: 'অপেক্ষা ও ফেরার নিশ্চিত সুবিধা সহ সাশ্রয়ী রাউন্ড-ট্রিপ।',
    badgeEn: 'Save 15% Return',
    badgeBn: 'সাশ্রয়ী'
  },
  {
    id: 'GROUP_COORDINATION',
    titleEn: 'Family & Group Multi-Toto',
    titleBn: 'পরিবার ও গ্রুপ টোটো সমন্বয়',
    descEn: 'Coordinate 2 to 5 clean totos together for weddings, family outings, or tour groups.',
    descBn: 'অনুষ্ঠান বা দলগত ভ্রমণের জন্য একসাথে ২–৫টি টোটো বুক করুন।',
    badgeEn: 'Multi-Toto',
    badgeBn: 'গ্রুপ রাইড'
  },
  {
    id: 'LOCAL_PARCEL',
    titleEn: 'Local Small-Parcel Delivery',
    titleBn: 'স্থানীয় ছোট পার্সেল ডেলিভারি',
    descEn: 'Safe short-distance delivery for groceries, documents, and small shop supplies.',
    descBn: 'দোকানের সামগ্রী, নথি ও ছোট পার্সেল নিরাপদে পৌঁছে দিন।',
    badgeEn: 'Point Delivery',
    badgeBn: 'পার্সেল'
  },
  {
    id: 'INSTITUTIONAL_B2B',
    titleEn: 'Hotel, School & Business Rides',
    titleBn: 'হোটেল, স্কুল ও প্রাতিষ্ঠানিক সেবা',
    descEn: 'Dedicated QR concierge booking for homestays, lodges, schools, and local shops.',
    descBn: 'হোমস্টে, লজ ও প্রতিষ্ঠানের অতিথিদের জন্য সহজ কিউআর বুকিং।',
    badgeEn: 'B2B & QR',
    badgeBn: 'হোটেল পার্টনার'
  }
];

export interface ExploreAttraction {
  id: string;
  landmarkId: string;
  zoneId: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  distanceFromStation: string;
  bestTimeEn: string;
  bestTimeBn: string;
  highlightsEn: string[];
  highlightsBn: string[];
  recommendedPackageId: string;
  visualTheme: 'bird' | 'temple' | 'station' | 'river';
}

export const EXPLORE_ATTRACTIONS: ExploreAttraction[] = [
  {
    id: 'chupi-char',
    landmarkId: 'LMK-CHUPI-CHAR',
    zoneId: 'ZON-PURBASTHALI',
    titleEn: 'Chupi Bird Sanctuary (Pakhiralay)',
    titleBn: 'চুপি পাখিরালয় (পাখির চর)',
    subtitleEn: 'Scenic oxbow lake of the Bhagirathi renowned for winter migratory birds & tranquil boating.',
    subtitleBn: 'ভাগীরথীর অশ্বক্ষুরাকৃতি হ্রদে শীতের পরিযায়ী পাখি ও নৌকা ভ্রমণের আদর্শ স্থান।',
    distanceFromStation: '~4.5 km from Purbasthali Station',
    bestTimeEn: '05:30 AM – 09:30 AM & Sunset',
    bestTimeBn: 'ভোর ৫:৩০ – সকাল ৯:৩০ ও সূর্যাস্ত',
    highlightsEn: ['Migratory birds & watchtower', 'Country boat rides', 'Silent electric toto access'],
    highlightsBn: ['পরিযায়ী পাখি ও ওয়াচটাওয়ার', 'নৌকা ভ্রমণ', 'শব্দহীন ই-টোটো যাত্রা'],
    recommendedPackageId: 'PKG-CHUPI-BIRD-2H',
    visualTheme: 'bird'
  },
  {
    id: 'kalna-108',
    landmarkId: 'LMK-KALNA-108',
    zoneId: 'ZON-KALNA',
    titleEn: 'Ambika Kalna 108 Shiva Temples',
    titleBn: 'অম্বিকা কালনা ১০৮ শিব মন্দির',
    subtitleEn: 'Historic concentric rings of terracotta temples built in 1809 alongside the Kalna Rajbari complex.',
    subtitleBn: '১৮০৯ সালে নির্মিত ঐতিহাসিক ১০৮ শিব মন্দির ও টেরাকোটা রাজবাড়ি চত্বর।',
    distanceFromStation: '~2.5 km from Ambika Kalna Station',
    bestTimeEn: '07:00 AM – 11:30 AM & 04:00 PM',
    bestTimeBn: 'সকাল ৭:০০ – ১১:৩০ ও বিকেল ৪:০০',
    highlightsEn: ['Nava Kailash 108 shrines', 'Pratapeswar terracotta art', 'Easy station-to-temple circuit'],
    highlightsBn: ['নব কৈলাশ ১০৮ মন্দির', 'প্রতাপেশ্বর টেরাকোটা শিল্প', 'স্টেশন থেকে সহজ সার্কিট'],
    recommendedPackageId: 'PKG-KALNA-TEMPLE-4H',
    visualTheme: 'temple'
  },
  {
    id: 'kasthashali-ghat',
    landmarkId: 'LMK-KASTHA-GHAT',
    zoneId: 'ZON-KASTHASHALI',
    titleEn: 'Kasthashali Riverfront & Ferry Ghat',
    titleBn: 'কাষ্ঠশালী নদীঘাট ও ফেরি ঘাট',
    subtitleEn: 'Peaceful rural ghat connecting Purbasthali villages with Nadia across the Bhagirathi.',
    subtitleBn: 'ভাগীরথী তীরবর্তী শান্ত গ্রামীণ ফেরি ঘাট ও নদী দর্শনের সুন্দর স্থান।',
    distanceFromStation: '~5.0 km from Purbasthali Station',
    bestTimeEn: 'Morning & Late Afternoon',
    bestTimeBn: 'সকাল ও শেষ বিকেল',
    highlightsEn: ['Ganga ferry crossing access', 'Village market stops', 'Round-trip toto coordination'],
    highlightsBn: ['নদী পারাপার ফেরি সংযোগ', 'গ্রামীণ বাজার', 'রাউন্ড-ট্রিপ টোটো সুবিধা'],
    recommendedPackageId: 'PKG-PURBASTHALI-4H',
    visualTheme: 'river'
  },
  {
    id: 'purbasthali-station',
    landmarkId: 'LMK-PBS-STN',
    zoneId: 'ZON-PURBASTHALI',
    titleEn: 'Purbasthali Railway Station Mobility Hub',
    titleBn: 'পূর্বস্থলী রেলওয়ে স্টেশন হাব',
    subtitleEn: 'Primary Katwa–Howrah / Sealdah rail gateway for tourists, students, and daily commuters.',
    subtitleBn: 'হাওড়া-কাটোয়া লাইনের অন্যতম প্রধান স্টেশন — পর্যটক ও যাত্রীদের মূল কেন্দ্র।',
    distanceFromStation: '0 km (Central Rail Hub)',
    bestTimeEn: 'All Day (Synced with Early/Late Trains)',
    bestTimeBn: 'সারা দিন (ভোর ও রাতের ট্রেন সহ)',
    highlightsEn: ['Zero haggling landmark pickup', 'Early morning train sync', 'Direct homestay drops'],
    highlightsBn: ['নির্ধারিত ভাড়ায় পিকআপ', 'ভোরের ট্রেনের সাথে সমন্বয়', 'সরাসরি হোমস্টে ড্রপ'],
    recommendedPackageId: '',
    visualTheme: 'station'
  }
];

export const FEEDBACK_TAGS = [
  'Excellent Service',
  'Awesome Personality',
  'Clean Vehicle',
  'Safe Driving',
  'Expert Navigator',
  'Punctual Pickup'
];

export const SOCIAL_LINKS = [
  { label: 'Facebook', url: 'https://facebook.com', key: 'facebook' },
  { label: 'Instagram', url: 'https://instagram.com', key: 'instagram' },
  { label: 'YouTube', url: 'https://youtube.com', key: 'youtube' },
  { label: 'WhatsApp', url: 'https://wa.me/', key: 'whatsapp' }
];
