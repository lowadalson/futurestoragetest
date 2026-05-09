import 'fastify';
import type { Server as IOServer } from 'socket.io';
import type { LogisticsAdapter } from '@future-aistorage/logistics-adapter';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (req: import('fastify').FastifyRequest, reply: import('fastify').FastifyReply) => Promise<void>;
    io: IOServer;
    logistics: LogisticsAdapter;
  }
  interface FastifyRequest {
    user: { sub: string; role: string; email: string };
  }
}
