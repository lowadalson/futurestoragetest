import 'reflect-metadata';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import fStatic from '@fastify/static';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { Server as IOServer } from 'socket.io';
import { env } from './env.js';
import { initDb, AppDataSource } from './db.js';
import { authRoutes } from './routes/auth.js';
import { itemRoutes } from './routes/items.js';
import { facilityRoutes } from './routes/facilities.js';
import { bookingRoutes } from './routes/bookings.js';
import { jobRoutes } from './routes/jobs.js';
import { creditRoutes } from './routes/credits.js';
import { packagingRoutes } from './routes/packaging.js';
import { adminRoutes } from './routes/admin.js';
import { createLogistics } from '@future-aistorage/logistics-adapter';
import { Job } from './entities/Job.js';
import { onJobCompleted } from './services/bookings.js';
import { JobStatus, WS_EVENTS, WS_ROOMS } from '@future-aistorage/shared';
import { listPackagingOptions } from './services/packaging.js';
import { ZodError } from 'zod';

async function main() {
  await initDb();
  await listPackagingOptions();

  const app = Fastify({ logger: { level: 'info' } });
  await app.register(cors, { origin: true, credentials: true });
  await app.register(jwt, { secret: env.jwtSecret });
  await app.register(multipart, { limits: { fileSize: 12 * 1024 * 1024 } });

  const uploadDir = join(process.cwd(), 'uploads');
  await mkdir(uploadDir, { recursive: true });
  await app.register(fStatic, { root: uploadDir, prefix: '/uploads/' });

  app.decorate('authenticate', async function (req, reply) {
    try {
      await req.jwtVerify();
    } catch (e) {
      reply.code(401).send({ error: 'Unauthorized' });
    }
  });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({ error: 'ValidationError', issues: err.issues });
    }
    app.log.error(err);
    const e = err as { statusCode?: number; message?: string };
    reply.code(e.statusCode ?? 500).send({ error: e.message ?? 'Internal error' });
  });

  app.get('/health', async () => ({ ok: true, ts: new Date().toISOString() }));

  await app.register(authRoutes);
  await app.register(itemRoutes);
  await app.register(facilityRoutes);
  await app.register(bookingRoutes);
  await app.register(jobRoutes);
  await app.register(creditRoutes);
  await app.register(packagingRoutes);
  await app.register(adminRoutes);

  const httpServer = app.server;
  const io = new IOServer(httpServer, {
    cors: { origin: true, credentials: true },
    transports: ['websocket', 'polling'],
  });
  app.decorate('io', io);

  io.on('connection', (socket) => {
    socket.on('subscribe', ({ room }: { room: string }) => {
      if (typeof room === 'string') socket.join(room);
    });
  });

  const logistics = createLogistics(env.logisticsMode, {
    tickMs: env.simulatorTickMs,
    osrmUrl: env.osrmUrl,
  });
  app.decorate('logistics', logistics);

  logistics.onUpdate(async (u) => {
    if (u.location) {
      const repo = AppDataSource.getRepository(Job);
      const job = await repo.findOne({ where: { id: u.jobId } });
      if (job) {
        job.currentLat = u.location.lat;
        job.currentLng = u.location.lng;
        if (u.routeGeoJson) job.routeGeoJson = JSON.stringify(u.routeGeoJson);
        if (u.status) job.status = u.status;
        await repo.save(job);
      }
      io.to(WS_ROOMS.booking(u.bookingId)).to(WS_ROOMS.admin).emit(WS_EVENTS.JOB_GPS, {
        jobId: u.jobId,
        bookingId: u.bookingId,
        location: u.location,
        bearing: u.bearing,
        at: u.at,
      });
    }
    if (u.status) {
      io.to(WS_ROOMS.booking(u.bookingId)).to(WS_ROOMS.admin).emit(WS_EVENTS.JOB_STATUS, {
        jobId: u.jobId,
        bookingId: u.bookingId,
        status: u.status,
        at: u.at,
      });
      if (u.status === JobStatus.COMPLETED) {
        await onJobCompleted(io, u.bookingId, u.jobId);
      }
    }
  });

  await app.listen({ port: env.port, host: env.host });
  app.log.info(`API ready @ ${env.publicUrl}  (logistics: ${env.logisticsMode})`);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
