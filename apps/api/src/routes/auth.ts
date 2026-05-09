import type { FastifyInstance } from 'fastify';
import { RequestOtpBody, VerifyOtpBody } from '@future-aistorage/shared';
import { requestOtp, verifyOtp } from '../services/auth.js';
import { AppDataSource } from '../db.js';
import { User } from '../entities/User.js';
import { getBalance } from '../services/credits.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/request-otp', async (req, reply) => {
    const body = RequestOtpBody.parse(req.body);
    const out = await requestOtp(body);
    return reply.send(out);
  });

  app.post('/auth/verify-otp', async (req, reply) => {
    const body = VerifyOtpBody.parse(req.body);
    const user = await verifyOtp(body.email, body.otp);
    const token = await reply.jwtSign(
      { sub: user.id, role: user.role, email: user.email },
      { expiresIn: '7d' },
    );
    return reply.send({ token });
  });

  app.get('/auth/me', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = (req.user as { sub: string }).sub;
    const user = await AppDataSource.getRepository(User).findOneOrFail({ where: { id } });
    const balance = await getBalance(user);
    return reply.send({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      businessAccountId: user.businessAccountId,
      creditBalanceCents: balance,
    });
  });
}
