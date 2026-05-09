import type { FastifyInstance } from 'fastify';
import { AppDataSource } from '../db.js';
import { User } from '../entities/User.js';
import { getBalance, listTransactions } from '../services/credits.js';

export async function creditRoutes(app: FastifyInstance) {
  app.get('/credits', { preHandler: [app.authenticate] }, async (req, reply) => {
    const sub = (req.user as { sub: string }).sub;
    const user = await AppDataSource.getRepository(User).findOneOrFail({ where: { id: sub } });
    const balance = await getBalance(user);
    const txs = await listTransactions(user);
    return reply.send({
      balanceCents: balance,
      transactions: txs.map((t) => ({
        id: t.id,
        kind: t.kind,
        amountCents: t.amountCents,
        reason: t.reason,
        bookingId: t.bookingId,
        expiresAt: t.expiresAt,
        createdAt: t.createdAt.toISOString(),
      })),
    });
  });
}
