import { z } from 'zod';
import { BookingStatus, Country, JobStatus, UserRole } from './status.js';

export const LatLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
export type LatLng = z.infer<typeof LatLngSchema>;

export const ItemDimsSchema = z.object({
  widthCm: z.number().positive().max(500),
  heightCm: z.number().positive().max(500),
  depthCm: z.number().positive().max(500),
  weightKg: z.number().positive().max(500),
  fragile: z.boolean().default(false),
});
export type ItemDims = z.infer<typeof ItemDimsSchema>;

export const ItemSchema = z.object({
  id: z.string().uuid(),
  ownerUserId: z.string().uuid(),
  name: z.string().min(1).max(200),
  photoUrl: z.string().url().nullable(),
  declaredValueCents: z.number().int().nonnegative().default(0),
  dims: ItemDimsSchema,
  measureConfidence: z.number().min(0).max(1).default(1),
  createdAt: z.string(),
});
export type ItemDTO = z.infer<typeof ItemSchema>;

export const CreateItemBody = z.object({
  name: z.string().min(1).max(200),
  photoUrl: z.string().url().nullable().optional(),
  declaredValueCents: z.number().int().nonnegative().default(0),
  dims: ItemDimsSchema,
  measureConfidence: z.number().min(0).max(1).default(1),
});
export type CreateItemBody = z.infer<typeof CreateItemBody>;

export const FacilitySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  country: z.enum([Country.SG, Country.MY]),
  address: z.string(),
  location: LatLngSchema,
  capacityM3: z.number().positive(),
  availableM3: z.number().nonnegative(),
});
export type FacilityDTO = z.infer<typeof FacilitySchema>;

export const QuoteBody = z.object({
  itemIds: z.array(z.string().uuid()).min(1),
  pickup: LatLngSchema,
  facilityId: z.string().uuid(),
  rentalDays: z.number().int().positive().max(3650).default(30),
});
export type QuoteBody = z.infer<typeof QuoteBody>;

export const QuoteResponse = z.object({
  basePriceCents: z.number().int().nonnegative(),
  packagingCents: z.number().int().nonnegative(),
  transportCents: z.number().int().nonnegative(),
  dispatchFeeCents: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  variancePct: z.tuple([z.number(), z.number()]),
  varianceLowCents: z.number().int(),
  varianceHighCents: z.number().int(),
  recommendedPackaging: z
    .object({
      code: z.string(),
      name: z.string(),
      priceCents: z.number().int(),
    })
    .nullable(),
  totalBillableM3: z.number(),
  distanceKm: z.number(),
  facility: FacilitySchema,
});
export type QuoteResponse = z.infer<typeof QuoteResponse>;

export const ConfirmBookingBody = z.object({
  quoteId: z.string().uuid().optional(),
  itemIds: z.array(z.string().uuid()).min(1),
  pickup: LatLngSchema,
  pickupAddress: z.string().min(3),
  facilityId: z.string().uuid(),
  rentalDays: z.number().int().positive().max(3650).default(30),
  packagingCode: z.string().optional(),
  scheduledPickupAt: z.string().optional(),
});
export type ConfirmBookingBody = z.infer<typeof ConfirmBookingBody>;

export const BookingDTO = z.object({
  id: z.string().uuid(),
  ownerUserId: z.string().uuid(),
  status: z.nativeEnum(BookingStatus),
  pickup: LatLngSchema,
  pickupAddress: z.string(),
  facility: FacilitySchema,
  items: z.array(ItemSchema),
  basePriceCents: z.number().int(),
  packagingCents: z.number().int(),
  transportCents: z.number().int(),
  dispatchFeeCents: z.number().int(),
  finalPriceCents: z.number().int(),
  varianceLowCents: z.number().int(),
  varianceHighCents: z.number().int(),
  appliedCreditsCents: z.number().int(),
  rentalDays: z.number().int(),
  scheduledPickupAt: z.string().nullable(),
  createdAt: z.string(),
});
export type BookingDTO = z.infer<typeof BookingDTO>;

export const JobDTO = z.object({
  id: z.string().uuid(),
  bookingId: z.string().uuid(),
  driverId: z.string().uuid().nullable(),
  status: z.nativeEnum(JobStatus),
  origin: LatLngSchema,
  destination: LatLngSchema,
  routeGeoJson: z.unknown().nullable(),
  currentLocation: LatLngSchema.nullable(),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
});
export type JobDTO = z.infer<typeof JobDTO>;

export const RequestOtpBody = z.object({
  email: z.string().email(),
  role: z.nativeEnum(UserRole).default(UserRole.CONSUMER),
  name: z.string().min(1).max(120).optional(),
  businessName: z.string().min(1).max(160).optional(),
});
export type RequestOtpBody = z.infer<typeof RequestOtpBody>;

export const VerifyOtpBody = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});
export type VerifyOtpBody = z.infer<typeof VerifyOtpBody>;

export const MeDTO = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  role: z.nativeEnum(UserRole),
  businessAccountId: z.string().uuid().nullable(),
  creditBalanceCents: z.number().int(),
});
export type MeDTO = z.infer<typeof MeDTO>;

export const CreditTxDTO = z.object({
  id: z.string().uuid(),
  kind: z.enum(['EARNED', 'SPENT', 'EXPIRED']),
  amountCents: z.number().int(),
  reason: z.string(),
  expiresAt: z.string().nullable(),
  createdAt: z.string(),
  bookingId: z.string().uuid().nullable(),
});
export type CreditTxDTO = z.infer<typeof CreditTxDTO>;
