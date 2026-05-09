import type { FastifyInstance } from 'fastify';
import { AppDataSource } from '../db.js';
import { Job } from '../entities/Job.js';
import { IsNull } from 'typeorm';
import { JobStatus, WS_EVENTS, WS_ROOMS } from '@future-aistorage/shared';

export async function jobRoutes(app: FastifyInstance) {
  app.get('/jobs', { preHandler: [app.authenticate] }, async (_req, reply) => {
    const jobs = await AppDataSource.getRepository(Job).find({
      order: { createdAt: 'DESC' },
      take: 100,
    });
    return reply.send({
      jobs: jobs.map((j) => ({
        id: j.id,
        bookingId: j.bookingId,
        status: j.status,
        kind: j.kind,
        origin: { lat: j.originLat, lng: j.originLng },
        destination: { lat: j.destinationLat, lng: j.destinationLng },
        currentLocation:
          j.currentLat != null && j.currentLng != null ? { lat: j.currentLat, lng: j.currentLng } : null,
      })),
    });
  });

  // Driver PWA endpoints
  app.get('/jobs/assigned', { preHandler: [app.authenticate] }, async (req, reply) => {
    const sub = (req.user as { sub: string }).sub;
    const jobs = await AppDataSource.getRepository(Job).find({
      where: [{ driverId: sub }, { driverId: IsNull() }],
      order: { createdAt: 'DESC' },
      take: 20,
    });
    return reply.send({ jobs });
  });

  app.post('/jobs/:id/status', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const body = req.body as { status: JobStatus };
    const job = await AppDataSource.getRepository(Job).findOneOrFail({ where: { id } });
    job.status = body.status;
    if (body.status === JobStatus.COMPLETED) job.completedAt = new Date().toISOString();
    await AppDataSource.getRepository(Job).save(job);
    app.io.to(WS_ROOMS.booking(job.bookingId)).emit(WS_EVENTS.JOB_STATUS, {
      jobId: id,
      bookingId: job.bookingId,
      status: body.status,
      at: new Date().toISOString(),
    });
    return reply.send({ ok: true });
  });

  app.post('/jobs/:id/gps', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const body = req.body as { lat: number; lng: number; bearing?: number };
    const job = await AppDataSource.getRepository(Job).findOneOrFail({ where: { id } });
    job.currentLat = body.lat;
    job.currentLng = body.lng;
    await AppDataSource.getRepository(Job).save(job);
    app.io.to(WS_ROOMS.booking(job.bookingId)).emit(WS_EVENTS.JOB_GPS, {
      jobId: id,
      bookingId: job.bookingId,
      location: { lat: body.lat, lng: body.lng },
      bearing: body.bearing,
      at: new Date().toISOString(),
    });
    return reply.send({ ok: true });
  });
}
