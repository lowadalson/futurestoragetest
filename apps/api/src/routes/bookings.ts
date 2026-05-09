import type { FastifyInstance } from 'fastify';
import {
  BookingStatus,
  ConfirmBookingBody,
  QuoteBody,
} from '@future-aistorage/shared';
import { AppDataSource } from '../db.js';
import { Booking } from '../entities/Booking.js';
import { Job } from '../entities/Job.js';
import { StatusEvent } from '../entities/StatusEvent.js';
import { User } from '../entities/User.js';
import {
  confirmBooking,
  dispatchPickupJob,
  quoteBooking,
  transitionBooking,
} from '../services/bookings.js';

export async function bookingRoutes(app: FastifyInstance) {
  app.post('/bookings/quote', { preHandler: [app.authenticate] }, async (req, reply) => {
    const body = QuoteBody.parse(req.body);
    const out = await quoteBooking(body);
    return reply.send({
      ...out.quote,
      facility: {
        id: out.facility.id,
        name: out.facility.name,
        country: out.facility.country,
        address: out.facility.address,
        location: { lat: out.facility.lat, lng: out.facility.lng },
        capacityM3: out.facility.capacityM3,
        availableM3: out.facility.availableM3,
      },
    });
  });

  app.post('/bookings', { preHandler: [app.authenticate] }, async (req, reply) => {
    const sub = (req.user as { sub: string }).sub;
    const user = await AppDataSource.getRepository(User).findOneOrFail({ where: { id: sub } });
    const body = ConfirmBookingBody.parse(req.body);
    const booking = await confirmBooking(user, body);
    setTimeout(() => {
      void dispatchPickupJob(app.io, app.logistics, booking.id).catch((e) => app.log.error(e));
    }, 800);
    return reply.send({ booking: serialize(booking) });
  });

  app.get('/bookings', { preHandler: [app.authenticate] }, async (req, reply) => {
    const sub = (req.user as { sub: string }).sub;
    const bookings = await AppDataSource.getRepository(Booking).find({
      where: { ownerId: sub },
      order: { createdAt: 'DESC' },
    });
    return reply.send({ bookings: bookings.map(serialize) });
  });

  app.get('/bookings/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const booking = await AppDataSource.getRepository(Booking).findOneOrFail({ where: { id } });
    const events = await AppDataSource.getRepository(StatusEvent).find({
      where: { bookingId: id },
      order: { createdAt: 'ASC' },
    });
    const jobs = await AppDataSource.getRepository(Job).find({ where: { bookingId: id } });
    return reply.send({
      booking: serialize(booking),
      events: events.map((e) => ({
        id: e.id,
        kind: e.kind,
        message: e.message,
        jobId: e.jobId,
        createdAt: e.createdAt.toISOString(),
      })),
      jobs: jobs.map((j) => ({
        id: j.id,
        bookingId: j.bookingId,
        status: j.status,
        kind: j.kind,
        origin: { lat: j.originLat, lng: j.originLng },
        destination: { lat: j.destinationLat, lng: j.destinationLng },
        currentLocation:
          j.currentLat != null && j.currentLng != null ? { lat: j.currentLat, lng: j.currentLng } : null,
        routeGeoJson: j.routeGeoJson ? JSON.parse(j.routeGeoJson) : null,
      })),
    });
  });

  app.post('/bookings/:id/cancel', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const b = await transitionBooking(app.io, id, BookingStatus.CANCELLED, 'Cancelled by owner');
    return reply.send({ booking: serialize(b) });
  });

  app.post('/bookings/:id/retrieve', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = (req.params as { id: string }).id;
    await transitionBooking(app.io, id, BookingStatus.RETRIEVAL_REQUESTED, 'Retrieval requested');
    await transitionBooking(app.io, id, BookingStatus.EN_ROUTE_DELIVERY, 'Driver en route to deliver');
    const booking = await AppDataSource.getRepository(Booking).findOneOrFail({ where: { id } });
    setTimeout(() => {
      void dispatchPickupJob(app.io, app.logistics, booking.id).catch((e) => app.log.error(e));
    }, 800);
    return reply.send({ ok: true });
  });
}

function serialize(b: Booking) {
  return {
    id: b.id,
    ownerUserId: b.ownerId,
    status: b.status,
    pickup: { lat: b.pickupLat, lng: b.pickupLng },
    pickupAddress: b.pickupAddress,
    facility: {
      id: b.facility.id,
      name: b.facility.name,
      country: b.facility.country,
      address: b.facility.address,
      location: { lat: b.facility.lat, lng: b.facility.lng },
      capacityM3: b.facility.capacityM3,
      availableM3: b.facility.availableM3,
    },
    items: b.items.map((it) => ({
      id: it.id,
      ownerUserId: it.ownerId,
      name: it.name,
      photoUrl: it.photoUrl,
      declaredValueCents: it.declaredValueCents,
      dims: {
        widthCm: it.widthCm,
        heightCm: it.heightCm,
        depthCm: it.depthCm,
        weightKg: it.weightKg,
        fragile: !!it.fragile,
      },
      measureConfidence: it.measureConfidence,
      createdAt: it.createdAt.toISOString(),
    })),
    basePriceCents: b.basePriceCents,
    packagingCents: b.packagingCents,
    transportCents: b.transportCents,
    dispatchFeeCents: b.dispatchFeeCents,
    finalPriceCents: b.finalPriceCents,
    varianceLowCents: b.varianceLowCents,
    varianceHighCents: b.varianceHighCents,
    appliedCreditsCents: b.appliedCreditsCents,
    rentalDays: b.rentalDays,
    scheduledPickupAt: b.scheduledPickupAt,
    createdAt: b.createdAt.toISOString(),
  };
}
