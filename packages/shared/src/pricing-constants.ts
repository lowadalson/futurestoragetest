/**
 * Pricing constants — Today's market-rate baseline for SG + MY storage.
 * Cents are integer SGD cents (1 SGD = 100). MY rates use the same base for MVP.
 * Tweak in DB at runtime via /admin/pricing-rules; these are the FALLBACK defaults.
 */

export const PRICING = {
  /** Base storage cost per cubic metre per day, in SGD cents. */
  BASE_PER_M3_PER_DAY_CENTS: 350,

  /** Pickup/delivery distance cost per km, SGD cents. */
  TRANSPORT_PER_KM_CENTS: 80,

  /** Fixed dispatch fee per job (covers driver minimum), SGD cents. */
  DISPATCH_FEE_CENTS: 600,

  /** Variance band published to the consumer. We commit to the LOW end. */
  VARIANCE_RANGE_PCT: [10, 20] as [number, number],

  /** Window in days after which earned credits expire. */
  CREDIT_EXPIRY_DAYS: 180,

  /** Minimum confidence from the AI measurement before we accept it without manual review. */
  MIN_MEASURE_CONFIDENCE: 0.6,

  /** Default rental window quoted up-front (days). */
  DEFAULT_RENTAL_DAYS: 30,

  /** Min charge per m3 (we never bill less than 0.1m3 worth). */
  MIN_BILLABLE_M3: 0.1,
} as const;

export const PACKAGING_DEFAULTS = [
  {
    code: 'BOX_S',
    name: 'Small box (carton)',
    widthCm: 30,
    heightCm: 30,
    depthCm: 30,
    maxLoadKg: 5,
    priceCents: 250,
  },
  {
    code: 'BOX_M',
    name: 'Medium box (carton + bubble wrap)',
    widthCm: 45,
    heightCm: 35,
    depthCm: 40,
    maxLoadKg: 12,
    priceCents: 450,
  },
  {
    code: 'BOX_L',
    name: 'Large box (heavy-duty)',
    widthCm: 60,
    heightCm: 50,
    depthCm: 50,
    maxLoadKg: 25,
    priceCents: 700,
  },
  {
    code: 'WRAP_FRAGILE',
    name: 'Fragile wrap kit (bubble + tape)',
    widthCm: 200,
    heightCm: 5,
    depthCm: 200,
    maxLoadKg: 0,
    priceCents: 350,
  },
  {
    code: 'PALLET',
    name: 'Pallet + shrink wrap',
    widthCm: 120,
    heightCm: 15,
    depthCm: 100,
    maxLoadKg: 500,
    priceCents: 2200,
  },
] as const;
export type PackagingCode = (typeof PACKAGING_DEFAULTS)[number]['code'];

export function formatCents(cents: number, currency: 'SGD' | 'MYR' = 'SGD'): string {
  const v = (cents / 100).toFixed(2);
  return `${currency} ${v}`;
}
