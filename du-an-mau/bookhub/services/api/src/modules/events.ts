import { slugify } from '@bookhub/shared';
import type { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { notify } from '../lib/notify';
import { requireLogin } from '../middleware/auth';
import { bookCard } from './books';

const include = { book: { include: { category: true } } } satisfies Prisma.EventInclude;
type Full = Prisma.EventGetPayload<{ include: typeof include }>;

export const eventCard = ({ book, body: _body, published: _published, createdAt: _createdAt, bookId: _bookId, ...event }: Full) => ({ ...event, left: event.seats - event.taken, book: book?.active ? bookCard(book) : null });

export const upcomingEvents = (take?: number, where: Prisma.EventWhereInput = {}) => db.event.findMany({ where: { published: true, startsAt: { gt: new Date() }, ...where }, include, orderBy: { startsAt: 'asc' }, take });

export const events = Router();

events.get(
  '/',
  route(async (_req, res) => {
    const [upcoming, past] = await Promise.all([upcomingEvents(), db.event.findMany({ where: { published: true, startsAt: { lte: new Date() } }, include, orderBy: { startsAt: 'desc' }, take: 6 })]);
    res.json({ upcoming: upcoming.map(eventCard), past: past.map(eventCard) });
  }),
);

events.get(
  '/mine',
  requireLogin(),
  route(async (req, res) => {
    const rows = await db.eventSeat.findMany({ where: { userId: req.session.userId }, include: { event: { include } }, orderBy: { event: { startsAt: 'desc' } } });
    res.json(rows.map(({ guests, event }) => ({ ...eventCard(event), guests })));
  }),
);

events.get(
  '/:slug',
  route(async (req, res) => {
    const event = found(await db.event.findFirst({ where: { slug: req.params.slug, published: true }, include }), 'Không tìm thấy sự kiện');
    const others = await upcomingEvents(3, { id: { not: event.id } });
    res.json({ ...eventCard(event), body: event.body, others: others.map(eventCard) });
  }),
);

/** Giữ chỗ hoặc đổi số người. Số chỗ được kiểm ngay trong câu lệnh cập nhật nên hai người không giành được cùng một chỗ. */
events.put(
  '/:id/seat',
  requireLogin(),
  route(async (req, res) => {
    const { guests } = z.object({ guests: z.number().int().min(1).max(4, 'Mỗi tài khoản giữ tối đa 4 chỗ') }).parse(req.body);
    const key = { eventId: req.params.id!, userId: req.session.userId };
    const event = await db.$transaction(async (tx) => {
      const before = await tx.eventSeat.findUnique({ where: { eventId_userId: key } });
      const extra = guests - (before?.guests ?? 0);
      const count = await tx.$executeRaw`UPDATE "Event" SET taken = taken + ${extra} WHERE id = ${key.eventId} AND published AND "startsAt" > now() AND taken + ${extra} <= seats`;
      const row = found(await tx.event.findUnique({ where: { id: key.eventId } }), 'Không tìm thấy sự kiện');
      if (!count) throw new HttpError(409, row.startsAt <= new Date() ? 'Sự kiện đã diễn ra' : `Chỉ còn ${row.seats - row.taken} chỗ trống`);
      await tx.eventSeat.upsert({ where: { eventId_userId: key }, create: { ...key, guests }, update: { guests } });
      return row;
    });
    res.json({ guests, left: event.seats - event.taken });
  }),
);

events.delete(
  '/:id/seat',
  requireLogin(),
  route(async (req, res) => {
    const key = { eventId: req.params.id!, userId: req.session.userId };
    await db.$transaction(async (tx) => {
      const seat = found(await tx.eventSeat.findUnique({ where: { eventId_userId: key } }), 'Bạn chưa giữ chỗ ở sự kiện này');
      const { count } = await tx.eventSeat.deleteMany({ where: key });
      if (count) await tx.event.update({ where: { id: key.eventId }, data: { taken: { decrement: seat.guests } } });
    });
    res.status(204).end();
  }),
);

// ---------------------------------------------------------------- quản trị

const Input = z.object({
  title: z.string().trim().min(5, 'Tên sự kiện quá ngắn').max(140),
  excerpt: z.string().trim().min(10, 'Tóm tắt quá ngắn').max(300),
  body: z.string().trim().min(20, 'Nội dung quá ngắn').max(10_000),
  kind: z.enum(['Đọc chung', 'Trò chuyện', 'Cho bạn nhỏ', 'Câu lạc bộ', 'Đổi sách']),
  place: z.string().trim().min(3, 'Nhập địa điểm').max(160),
  startsAt: z.coerce.date(),
  minutes: z.number().int().min(15).max(600).default(90),
  seats: z.number().int().min(1).max(2_000),
  art: z.string().max(40),
  bookId: z.string().nullish(),
  published: z.boolean().default(true),
});

const WHEN = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });

export const adminEvents = Router();
adminEvents.use(requireLogin('content:write'));

adminEvents.get('/', route(async (_req, res) => res.json(await db.event.findMany({ include: { book: { select: { id: true, title: true } } }, orderBy: { startsAt: 'desc' } }))));

adminEvents.get(
  '/:id/guests',
  route(async (req, res) => {
    const rows = await db.eventSeat.findMany({ where: { eventId: req.params.id }, include: { user: { select: { name: true, email: true, phone: true } } }, orderBy: { createdAt: 'asc' } });
    res.json(rows.map(({ guests, createdAt, user }) => ({ ...user, guests, createdAt })));
  }),
);

adminEvents.post(
  '/',
  route(async (req, res) => {
    const input = Input.parse(req.body);
    const event = await db.event.create({ data: { ...input, slug: `${slugify(input.title)}-${Date.now().toString(36)}` } });
    await audit(req.session.email, 'event.create', event.title);
    res.status(201).json(event);
  }),
);

/** Đổi giờ hoặc địa điểm thì báo cho mọi người đã giữ chỗ. */
adminEvents.put(
  '/:id',
  route(async (req, res) => {
    const input = Input.parse(req.body);
    const before = found(await db.event.findUnique({ where: { id: req.params.id }, include: { guests: true } }), 'Không tìm thấy sự kiện');
    if (input.seats < before.taken) throw new HttpError(409, `Đã có ${before.taken} chỗ được giữ, không giảm xuống ${input.seats} được`);
    const event = await db.event.update({ where: { id: before.id }, data: input });
    if (before.startsAt.getTime() !== event.startsAt.getTime() || before.place !== event.place) {
      for (const { userId } of before.guests) await notify(userId, `"${event.title}" đổi lịch`, `Giờ mới: ${WHEN.format(event.startsAt)}, ${event.place}.`, `/su-kien/${event.slug}`);
    }
    await audit(req.session.email, 'event.update', event.title);
    res.json(event);
  }),
);

adminEvents.delete(
  '/:id',
  route(async (req, res) => {
    const event = found(await db.event.findUnique({ where: { id: req.params.id }, include: { guests: true } }), 'Không tìm thấy sự kiện');
    await db.event.delete({ where: { id: event.id } });
    if (event.startsAt > new Date()) for (const { userId } of event.guests) await notify(userId, `"${event.title}" đã hủy`, 'Chỗ bạn giữ được trả lại. Mời bạn xem các sự kiện khác.', '/su-kien');
    await audit(req.session.email, 'event.delete', event.title, { guests: event.guests.length });
    res.status(204).end();
  }),
);
