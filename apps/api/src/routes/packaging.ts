import type { FastifyInstance } from 'fastify';
import { listPackagingOptions } from '../services/packaging.js';

export async function packagingRoutes(app: FastifyInstance) {
  app.get('/packaging', async (_req, reply) => {
    const opts = await listPackagingOptions();
    return reply.send({ options: opts });
  });
}
