import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../lib/db';
import { found, route } from '../lib/http';
import { requireLogin } from '../middleware/auth';
import { announce } from '../realtime';

const Body = z.object({ body: z.string().trim().min(1, 'Tin nhắn đang trống').max(1_000) });
const line = { id: true, staff: true, body: true, createdAt: true } as const;
const history = (userId: string) => db.chatLine.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 100, select: line }).then((rows) => rows.reverse());

/** Phía khách. Khách chỉ thấy tên "BookHub", không thấy email nhân viên. */
export const chat = Router();
chat.use(requireLogin());

chat.get(
  '/',
  route(async (req, res) => {
    const { userId } = req.session;
    const [lines, unread] = await Promise.all([history(userId), db.chatLine.count({ where: { userId, staff: { not: null }, seen: false } })]);
    res.json({ unread, lines: lines.map(({ staff, ...row }) => ({ ...row, mine: staff === null })) });
  }),
);

chat.post(
  '/',
  rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Bạn nhắn quá nhanh, vui lòng đợi một chút' } }),
  route(async (req, res) => {
    const { body } = Body.parse(req.body);
    const row = await db.chatLine.create({ data: { userId: req.session.userId, body }, select: line });
    announce('chat', { userId: req.session.userId }, req.session.userId);
    res.status(201).json({ id: row.id });
  }),
);

chat.post(
  '/seen',
  route(async (req, res) => {
    await db.chatLine.updateMany({ where: { userId: req.session.userId, staff: { not: null }, seen: false }, data: { seen: true } });
    res.status(204).end();
  }),
);

/** Phía nhân viên. */
export const adminChat = Router();
adminChat.use(requireLogin('content:write'));

adminChat.get(
  '/',
  route(async (_req, res) => {
    const latest = await db.chatLine.findMany({ distinct: ['userId'], orderBy: [{ userId: 'asc' }, { createdAt: 'desc' }], include: { user: { select: { name: true, email: true } } }, take: 200 });
    const unread = await db.chatLine.groupBy({ by: ['userId'], where: { staff: null, seen: false }, _count: true });
    const waiting = new Map(unread.map((row) => [row.userId, row._count]));
    res.json(latest.map(({ userId, user, body, staff, createdAt }) => ({ userId, name: user.name, email: user.email, last: body, fromStaff: staff !== null, createdAt, unread: waiting.get(userId) ?? 0 })).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
  }),
);

adminChat.get(
  '/:userId',
  route(async (req, res) => {
    const userId = req.params.userId!;
    found(await db.user.findUnique({ where: { id: userId } }), 'Không tìm thấy khách');
    await db.chatLine.updateMany({ where: { userId, staff: null, seen: false }, data: { seen: true } });
    res.json(await history(userId));
  }),
);

adminChat.post(
  '/:userId',
  route(async (req, res) => {
    const { body } = Body.parse(req.body);
    const userId = req.params.userId!;
    found(await db.user.findUnique({ where: { id: userId } }), 'Không tìm thấy khách');
    await db.chatLine.create({ data: { userId, body, staff: req.session.email } });
    announce('chat', { userId }, userId);
    res.status(201).end();
  }),
);
