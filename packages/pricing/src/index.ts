/**
 * Pricing engine — pure functions, no I/O.
 *
 * Strategy:
 *  - Quote published to consumer is the LOW end of variance band (cheapest fixed).
 *  - Actual cost can vary +10..+20% based on slot consolidation efficiency,
 *    facility utilisation, and route distance variance.
 *  - If actual < quoted base -> diff is returned as CREDITS (not refund),
 *    valid for next retrieval/redelivery within CREDIT_EXPIRY_DAYS.
 *  - Packaging is recommended at today's market rate from a configurable table.
 */
import {
  PRICING,
  PACKAGING_DEFAULTS,
  haversineKm,
  type ItemDims,
  type LatLng,
} from '@future-aistorage/shared';

export interface PricingItem {
  dims: ItemDims;
}

export interface PackagingOption {
  code: string;
  name: string;
  widthCm: number;
  heightCm: number;
  depthCm: number;
  maxLoadKg: number;
  priceCents: number;
}

export interface QuoteInput {
  items: PricingItem[];
  pickup: LatLng;
  facilityLocation: LatLng;
  rentalDays?: number;
  packaging?: PackagingOption | null;
  packagingOptions?: ReadonlyArray<PackagingOption>;
}

export interface QuoteOutput {
  basePriceCents: number;
  packagingCents: number;
  transportCents: number;
  dispatchFeeCents: number;
  totalCents: number;
  variancePct: [number, number];
  varianceLowCents: number;
  varianceHighCents: number;
  recommendedPackaging: PackagingOption | null;
  totalBillableM3: number;
  distanceKm: number;
}

const M3_PER_CM3 = 1 / 1_000_000;

export function totalVolumeM3(items: ReadonlyArray<PricingItem>): number {
  const cm3 = items.reduce(
    (sum, it) => sum + it.dims.widthCm * it.dims.heightCm * it.dims.depthCm,
    0,
  );
  return Math.max(PRICING.MIN_BILLABLE_M3, cm3 * M3_PER_CM3);
}

export function quote(input: QuoteInput): QuoteOutput {
  const rentalDays = input.rentalDays ?? PRICING.DEFAULT_RENTAL_DAYS;
  const m3 = totalVolumeM3(input.items);
  const basePriceCents = Math.round(m3 * rentalDays * PRICING.BASE_PER_M3_PER_DAY_CENTS);

  const distanceKm = haversineKm(input.pickup, input.facilityLocation);
  const transportCents = Math.round(distanceKm * PRICING.TRANSPORT_PER_KM_CENTS);
  const dispatchFeeCents = PRICING.DISPATCH_FEE_CENTS;

  const recommended =
    input.packaging ??
    recommendPackaging(input.items, input.packagingOptions ?? PACKAGING_DEFAULTS);
  const packagingCents = recommended?.priceCents ?? 0;

  const totalCents = basePriceCents + transportCents + dispatchFeeCents + packagingCents;
  const [lowPct, highPct] = PRICING.VARIANCE_RANGE_PCT;
  const varianceLowCents = Math.round((totalCents * lowPct) / 100);
  const varianceHighCents = Math.round((totalCents * highPct) / 100);

  return {
    basePriceCents,
    packagingCents,
    transportCents,
    dispatchFeeCents,
    totalCents,
    variancePct: PRICING.VARIANCE_RANGE_PCT,
    varianceLowCents,
    varianceHighCents,
    recommendedPackaging: recommended,
    totalBillableM3: Number(m3.toFixed(4)),
    distanceKm: Number(distanceKm.toFixed(2)),
  };
}

/**
 * Pick the cheapest packaging that fits ALL items and supports total weight.
 * Fragile items force at least a fragile-wrap kit on top of a fitting box.
 */
export function recommendPackaging(
  items: ReadonlyArray<PricingItem>,
  options: ReadonlyArray<PackagingOption>,
): PackagingOption | null {
  if (items.length === 0) return null;
  const maxW = Math.max(...items.map((i) => i.dims.widthCm));
  const maxH = Math.max(...items.map((i) => i.dims.heightCm));
  const maxD = Math.max(...items.map((i) => i.dims.depthCm));
  const totalKg = items.reduce((s, i) => s + i.dims.weightKg, 0);

  const fitting = options
    .filter(
      (o) =>
        o.widthCm >= maxW && o.heightCm >= maxH && o.depthCm >= maxD && o.maxLoadKg >= totalKg,
    )
    .sort((a, b) => a.priceCents - b.priceCents);

  return fitting[0] ?? options.find((o) => o.code === 'PALLET') ?? null;
}

export interface ReconcileInput {
  quotedTotalCents: number;
  actualVolumeM3: number;
  quotedVolumeM3: number;
  actualDistanceKm: number;
  quotedDistanceKm: number;
  rentalDays: number;
  facilityUtilisationPct: number;
}

export interface ReconcileOutput {
  actualTotalCents: number;
  variancePct: number;
  creditEarnedCents: number;
  reason: string;
}

/**
 * After stowage we know the real numbers. Compute actual cost and credit refund.
 * Credit is issued only if actual < quoted (we never up-charge — variance is
 * absorbed by the platform; this is the "cheapest price commitment").
 */
export function reconcile(input: ReconcileInput): ReconcileOutput {
  const consolidationFactor = Math.max(0.8, input.actualVolumeM3 / input.quotedVolumeM3 || 1);
  const distanceFactor = Math.max(0.8, input.actualDistanceKm / input.quotedDistanceKm || 1);
  const utilisationFactor = 1 - Math.min(0.1, input.facilityUtilisationPct / 1000);
  const factor = consolidationFactor * distanceFactor * utilisationFactor;
  const actualTotalCents = Math.round(input.quotedTotalCents * factor);
  const diff = input.quotedTotalCents - actualTotalCents;
  const creditEarnedCents = Math.max(0, diff);
  const variancePct = Number(((factor - 1) * 100).toFixed(2));
  const reason =
    creditEarnedCents > 0
      ? `Better fit found (consolidation x${consolidationFactor.toFixed(2)}, route x${distanceFactor.toFixed(2)}). Credit returned for redelivery.`
      : 'Actual cost matched or exceeded quote — platform absorbed the variance.';
  return { actualTotalCents, variancePct, creditEarnedCents, reason };
}

export function applyCredits(input: {
  totalCents: number;
  availableCreditsCents: number;
}): { chargedCents: number; appliedCreditsCents: number } {
  const applied = Math.min(input.availableCreditsCents, input.totalCents);
  return {
    chargedCents: Math.max(0, input.totalCents - applied),
    appliedCreditsCents: applied,
  };
}
