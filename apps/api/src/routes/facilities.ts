import type { FastifyInstance } from 'fastify';
import { AppDataSource } from '../db.js';
import { StorageFacility } from '../entities/StorageFacility.js';
import { Country } from '@future-aistorage/shared';

export async function facilityRoutes(app: FastifyInstance) {
  app.get('/facilities', async (req, reply) => {
    const q = req.query as { country?: string };
    const repo = AppDataSource.getRepository(StorageFacility);
    const where = q.country ? { country: q.country as Country } : {};
    const facilities = await repo.find({ where });
    return reply.send({
      facilities: facilities.map((f) => ({
        id: f.id,
        name: f.name,
        country: f.country,
        address: f.address,
        location: { lat: f.lat, lng: f.lng },
        capacityM3: f.capacityM3,
        availableM3: f.availableM3,
      })),
    });
  });
}
