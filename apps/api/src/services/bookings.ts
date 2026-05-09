import { AppDataSource } from '../db.js';
import { Booking } from '../entities/Booking.js';
import { Item } from '../entities/Item.js';
import { Job } from '../entities/Job.js';
import { StatusEvent } from '../entities/StatusEvent.js';
import { StorageFacility } from '../entities/StorageFacility.js';
import { User } from '../entities/User.js';
import {
  BOOKING_STATUS_LABEL,
  BookingStatus,
  JobKind,
  JobStatus,
  StatusEventKind,
  WS_EVENTS,
  WS_ROOMS,
  canTransition,
  isInSgMy,
  type ConfirmBookingBody,
  type LatLng,
  type QuoteBody,
} from '@future-aistorage/shared';
import { quote as priceQuote, recommendPackaging, reconcile, applyCredits } from '@future-aistorage/pricing';
import { listPackagingOptions } from './packaging.js';
import { earnCredit, getBalance, spendCredit } from './credits.js';
import type { Server as IOServer } from 'socket.io';
import type { LogisticsAdapter } from '@future-aistorage/logistics-adapter';
import { In } from 'typeorm';

export async function quoteBooking(body: QuoteBody) {
  const items = await AppDataSource.getRepository(Item).findBy({ id: In(body.itemIds) });
  if (items.length === 0) throw new Error('No items found');
  const facility = await AppDataSource.getRepository(StorageFacility).findOneOrFail({
    where: { id: body.facilityId },
  });
  const geo = isInSgMy(body.pickup);
  if (!geo.inside) throw new Error('Pickup is outside SG/MY service area');
  const opts = await listPackagingOptions();
  const q = priceQuote({
    items: items.map((it) => ({
      dims: {
        widthCm: it.widthCm,
        heightCm: it.heightCm,
        depthCm: it.depthCm,
        weightKg: it.weightKg,
        fragile: !!it.fragile,
      },
    })),
    pickup: body.pickup,
    facilityLocation: { lat: facility.lat, lng: facility.lng },
    rentalDays: body.rentalDays,
    packagingOptions: opts.map((o) => ({
      code: o.code,
      name: o.name,
      widthCm: o.widthCm,
      heightCm: o.heightCm,
      depthCm: o.depthCm,
      maxLoadKg: o.maxLoadKg,
      priceCents: o.priceCents,
    })),
  });
  return { quote: q, facility, items };
}

export async function confirmBooking(user: User, body: ConfirmBookingBody) {
  const items = await AppDataSource.getRepository(Item).findBy({ id: In(body.itemIds) });
  const facility = await AppDataSource.getRepository(StorageFacility).findOneOrFail({
    where: { id: body.facilityId },
  });
  const opts = await listPackagingOptions();
  const q = priceQuote({
    items: items.map((it) => ({
      dims: {
        widthCm: it.widthCm,
        heightCm: it.heightCm,
        depthCm: it.depthCm,
        weightKg: it.weightKg,
        fragile: !!it.fragile,
      },
    })),
    pickup: body.pickup,
    facilityLocation: { lat: facility.lat, lng: facility.lng },
    rentalDays: body.rentalDays,
    packaging: body.packagingCode ? opts.find((o) => o.code === body.packagingCode) ?? null : null,
    packagingOptions: opts,
  });

  const balance = await getBalance(user);
  const { chargedCents, appliedCreditsCents } = applyCredits({
    totalCents: q.totalCents,
    availableCreditsCents: balance,
  });
  if (appliedCreditsCents > 0) {
    await spendCredit({
      user,
      amountCents: appliedCreditsCents,
      reason: 'Applied to new booking',
    });
  }

  const repo = AppDataSource.getRepository(Booking);
  const booking = repo.create({
    ownerId: user.id,
    status: BookingStatus.CONFIRMED,
    items,
    facility,
    facilityId: facility.id,
    pickupLat: body.pickup.lat,
    pickupLng: body.pickup.lng,
    pickupAddress: body.pickupAddress,
    rentalDays: body.rentalDays,
    basePriceCents: q.basePriceCents,
    packagingCents: q.packagingCents,
    transportCents: q.transportCents,
    dispatchFeeCents: q.dispatchFeeCents,
    finalPriceCents: chargedCents,
    varianceLowCents: q.varianceLowCents,
    varianceHighCents: q.varianceHighCents,
    appliedCreditsCents,
    packagingCode: q.recommendedPackaging?.code ?? null,
    scheduledPickupAt: body.scheduledPickupAt ?? new Date(Date.now() + 30 * 60_000).toISOString(),
  });
  const saved = await repo.save(booking);
  await logEvent(saved.id, StatusEventKind.BOOKING_CREATED, 'Booking confirmed');
  return saved;
}

export async function transitionBooking(
  io: IOServer,
  bookingId: string,
  to: BookingStatus,
  message?: string,
) {
  const repo = AppDataSource.getRepository(Booking);
  const booking = await repo.findOneOrFail({ where: { id: bookingId } });
  if (!canTransition(booking.status, to)) {
    throw new Error(`Illegal transition ${booking.status} -> ${to}`);
  }
  booking.status = to;
  await repo.save(booking);
  await logEvent(bookingId, StatusEventKind.BOOKING_STATUS_CHANGED, message ?? BOOKING_STATUS_LABEL[to]);
  io.to(WS_ROOMS.booking(bookingId))
    .to(WS_ROOMS.admin)
    .emit(WS_EVENTS.BOOKING_STATUS, {
      bookingId,
      status: to,
      at: new Date().toISOString(),
      message,
    });
  return booking;
}

export async function dispatchPickupJob(
  io: IOServer,
  logistics: LogisticsAdapter,
  bookingId: string,
) {
  const bookings = AppDataSource.getRepository(Booking);
  const jobs = AppDataSource.getRepository(Job);
  const booking = await bookings.findOneOrFail({ where: { id: bookingId } });
  const origin: LatLng = { lat: booking.pickupLat, lng: booking.pickupLng };
  const destination: LatLng = { lat: booking.facility.lat, lng: booking.facility.lng };

  const job = jobs.create({
    bookingId,
    kind: JobKind.PICKUP_TO_FACILITY,
    status: JobStatus.ASSIGNED,
    originLat: origin.lat,
    originLng: origin.lng,
    destinationLat: destination.lat,
    destinationLng: destination.lng,
    startedAt: new Date().toISOString(),
  });
  const saved = await jobs.save(job);

  await transitionBooking(io, bookingId, BookingStatus.SCHEDULED, 'Pickup scheduled');
  await transitionBooking(io, bookingId, BookingStatus.DRIVER_ASSIGNED, 'EV driver assigned');
  await transitionBooking(io, bookingId, BookingStatus.EN_ROUTE_PICKUP, 'Driver en route');

  await logistics.dispatch({ jobId: saved.id, bookingId, origin, destination });
  await logEvent(bookingId, StatusEventKind.JOB_DISPATCHED, 'Driver dispatched', saved.id);
  return saved;
}

/** Called when the simulator (or any adapter) signals the job completed. */
export async function onJobCompleted(io: IOServer, bookingId: string, jobId: string) {
  const bookings = AppDataSource.getRepository(Booking);
  const jobs = AppDataSource.getRepository(Job);
  const job = await jobs.findOne({ where: { id: jobId } });
  if (!job) return;
  job.status = JobStatus.COMPLETED;
  job.completedAt = new Date().toISOString();
  await jobs.save(job);

  const booking = await bookings.findOneOrFail({ where: { id: bookingId } });
  if (booking.status === BookingStatus.EN_ROUTE_PICKUP || booking.status === BookingStatus.AT_PICKUP) {
    await transitionBooking(io, bookingId, BookingStatus.AT_PICKUP, 'Driver arrived');
    await transitionBooking(io, bookingId, BookingStatus.ITEM_VERIFIED, 'Item verified');
    await transitionBooking(io, bookingId, BookingStatus.IN_TRANSIT_FACILITY, 'In transit to facility');
    await transitionBooking(io, bookingId, BookingStatus.AT_FACILITY, 'Arrived at facility');
    await transitionBooking(io, bookingId, BookingStatus.STORED, 'Safely stored');
    await reconcileAndCredit(booking.id);
  } else if (
    booking.status === BookingStatus.EN_ROUTE_DELIVERY ||
    booking.status === BookingStatus.RETRIEVAL_REQUESTED
  ) {
    await transitionBooking(io, bookingId, BookingStatus.DELIVERED, 'Delivered to you');
    await transitionBooking(io, bookingId, BookingStatus.COMPLETED, 'Completed');
  }
}

export async function reconcileAndCredit(bookingId: string) {
  const bookings = AppDataSource.getRepository(Booking);
  const users = AppDataSource.getRepository(User);
  const booking = await bookings.findOneOrFail({ where: { id: bookingId } });
  const user = await users.findOneOrFail({ where: { id: booking.ownerId } });
  const actualVolumeM3 = booking.items.reduce(
    (s, it) => s + (it.widthCm * it.heightCm * it.depthCm) / 1_000_000,
    0,
  );
  const r = reconcile({
    quotedTotalCents:
      booking.basePriceCents + booking.packagingCents + booking.transportCents + booking.dispatchFeeCents,
    actualVolumeM3: actualVolumeM3 * 0.85, // simulate 15% better consolidation
    quotedVolumeM3: actualVolumeM3,
    actualDistanceKm: 1,
    quotedDistanceKm: 1,
    rentalDays: booking.rentalDays,
    facilityUtilisationPct: 30,
  });
  if (r.creditEarnedCents > 0) {
    await earnCredit({
      user,
      amountCents: r.creditEarnedCents,
      reason: r.reason,
      bookingId: booking.id,
    });
  }
  return r;
}

export async function logEvent(
  bookingId: string | null,
  kind: StatusEventKind,
  message?: string,
  jobId?: string,
  payload?: unknown,
) {
  const repo = AppDataSource.getRepository(StatusEvent);
  await repo.save(
    repo.create({
      bookingId,
      kind,
      message: message ?? null,
      jobId: jobId ?? null,
      payloadJson: payload ? JSON.stringify(payload) : null,
    }),
  );
}
