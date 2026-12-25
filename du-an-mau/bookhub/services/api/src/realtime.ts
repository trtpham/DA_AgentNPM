import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { logger } from './lib/logger';
import { readSession } from './middleware/auth';

let io: Server | undefined;

/** Khách chỉ nhận tin về đơn của mình; nhân viên nhận mọi tin. */
export function attachRealtime(http: HttpServer) {
  io = new Server(http, { path: '/socket.io' });
  io.use((socket, next) => {
    try {
      const session = readSession(String(socket.handshake.auth.token));
      socket.join(`user:${session.userId}`);
      if (session.role !== 'CUSTOMER') socket.join('staff');
      next();
    } catch {
      next(new Error('Bạn chưa đăng nhập'));
    }
  });
  io.on('connection', (socket) => logger.debug('socket connected', { id: socket.id }));
}

export function announce(event: string, payload: object, userId?: string) {
  io?.to('staff').emit(event, payload);
  if (userId) io?.to(`user:${userId}`).emit(event, payload);
}
