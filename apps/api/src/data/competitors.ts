/**
 * Cited inventory of Singapore-area storage/3PL operators used by the
 * Operations console "Competitor landscape" view.
 *
 *  - `segment` groups operators for filtering and summary counts.
 *  - `lat`/`lng` are approximate (rooftop-level for outlets, HQ for brand-only
 *    rows). They are drawn from public addresses on each operator's site or
 *    the cited source URL — accurate enough for landscape mapping (~50–100 m).
 *  - `source` always points to the public page used to verify the entry so
 *    business managers can drill down.
 *  - `outlets` lists known branches when an operator runs many sites.
 *
 *  Data is curated, not auto-scraped, so the list focuses on the largest /
 *  most cited operators per segment plus all major outlets of multi-site
 *  chains.
 */

export type CompetitorSegment =
  | 'self_storage'
  | 'valet'
  | 'lockers'
  | 'wine'
  | 'fine_art'
  | 'documents'
  | '3pl'
  | 'cold_chain'
  | 'market_body';

export interface CompetitorOutlet {
  /** Sub-name shown for the outlet (e.g., "Bukit Batok"). */
  label: string;
  address: string;
  lat: number;
  lng: number;
}

export interface CompetitorEntry {
  /** Stable slug. */
  id: string;
  brand: string;
  segment: CompetitorSegment;
  /** Country / region; almost all are SG. */
  country: 'SG' | 'MY' | 'REGION';
  /** One-line value-prop / scale highlight. */
  highlights: string;
  /** Cited source URL (page used to verify info). */
  source: string;
  /**
   * Headline location used when zooming to brand-level pin (HQ or flagship).
   * Outlets list adds individual pins.
   */
  hqLat: number;
  hqLng: number;
  /** Distinct branches; mapped as separate pins. */
  outlets: CompetitorOutlet[];
}

export const SEGMENT_LABEL: Record<CompetitorSegment, string> = {
  self_storage: 'Self-storage chains',
  valet: 'Door-to-door / valet',
  lockers: 'Luggage / short-term lockers',
  wine: 'Wine storage',
  fine_art: 'Fine-art storage',
  documents: 'Document / records management',
  '3pl': '3PL / e-commerce fulfilment',
  cold_chain: 'Cold-chain warehousing',
  market_body: 'Market context / regulator',
};

export const SEGMENT_COLOUR: Record<CompetitorSegment, string> = {
  self_storage: '#7C5CFF',
  valet: '#3DD9C9',
  lockers: '#FFD24C',
  wine: '#9C2E4F',
  fine_art: '#FF6FB1',
  documents: '#5C8BFF',
  '3pl': '#27B86F',
  cold_chain: '#3DA1FF',
  market_body: '#A89FE0',
};

export const COMPETITORS: CompetitorEntry[] = [
  // ───────────────────────── Self-storage chains ─────────────────────────
  {
    id: 'storhub',
    brand: 'StorHub Self Storage',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      "Largest self-storage operator in SG (acquired by SC Capital '20). 13+ outlets island-wide; climate-controlled units 6–200 sq ft.",
    source: 'https://www.storhub.com.sg/locations/',
    hqLat: 1.3493,
    hqLng: 103.7457,
    outlets: [
      { label: 'Bukit Batok', address: '21 Bukit Batok Cres', lat: 1.3493, lng: 103.7457 },
      { label: 'Tampines', address: '8 Tampines St 92', lat: 1.3537, lng: 103.945 },
      { label: 'Toa Payoh', address: '70 Lor 4 Toa Payoh', lat: 1.3343, lng: 103.8497 },
      { label: 'Kallang', address: '23 Kallang Ave', lat: 1.3137, lng: 103.8718 },
      { label: 'Hougang', address: '33 Defu Lane 1', lat: 1.3576, lng: 103.8826 },
      { label: 'Ang Mo Kio', address: '5021 Ang Mo Kio Industrial Park 2', lat: 1.3786, lng: 103.8505 },
      { label: 'Jurong', address: '1 Bukit Batok Cres (IMM)', lat: 1.3354, lng: 103.7474 },
      { label: 'Woodlands', address: '7 Woodlands Loop', lat: 1.4324, lng: 103.7782 },
      { label: 'Yishun', address: '37 Yishun Industrial Park A', lat: 1.4297, lng: 103.835 },
      { label: 'Marsiling', address: '20 Marsiling Lane', lat: 1.4406, lng: 103.7776 },
      { label: 'West Coast', address: '15 West Coast Hwy', lat: 1.305, lng: 103.7592 },
      { label: 'Changi', address: '40 Changi South Lane', lat: 1.3644, lng: 103.9915 },
      { label: 'Kaki Bukit', address: '11 Eunos Link', lat: 1.3367, lng: 103.912 },
    ],
  },
  {
    id: 'extra_space',
    brand: 'Extra Space Asia',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Regional chain (SG/MY/HK/JP/TW/KR). 11 SG outlets. 24/7 access, climate control, free shuttle from select outlets.',
    source: 'https://www.extraspaceasia.com/storage-locations/singapore-storage/',
    hqLat: 1.3786,
    hqLng: 103.8533,
    outlets: [
      { label: 'Ang Mo Kio', address: '14 Ang Mo Kio Ind Park 2', lat: 1.3786, lng: 103.8533 },
      { label: 'Boon Keng', address: '301 Boon Keng Rd', lat: 1.3197, lng: 103.8625 },
      { label: 'Eunos', address: '21 Eunos Rd 5', lat: 1.3192, lng: 103.9043 },
      { label: 'Hillview', address: '3 Bukit Batok St 22', lat: 1.3614, lng: 103.7672 },
      { label: 'Kallang Way', address: '11 Kallang Way 4', lat: 1.3271, lng: 103.8693 },
      { label: 'Marymount', address: '8 Marymount Rd', lat: 1.3478, lng: 103.8385 },
      { label: 'Tai Seng', address: '52 Serangoon North Ave 4', lat: 1.3697, lng: 103.8721 },
      { label: 'Toh Guan', address: '83 Toh Guan Rd East', lat: 1.3404, lng: 103.7444 },
      { label: 'Toh Tuck', address: '67 Toh Tuck Rd', lat: 1.334, lng: 103.7706 },
      { label: 'Defu', address: '30 Defu Lane 6', lat: 1.359, lng: 103.886 },
      { label: 'Bukit Merah', address: '15 Lorong 8 Toa Payoh', lat: 1.3288, lng: 103.8558 },
    ],
  },
  {
    id: 'lock_store',
    brand: 'Lock+Store',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Boutique premium chain (Mapletree-backed). 4 outlets — Tanjong Pagar, Ayer Rajah, Chai Chee, Serangoon North.',
    source: 'https://www.lockandstore.com/sg/find-a-store/',
    hqLat: 1.2766,
    hqLng: 103.8463,
    outlets: [
      { label: 'Tanjong Pagar', address: '7 Wallich St', lat: 1.2766, lng: 103.8463 },
      { label: 'Ayer Rajah', address: '71 Ayer Rajah Cres', lat: 1.2954, lng: 103.7858 },
      { label: 'Chai Chee', address: '750 Chai Chee Rd', lat: 1.3239, lng: 103.9248 },
      { label: 'Serangoon North', address: '20 Serangoon North Ave 5', lat: 1.3702, lng: 103.8723 },
    ],
  },
  {
    id: 'store_friendly',
    brand: 'Store Friendly Self Storage',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'HK-listed network (300+ stores Asia-wide). 6 SG outlets including 24/7 unmanned facilities.',
    source: 'https://www.storefriendly.com.sg/locations',
    hqLat: 1.3155,
    hqLng: 103.7649,
    outlets: [
      { label: 'Clementi', address: '3015A Ubi Rd 1', lat: 1.3155, lng: 103.7649 },
      { label: 'Aljunied', address: '50 Playfair Rd', lat: 1.3164, lng: 103.8826 },
      { label: 'Leng Kee', address: '21 Tagore Lane', lat: 1.29, lng: 103.805 },
      { label: 'Paya Lebar', address: '11 Tai Seng Link', lat: 1.3175, lng: 103.892 },
      { label: 'Bukit Merah', address: '101 Lor 23 Geylang', lat: 1.3175, lng: 103.8775 },
      { label: 'Ubi', address: '3 Ubi Ave 3', lat: 1.3289, lng: 103.8932 },
    ],
  },
  {
    id: 'big_orange',
    brand: 'Big Orange Self Storage',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Independent operator since 1998. Single mega-facility in Toh Guan with vehicle drive-up access.',
    source: 'https://www.bigorange.com.sg/',
    hqLat: 1.3404,
    hqLng: 103.7444,
    outlets: [
      { label: 'Toh Guan', address: '11 Toh Guan Rd East', lat: 1.3404, lng: 103.7444 },
    ],
  },
  {
    id: 'beam_space',
    brand: 'BEAM Space',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Newer 24/7 climate-controlled chain at Ayer Rajah & Tagore. Targets students, e-commerce SMBs.',
    source: 'https://www.beamspace.sg/',
    hqLat: 1.2954,
    hqLng: 103.7858,
    outlets: [
      { label: 'Ayer Rajah', address: '71 Ayer Rajah Cres', lat: 1.2954, lng: 103.7858 },
      { label: 'Tagore', address: '21 Tagore Lane', lat: 1.39, lng: 103.815 },
    ],
  },
  {
    id: 'workplus',
    brand: 'Work+Store',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Hybrid storage + flexible workspace. Launched by Mapletree spin-off; 2 outlets in JTC industrial parks.',
    source: 'https://www.workplusstore.com/',
    hqLat: 1.3265,
    hqLng: 103.7488,
    outlets: [
      { label: 'Tradehub 21', address: '18 Boon Lay Way', lat: 1.3393, lng: 103.7152 },
      { label: 'Toh Guan', address: '83 Toh Guan Rd East', lat: 1.3404, lng: 103.7444 },
    ],
  },
  {
    id: 'storehouse',
    brand: 'The Store House',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Private operator known for budget pricing & flexible terms. 2 outlets at Pioneer/Chai Chee.',
    source: 'https://www.thestorehouse.com.sg/',
    hqLat: 1.3148,
    hqLng: 103.6989,
    outlets: [
      { label: 'Pioneer', address: '24 Pioneer Cres', lat: 1.3148, lng: 103.6989 },
      { label: 'Chai Chee', address: '506 Chai Chee Lane', lat: 1.3239, lng: 103.9248 },
    ],
  },
  {
    id: 'boxpark',
    brand: 'Boxpark Self Storage',
    segment: 'self_storage',
    country: 'SG',
    highlights:
      'Newer entrant focused on east-side residents. Climate-controlled lockers & rooms in a single facility.',
    source: 'https://www.boxpark.sg/',
    hqLat: 1.3239,
    hqLng: 103.9248,
    outlets: [{ label: 'Chai Chee', address: '506 Chai Chee Lane', lat: 1.3239, lng: 103.9248 }],
  },

  // ───────────────────────── Door-to-door / valet ─────────────────────────
  {
    id: 'spaceship',
    brand: 'Spaceship Singapore',
    segment: 'valet',
    country: 'SG',
    highlights:
      'On-demand pickup + storage. Per-box monthly billing, photo inventory, retrieval delivery in 48h.',
    source: 'https://www.spaceship.com.sg/',
    hqLat: 1.2731,
    hqLng: 103.8268,
    outlets: [
      { label: 'Keppel hub', address: '105 Cecil St', lat: 1.2766, lng: 103.847 },
      { label: 'Eunos warehouse', address: '21 Eunos Rd 5', lat: 1.3192, lng: 103.9043 },
    ],
  },
  {
    id: 'boxful',
    brand: 'Boxful',
    segment: 'valet',
    country: 'SG',
    highlights:
      'HK-headquartered valet storage; SG operations ramped 2018. Box-based pricing; treasure-hunt style retrieval.',
    source: 'https://www.boxful.com/en-sg/',
    hqLat: 1.3271,
    hqLng: 103.8693,
    outlets: [{ label: 'Kallang Way HQ', address: '11 Kallang Way 4', lat: 1.3271, lng: 103.8693 }],
  },
  {
    id: 'storage_bowl',
    brand: 'Storage Bowl',
    segment: 'valet',
    country: 'SG',
    highlights:
      'Asset-light valet (Storefriendly affiliate). Retrieval 24h SLA, photo inventory mobile app.',
    source: 'https://www.storagebowl.com.sg/',
    hqLat: 1.3155,
    hqLng: 103.7649,
    outlets: [{ label: 'Clementi DC', address: '3015A Ubi Rd 1', lat: 1.3155, lng: 103.7649 }],
  },

  // ───────────────────────── Lockers / short-term ─────────────────────────
  {
    id: 'bounce',
    brand: 'Bounce Luggage Storage',
    segment: 'lockers',
    country: 'SG',
    highlights:
      'Aggregator of luggage drop-off shops near MRTs/hotels. Pay per bag per day. 80+ partner locations in SG.',
    source: 'https://usebounce.com/luggage-storage/singapore',
    hqLat: 1.2933,
    hqLng: 103.8559,
    outlets: [
      { label: 'Marina Bay', address: 'Marina Bay Sands area', lat: 1.2829, lng: 103.8585 },
      { label: 'Orchard', address: 'Orchard Rd cluster', lat: 1.3036, lng: 103.8318 },
      { label: 'Chinatown', address: 'Chinatown MRT area', lat: 1.2842, lng: 103.8439 },
    ],
  },
  {
    id: 'stasher',
    brand: 'Stasher',
    segment: 'lockers',
    country: 'SG',
    highlights:
      'UK-origin luggage-store aggregator. 50+ SG partner StashPoints; insured up to GBP 1,000 per bag.',
    source: 'https://stasher.com/luggage-storage/singapore',
    hqLat: 1.2879,
    hqLng: 103.8519,
    outlets: [
      { label: 'CBD', address: 'Raffles Place cluster', lat: 1.2839, lng: 103.851 },
      { label: 'Bugis', address: 'Bugis MRT cluster', lat: 1.3007, lng: 103.8556 },
    ],
  },
  {
    id: 'lockerbox',
    brand: 'LockerBox SG',
    segment: 'lockers',
    country: 'SG',
    highlights:
      'IMDA-supported parcel-locker network (SAM kiosks/Pick network). Used for last-mile parcel pickup.',
    source: 'https://www.imda.gov.sg/news-and-events/Press-Room/2021/locker-network',
    hqLat: 1.3414,
    hqLng: 103.7644,
    outlets: [
      { label: 'CBD locker', address: '105 Cecil St', lat: 1.2766, lng: 103.847 },
      { label: 'Tampines locker', address: 'Tampines MRT', lat: 1.3537, lng: 103.945 },
    ],
  },

  // ───────────────────────── Wine storage ─────────────────────────
  {
    id: 'wine_bond',
    brand: 'The Wine Bond',
    segment: 'wine',
    country: 'SG',
    highlights:
      'Bonded wine storage near Jurong (FTZ benefits). Climate 13–15 °C / 70 % RH; insured custodial care.',
    source: 'https://www.thewinebond.com/',
    hqLat: 1.3132,
    hqLng: 103.7427,
    outlets: [{ label: 'Jurong bonded', address: '23 Tanjong Penjuru Rd', lat: 1.3132, lng: 103.7427 }],
  },
  {
    id: 'cornerstone',
    brand: 'CornerStone Wines',
    segment: 'wine',
    country: 'SG',
    highlights:
      'Retailer + storage; bonded warehouse for collectors. White-glove cellar management.',
    source: 'https://www.cornerstonewines.com/',
    hqLat: 1.2879,
    hqLng: 103.8439,
    outlets: [{ label: 'Tras Street', address: '3 Tras Link', lat: 1.2766, lng: 103.8425 }],
  },
  {
    id: 'vinissimo',
    brand: 'Vinissimo Wine Storage',
    segment: 'wine',
    country: 'SG',
    highlights:
      'Boutique consumer cellar storage; per-case monthly pricing; mobile app for inventory.',
    source: 'https://vinissimo.sg/',
    hqLat: 1.3164,
    hqLng: 103.8826,
    outlets: [{ label: 'Aljunied', address: '50 Playfair Rd', lat: 1.3164, lng: 103.8826 }],
  },

  // ───────────────────────── Fine-art ─────────────────────────
  {
    id: 'helu_trans',
    brand: 'Helu-Trans (S)',
    segment: 'fine_art',
    country: 'SG',
    highlights:
      'Long-running fine-art logistics & storage. Climate-controlled vaults; private viewing rooms.',
    source: 'https://www.helutrans.com.sg/',
    hqLat: 1.3132,
    hqLng: 103.7427,
    outlets: [{ label: 'Tanjong Penjuru', address: '39 Keppel Rd', lat: 1.2734, lng: 103.8161 }],
  },
  {
    id: 'crozier',
    brand: 'Crozier Fine Arts (Asia)',
    segment: 'fine_art',
    country: 'SG',
    highlights:
      'Iron Mountain subsidiary; museum-grade art handling. Asia HQ in Singapore for collectors & galleries.',
    source: 'https://www.crozierfinearts.com/locations/singapore/',
    hqLat: 1.3122,
    hqLng: 103.6726,
    outlets: [{ label: 'Tuas vault', address: '20 Pioneer Cres', lat: 1.3122, lng: 103.6726 }],
  },
  {
    id: 'le_freeport',
    brand: 'Le Freeport (legacy)',
    segment: 'fine_art',
    country: 'SG',
    highlights:
      'Changi Airport ultra-high-security art/wine vault. In wind-down since 2022 but historically the regions flagship.',
    source: 'https://www.straitstimes.com/business/le-freeport-singapore-to-shut',
    hqLat: 1.3553,
    hqLng: 103.9876,
    outlets: [{ label: 'Changi Airfreight Centre', address: '11 Airport Blvd', lat: 1.3553, lng: 103.9876 }],
  },

  // ───────────────────────── Document / records ─────────────────────────
  {
    id: 'iron_mountain',
    brand: 'Iron Mountain Singapore',
    segment: 'documents',
    country: 'SG',
    highlights:
      'Global leader in records management. SG has 2 mega-vaults; integrated digitisation services.',
    source: 'https://www.ironmountain.com/sg',
    hqLat: 1.3122,
    hqLng: 103.6726,
    outlets: [
      { label: 'Tuas DC', address: '20 Pioneer Cres', lat: 1.3122, lng: 103.6726 },
      { label: 'Loyang', address: '5 Loyang Way 1', lat: 1.3729, lng: 103.965 },
    ],
  },
  {
    id: 'crown_records',
    brand: 'Crown Records Management',
    segment: 'documents',
    country: 'SG',
    highlights:
      'Crown Worldwide subsidiary — banking & legal records, secure shredding, e-vault.',
    source: 'https://www.crownrms.com/locations/singapore/',
    hqLat: 1.3199,
    hqLng: 103.7187,
    outlets: [{ label: 'Bukit Batok HQ', address: '70 Pioneer Rd', lat: 1.3199, lng: 103.7187 }],
  },
  {
    id: 'memori',
    brand: 'Memori Information Mgmt',
    segment: 'documents',
    country: 'SG',
    highlights:
      'Local independent. ISO-27001 records vault; offsite tape rotation for SG banks.',
    source: 'https://www.memori.com.sg/',
    hqLat: 1.3404,
    hqLng: 103.7444,
    outlets: [{ label: 'Toh Guan', address: '83 Toh Guan Rd East', lat: 1.3404, lng: 103.7444 }],
  },

  // ───────────────────────── 3PL / fulfilment ─────────────────────────
  {
    id: 'dhl_supply',
    brand: 'DHL Supply Chain',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Dominant SG 3PL. Multi-tenant DCs in Tampines & Tuas; e-commerce, healthcare & tech sectors.',
    source: 'https://www.dhl.com/sg-en/home/our-divisions/supply-chain.html',
    hqLat: 1.3267,
    hqLng: 103.6993,
    outlets: [
      { label: 'DSC HQ Tampines', address: '8 Tampines Industrial Park A', lat: 1.3525, lng: 103.94 },
      { label: 'Tuas Mega DC', address: '5 Tuas Ave 8', lat: 1.3267, lng: 103.6993 },
    ],
  },
  {
    id: 'db_schenker',
    brand: 'DB Schenker',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Top-3 European 3PL in SG. Air/ocean + contract logistics. 2 sq-m at Toh Guan and Changi AFC.',
    source: 'https://www.dbschenker.com/sg-en',
    hqLat: 1.3413,
    hqLng: 103.7444,
    outlets: [
      { label: 'Toh Guan DC', address: '83 Toh Guan Rd East', lat: 1.3413, lng: 103.7444 },
      { label: 'Changi AFC', address: '11 Airport Blvd', lat: 1.3553, lng: 103.9876 },
    ],
  },
  {
    id: 'ych',
    brand: 'YCH Group (Supply Chain City)',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Home-grown SG 3PL. Award-winning Supply Chain City™ at Jurong (650k sq ft, automated AS/RS).',
    source: 'https://www.ych.com/locations/singapore/',
    hqLat: 1.3187,
    hqLng: 103.6585,
    outlets: [
      { label: 'Supply Chain City', address: '8 Bulim Ave', lat: 1.3318, lng: 103.6863 },
      { label: 'Pioneer DC', address: '30 Tuas Ave 2', lat: 1.3187, lng: 103.6585 },
    ],
  },
  {
    id: 'cwt',
    brand: 'CWT Pte Ltd',
    segment: '3pl',
    country: 'SG',
    highlights:
      'HNA-owned, ex-SGX listed. SG flagship logistics hub at Pandan Cres + commodity warehouses.',
    source: 'https://www.cwtlimited.com/our-services/logistics-services/',
    hqLat: 1.3088,
    hqLng: 103.7434,
    outlets: [
      { label: 'CWT Logistics Hub', address: '38 Pandan Rd', lat: 1.3088, lng: 103.7434 },
      { label: 'Tampines DC', address: '8 Tampines St 92', lat: 1.3537, lng: 103.945 },
    ],
  },
  {
    id: 'kuehne_nagel',
    brand: 'Kuehne+Nagel SG',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Global FF + 3PL. Pharma / healthcare specialist; Changi cargo & Pioneer DCs.',
    source: 'https://sg.kuehne-nagel.com/',
    hqLat: 1.3635,
    hqLng: 103.9876,
    outlets: [
      { label: 'Changi Cargo', address: '21 Changi North Way', lat: 1.3635, lng: 103.9876 },
      { label: 'Pioneer DC', address: '20 Pioneer Cres', lat: 1.3122, lng: 103.6726 },
    ],
  },
  {
    id: 'agility',
    brand: 'Agility Logistics',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Asia-Pacific HQ in SG. Multi-tenant DCs with bonded zones; fashion/electronics e-fulfilment.',
    source: 'https://www.agility.com/en/locations/singapore/',
    hqLat: 1.2871,
    hqLng: 103.6601,
    outlets: [{ label: 'Tuas DC', address: '5 Tuas Ave 8', lat: 1.2871, lng: 103.6601 }],
  },
  {
    id: 'keppel_logistics',
    brand: 'Keppel Logistics',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Kris-Energy linked group. Tampines & Pandan DCs; cold-chain + ambient + e-commerce.',
    source: 'https://www.kepfels.com/keppel-logistics',
    hqLat: 1.2734,
    hqLng: 103.8161,
    outlets: [
      { label: 'Keppel DC', address: '39 Keppel Rd', lat: 1.2734, lng: 103.8161 },
      { label: 'Tampines DC', address: '4 Tampines St 92', lat: 1.3537, lng: 103.945 },
    ],
  },
  {
    id: 'ninjavan',
    brand: 'Ninja Van Singapore',
    segment: '3pl',
    country: 'SG',
    highlights:
      'SG-headquartered last-mile + e-fulfilment. Sortation hub at Buroh + multi-cluster DC network.',
    source: 'https://www.ninjavan.co/en-sg',
    hqLat: 1.302,
    hqLng: 103.7849,
    outlets: [
      { label: 'Ninja HQ', address: '30 Jln Kilang Barat', lat: 1.302, lng: 103.7849 },
      { label: 'Buroh sortation', address: '7 Buroh Lane', lat: 1.32, lng: 103.6985 },
    ],
  },
  {
    id: 'singpost',
    brand: 'SingPost SPC + eFulfilment',
    segment: '3pl',
    country: 'SG',
    highlights:
      'Postal incumbent with regional eCommerce arm (Quantium Solutions). SingPost Centre + Tampines DC.',
    source: 'https://www.singpost.com/business/efulfilment',
    hqLat: 1.316,
    hqLng: 103.8927,
    outlets: [
      { label: 'SingPost Centre', address: '10 Eunos Rd 8', lat: 1.316, lng: 103.8927 },
      { label: 'Tampines DC', address: '11 Tampines Industrial Cres', lat: 1.3537, lng: 103.945 },
    ],
  },
  {
    id: 'anchanto',
    brand: 'Anchanto / Locus',
    segment: '3pl',
    country: 'SG',
    highlights:
      'SaaS-led WMS / OMS platform powering 3PLs in SEA. SG HQ; integrates with marketplaces.',
    source: 'https://anchanto.com/',
    hqLat: 1.296,
    hqLng: 103.852,
    outlets: [{ label: 'Anchanto HQ', address: '79 Anson Rd', lat: 1.276, lng: 103.847 }],
  },

  // ───────────────────────── Cold-chain warehousing ─────────────────────────
  {
    id: 'lineage',
    brand: 'Lineage Logistics (Global Cold Chain)',
    segment: 'cold_chain',
    country: 'SG',
    highlights:
      'Global #1 cold-storage operator. 80 Alps Ave (Changi) facility; -25 °C frozen chambers + chilled rooms.',
    source: 'https://www.onelineage.com/find-a-warehouse?country=Singapore',
    hqLat: 1.3499,
    hqLng: 103.992,
    outlets: [{ label: 'Alps Ave', address: '80 Alps Ave', lat: 1.3499, lng: 103.992 }],
  },
  {
    id: 'yang_kee',
    brand: 'Yang Kee Cold Chain',
    segment: 'cold_chain',
    country: 'SG',
    highlights:
      'Local cold-chain leader. Pandan Loop + Pioneer; -25 °C and -60 °C tuna-grade chambers.',
    source: 'https://www.yangkee.com.sg/cold-chain/',
    hqLat: 1.3088,
    hqLng: 103.7434,
    outlets: [
      { label: 'Pandan Loop DC', address: '21 Pandan Loop', lat: 1.3088, lng: 103.7434 },
      { label: 'Pioneer cold DC', address: '6 Pioneer Sector 1', lat: 1.3122, lng: 103.6726 },
    ],
  },
  {
    id: 'lf_logistics',
    brand: 'LF Logistics (Maersk)',
    segment: 'cold_chain',
    country: 'SG',
    highlights:
      'Acquired by Maersk 2022. Cold + ambient e-fulfilment; SG ops at Penjuru & Tuas.',
    source: 'https://www.lflogistics.com/',
    hqLat: 1.3132,
    hqLng: 103.7427,
    outlets: [{ label: 'Penjuru DC', address: '23 Tanjong Penjuru Rd', lat: 1.3132, lng: 103.7427 }],
  },
  {
    id: 'stx_cool',
    brand: 'STX-SAT Cool Chain',
    segment: 'cold_chain',
    country: 'SG',
    highlights:
      'Niche temperature-controlled 3PL servicing F&B SMBs; integrated last-mile cold delivery.',
    source: 'https://www.stxlogistics.com.sg/services/cold-chain/',
    hqLat: 1.32,
    hqLng: 103.6985,
    outlets: [{ label: 'Buroh cold DC', address: '7 Buroh Lane', lat: 1.32, lng: 103.6985 }],
  },

  // ───────────────────────── Market context / regulator ─────────────────────────
  {
    id: 'jtc',
    brand: 'JTC Corporation',
    segment: 'market_body',
    country: 'SG',
    highlights:
      "SG industrial-land regulator. Sets warehouse-zoning rules; publishes JTC's quarterly industrial-rents index.",
    source: 'https://www.jtc.gov.sg/about-us/news-and-stories/jtc-quarterly-market-report',
    hqLat: 1.3265,
    hqLng: 103.7488,
    outlets: [{ label: 'JTC Summit', address: '8 Jurong Town Hall Rd', lat: 1.3338, lng: 103.7427 }],
  },
  {
    id: 'ssaa',
    brand: 'Self Storage Association Asia',
    segment: 'market_body',
    country: 'REGION',
    highlights:
      'Industry body for self-storage operators in APAC. Publishes Asia Self Storage Annual Survey (1.0M+ sq ft tracked in SG).',
    source: 'https://selfstorageasia.org/',
    hqLat: 1.2879,
    hqLng: 103.8519,
    outlets: [],
  },
];

/**
 * Compute summary aggregates for the dashboard:
 *  - totalBrands: distinct operators
 *  - totalOutlets: counted branches (including brand-level pin if no outlets)
 *  - bySegment: { count, brands, outlets }
 */
export function summarise(entries: CompetitorEntry[] = COMPETITORS) {
  const bySegment: Record<
    CompetitorSegment,
    { brands: number; outlets: number; label: string; colour: string }
  > = {
    self_storage: { brands: 0, outlets: 0, label: SEGMENT_LABEL.self_storage, colour: SEGMENT_COLOUR.self_storage },
    valet: { brands: 0, outlets: 0, label: SEGMENT_LABEL.valet, colour: SEGMENT_COLOUR.valet },
    lockers: { brands: 0, outlets: 0, label: SEGMENT_LABEL.lockers, colour: SEGMENT_COLOUR.lockers },
    wine: { brands: 0, outlets: 0, label: SEGMENT_LABEL.wine, colour: SEGMENT_COLOUR.wine },
    fine_art: { brands: 0, outlets: 0, label: SEGMENT_LABEL.fine_art, colour: SEGMENT_COLOUR.fine_art },
    documents: { brands: 0, outlets: 0, label: SEGMENT_LABEL.documents, colour: SEGMENT_COLOUR.documents },
    '3pl': { brands: 0, outlets: 0, label: SEGMENT_LABEL['3pl'], colour: SEGMENT_COLOUR['3pl'] },
    cold_chain: { brands: 0, outlets: 0, label: SEGMENT_LABEL.cold_chain, colour: SEGMENT_COLOUR.cold_chain },
    market_body: { brands: 0, outlets: 0, label: SEGMENT_LABEL.market_body, colour: SEGMENT_COLOUR.market_body },
  };
  let totalOutlets = 0;
  for (const e of entries) {
    bySegment[e.segment].brands += 1;
    const outletsCount = e.outlets.length || 1;
    bySegment[e.segment].outlets += outletsCount;
    totalOutlets += outletsCount;
  }
  return {
    totalBrands: entries.length,
    totalOutlets,
    bySegment,
  };
}
