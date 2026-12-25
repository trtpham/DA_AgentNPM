import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../lib/config';
import { db } from '../lib/db';
import { found, route } from '../lib/http';
import { announce } from '../realtime';

/** Đường dẫn dành riêng cho worker; nginx không chuyển tiếp /internal ra ngoài. */
export const internal = Router();

internal.use((req, res, next) => {
  const token = Buffer.from(String(req.headers['x-worker-token'] ?? ''));
  const expected = Buffer.from(config.WORKER_TOKEN);
  if (token.length !== expected.length || !timingSafeEqual(token, expected)) return void res.status(403).json({ error: 'Không được phép' });
  next();
});

internal.get(
  '/orders/:id',
  route(async (req, res) => {
    const order = await db.order.findUnique({ where: { id: req.params.id }, include: { lines: true, user: { select: { name: true, email: true } } } });
    res.json(found(order, 'Không tìm thấy đơn hàng'));
  }),
);

internal.post(
  '/orders/:id/invoice-ready',
  route(async (req, res) => {
    const order = await db.order.update({ where: { id: req.params.id }, data: { hasInvoice: true } });
    announce('order:invoice', { id: order.id, code: order.code }, order.userId);
    res.status(204).end();
  }),
);

internal.post(
  '/books/:id/cover-ready',
  route(async (req, res) => {
    const { version } = z.object({ version: z.number().int().positive() }).parse(req.body);
    await db.book.updateMany({ where: { id: req.params.id, coverVersion: { lt: version } }, data: { coverVersion: version } });
    res.status(204).end();
  }),
);

internal.get('/low-stock', route(async (_req, res) => res.json(await db.book.findMany({ where: { active: true, stock: { lte: 5 } }, select: { title: true, stock: true }, orderBy: { stock: 'asc' } }))));
