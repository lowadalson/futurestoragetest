import type { FastifyInstance } from 'fastify';
import { writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { extname, join } from 'node:path';
import { CreateItemBody } from '@future-aistorage/shared';
import { AppDataSource } from '../db.js';
import { Item } from '../entities/Item.js';

const UPLOAD_DIR = join(process.cwd(), 'uploads');

export async function itemRoutes(app: FastifyInstance) {
  app.get('/items', { preHandler: [app.authenticate] }, async (req, reply) => {
    const sub = (req.user as { sub: string }).sub;
    const items = await AppDataSource.getRepository(Item).find({
      where: { ownerId: sub },
      order: { createdAt: 'DESC' },
    });
    return reply.send({ items: items.map(serialize) });
  });

  app.post('/items', { preHandler: [app.authenticate] }, async (req, reply) => {
    const sub = (req.user as { sub: string }).sub;
    const body = CreateItemBody.parse(req.body);
    const repo = AppDataSource.getRepository(Item);
    const item = repo.create({
      ownerId: sub,
      name: body.name,
      photoUrl: body.photoUrl ?? null,
      declaredValueCents: body.declaredValueCents,
      widthCm: body.dims.widthCm,
      heightCm: body.dims.heightCm,
      depthCm: body.dims.depthCm,
      weightKg: body.dims.weightKg,
      fragile: body.dims.fragile ? 1 : 0,
      measureConfidence: body.measureConfidence,
    });
    const saved = await repo.save(item);
    return reply.send({ item: serialize(saved) });
  });

  app.post('/items/upload', { preHandler: [app.authenticate] }, async (req, reply) => {
    const data = await req.file();
    if (!data) return reply.code(400).send({ error: 'No file uploaded' });
    await mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `${randomUUID()}${extname(data.filename) || '.png'}`;
    const buf = await data.toBuffer();
    await writeFile(join(UPLOAD_DIR, filename), buf);
    const url = `${req.protocol}://${req.headers.host}/uploads/${filename}`;
    return reply.send({ url });
  });
}

function serialize(it: Item) {
  return {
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
  };
}
