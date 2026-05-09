import type { FastifyInstance } from 'fastify';
import { AppDataSource } from '../db.js';
import { Booking } from '../entities/Booking.js';
import { Job } from '../entities/Job.js';
import { User } from '../entities/User.js';
import { Item } from '../entities/Item.js';
import { StorageFacility } from '../entities/StorageFacility.js';
import { CreditTransaction } from '../entities/CreditTransaction.js';
import { StatusEvent } from '../entities/StatusEvent.js';
import {
  BOOKING_STATUS_LABEL,
  BookingStatus,
  JobStatus,
  StatusEventKind,
  UserRole,
} from '@future-aistorage/shared';
import { COMPETITORS, summarise, SEGMENT_LABEL, SEGMENT_COLOUR } from '../data/competitors.js';

const TERMINAL_BOOKING_STATUSES: BookingStatus[] = [
  BookingStatus.COMPLETED,
  BookingStatus.CANCELLED,
];
const ACTIVE_JOB_STATUSES: JobStatus[] = [
  JobStatus.ASSIGNED,
  JobStatus.ACCEPTED,
  JobStatus.ARRIVED_PICKUP,
  JobStatus.PICKED_UP,
  JobStatus.DELIVERING,
];

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function daysAgo(n: number) {
  return startOfDay(new Date(Date.now() - n * 24 * 3600 * 1000));
}

/**
 * Aggregated KPI snapshot for the operations manager dashboard.
 * Computed from the live SQLite store — fast enough for thousands of bookings.
 */
export async function adminRoutes(app: FastifyInstance) {
  app.get('/admin/stats', { preHandler: [app.authenticate] }, async (_req, reply) => {
    const ds = AppDataSource;
    const [bookings, jobs, users, items, facilities, credits, events] = await Promise.all([
      ds.getRepository(Booking).find(),
      ds.getRepository(Job).find(),
      ds.getRepository(User).find(),
      ds.getRepository(Item).find(),
      ds.getRepository(StorageFacility).find(),
      ds.getRepository(CreditTransaction).find(),
      ds.getRepository(StatusEvent).find({ order: { createdAt: 'DESC' }, take: 200 }),
    ]);

    const today = startOfDay(new Date());
    const drivers = users.filter((u) => u.role === UserRole.DRIVER);
    const activeJobs = jobs.filter((j) => ACTIVE_JOB_STATUSES.includes(j.status));
    const enRouteSet: JobStatus[] = [JobStatus.ACCEPTED, JobStatus.PICKED_UP, JobStatus.DELIVERING];
    const enRouteJobs = jobs.filter((j) => enRouteSet.includes(j.status));
    const completedTodayJobs = jobs.filter(
      (j) => j.completedAt && new Date(j.completedAt) >= today,
    );

    const activeBookings = bookings.filter((b) => !TERMINAL_BOOKING_STATUSES.includes(b.status));
    const byStatus: Record<string, number> = {};
    for (const s of Object.values(BookingStatus)) byStatus[s] = 0;
    for (const b of bookings) byStatus[b.status] = (byStatus[b.status] ?? 0) + 1;

    const last7 = Array.from({ length: 7 }, (_, i) => {
      const start = daysAgo(6 - i);
      const end = new Date(start.getTime() + 24 * 3600 * 1000);
      const dayBookings = bookings.filter(
        (b) => b.createdAt >= start && b.createdAt < end,
      );
      const dayRevenueCents = dayBookings.reduce((s, b) => s + b.finalPriceCents, 0);
      return {
        date: start.toISOString().slice(0, 10),
        bookings: dayBookings.length,
        revenueCents: dayRevenueCents,
      };
    });

    const todayBookings = bookings.filter((b) => b.createdAt >= today);
    const todayRevenueCents = todayBookings.reduce((s, b) => s + b.finalPriceCents, 0);
    const last7RevenueCents = last7.reduce((s, d) => s + d.revenueCents, 0);
    const last30Bookings = bookings.filter((b) => b.createdAt >= daysAgo(30));
    const last30RevenueCents = last30Bookings.reduce((s, b) => s + b.finalPriceCents, 0);

    const facilityStats = facilities.map((f) => {
      const facBookings = bookings.filter((b) => b.facilityId === f.id);
      const facRevenue = facBookings.reduce((s, b) => s + b.finalPriceCents, 0);
      const usedM3 = Math.max(0, f.capacityM3 - f.availableM3);
      const utilisationPct = f.capacityM3 > 0 ? (usedM3 / f.capacityM3) * 100 : 0;
      return {
        id: f.id,
        name: f.name,
        country: f.country,
        capacityM3: f.capacityM3,
        availableM3: f.availableM3,
        utilisationPct: Number(utilisationPct.toFixed(1)),
        bookings: facBookings.length,
        revenueCents: facRevenue,
      };
    });
    const totalCapacity = facilities.reduce((s, f) => s + f.capacityM3, 0);
    const totalAvailable = facilities.reduce((s, f) => s + f.availableM3, 0);
    const totalUsed = totalCapacity - totalAvailable;

    const totalCreditsEarned = credits
      .filter((c) => c.kind === 'EARNED')
      .reduce((s, c) => s + c.amountCents, 0);
    const totalCreditsSpent = credits
      .filter((c) => c.kind === 'SPENT')
      .reduce((s, c) => s + c.amountCents, 0);
    const totalCreditsExpired = credits
      .filter((c) => c.kind === 'EXPIRED')
      .reduce((s, c) => s + c.amountCents, 0);
    const outstandingCredits = Math.max(
      0,
      totalCreditsEarned - totalCreditsSpent - totalCreditsExpired,
    );
    const earnedBookings = credits.filter((c) => c.kind === 'EARNED' && c.bookingId);
    const avgEarnedPerBookingCents =
      earnedBookings.length > 0 ? totalCreditsEarned / earnedBookings.length : 0;

    const exceptionsToday = events.filter(
      (e) => e.kind === StatusEventKind.EXCEPTION && e.createdAt >= today,
    ).length;
    const exceptionsLast7 = events.filter(
      (e) => e.kind === StatusEventKind.EXCEPTION && e.createdAt >= daysAgo(7),
    ).length;

    const recentEvents = events.slice(0, 12).map((e) => ({
      id: e.id,
      kind: e.kind,
      message: e.message,
      bookingId: e.bookingId,
      jobId: e.jobId,
      createdAt: e.createdAt.toISOString(),
    }));

    const sgFacilities = facilityStats.filter((f) => f.country === 'SG').length;
    const myFacilities = facilityStats.filter((f) => f.country === 'MY').length;

    return reply.send({
      generatedAt: new Date().toISOString(),
      fleet: {
        totalDrivers: drivers.length,
        activeJobs: activeJobs.length,
        enRouteJobs: enRouteJobs.length,
        idleDrivers: Math.max(0, drivers.length - activeJobs.length),
        completedToday: completedTodayJobs.length,
      },
      bookings: {
        total: bookings.length,
        activeCount: activeBookings.length,
        completedCount: bookings.filter((b) => b.status === BookingStatus.COMPLETED).length,
        cancelledCount: bookings.filter((b) => b.status === BookingStatus.CANCELLED).length,
        todayCount: todayBookings.length,
        byStatus: Object.fromEntries(
          Object.entries(byStatus).map(([k, v]) => [k, { count: v, label: BOOKING_STATUS_LABEL[k as BookingStatus] }]),
        ),
        last7Days: last7,
      },
      revenue: {
        todayCents: todayRevenueCents,
        last7DaysCents: last7RevenueCents,
        last30DaysCents: last30RevenueCents,
        avgPerBookingCents:
          bookings.length > 0
            ? Math.round(bookings.reduce((s, b) => s + b.finalPriceCents, 0) / bookings.length)
            : 0,
      },
      storage: {
        totalCapacityM3: Number(totalCapacity.toFixed(1)),
        totalAvailableM3: Number(totalAvailable.toFixed(1)),
        totalUsedM3: Number(totalUsed.toFixed(1)),
        utilisationPct:
          totalCapacity > 0 ? Number(((totalUsed / totalCapacity) * 100).toFixed(1)) : 0,
        itemsStored: items.length,
        facilities: facilityStats,
        sgFacilities,
        myFacilities,
      },
      credits: {
        totalEarnedCents: totalCreditsEarned,
        totalSpentCents: totalCreditsSpent,
        outstandingCents: outstandingCredits,
        avgEarnedPerBookingCents: Math.round(avgEarnedPerBookingCents),
      },
      exceptions: {
        todayCount: exceptionsToday,
        last7DaysCount: exceptionsLast7,
      },
      recentEvents,
    });
  });

  /**
   * Cited inventory of SG storage / 3PL operators used by the
   * "Competitor landscape" tab in the manager dashboard.
   *  - `entries`     full operator list (brand + outlets)
   *  - `summary`     per-segment counts (brands, outlets) for KPI strip
   *  - `segments`    label + colour per segment for legend / filters
   */
  app.get('/admin/competitors', { preHandler: [app.authenticate] }, async (_req, reply) => {
    const summary = summarise();
    return reply.send({
      generatedAt: new Date().toISOString(),
      entries: COMPETITORS,
      summary,
      segments: Object.entries(SEGMENT_LABEL).map(([id, label]) => ({
        id,
        label,
        colour: SEGMENT_COLOUR[id as keyof typeof SEGMENT_COLOUR],
      })),
    });
  });
}
