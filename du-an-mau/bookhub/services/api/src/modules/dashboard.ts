import { can, localDay, stripAccents } from '@bookhub/shared';
import bcrypt from 'bcrypt';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';
import { route } from '../lib/http';
import { Page, paged, slice } from '../lib/pagination';
import { queueCounts } from '../lib/queue';
import { audit } from '../lib/audit';
import { HttpError } from '../lib/http';
import { requireLogin } from '../middleware/auth';
import { spentLastYear } from './account';

const COUNTED = ['paid', 'packing', 'shipped', 'delivered'];

export const dashboard = Router();
dashboard.use(requireLogin('order:read'));

dashboard.get(
  '/',
  route(async (req, res) => {
    const { days } = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) }).parse(req.query);
    const now = Date.now();
    const since = new Date(now - days * 86_400_000);
    const before = new Date(now - 2 * days * 86_400_000);
    const [rows, previous, byStatus, lines, lowStock, customers, pendingReviews, pendingReturns] = await Promise.all([
      db.order.findMany({ where: { createdAt: { gte: since }, status: { in: COUNTED } }, select: { createdAt: true, total: true } }),
      db.order.aggregate({ where: { createdAt: { gte: before, lt: since }, status: { in: COUNTED } }, _sum: { total: true }, _count: true }),
      db.order.groupBy({ by: ['status'], _count: true }),
      db.orderLine.findMany({ where: { order: { createdAt: { gte: since }, status: { in: COUNTED } } }, select: { title: true, bookId: true, price: true, cost: true, quantity: true, book: { select: { category: { select: { name: true } } } } } }),
      db.book.findMany({ where: { active: true, stock: { lte: 5 } }, select: { id: true, title: true, stock: true }, orderBy: { stock: 'asc' }, take: 8 }),
      db.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: since } } }),
      db.review.count({ where: { status: 'pending' } }),
      db.returnRequest.count({ where: { status: 'pending' } }),
    ]);
    const series = new Map<string, { day: string; total: number; orders: number }>();
    for (let i = days - 1; i >= 0; i -= 1) {
      const day = localDay(new Date(now - i * 86_400_000));
      series.set(day, { day, total: 0, orders: 0 });
    }
    for (const row of rows) {
      const point = series.get(localDay(row.createdAt));
      if (point) {
        point.total += row.total;
        point.orders += 1;
      }
    }
    const books = new Map<string, { id: string; title: string; quantity: number; revenue: number }>();
    const categories = new Map<string, number>();
    let profit = 0;
    for (const line of lines) {
      const row = books.get(line.bookId) ?? { id: line.bookId, title: line.title, quantity: 0, revenue: 0 };
      row.quantity += line.quantity;
      row.revenue += line.price * line.quantity;
      profit += (line.price - line.cost) * line.quantity;
      books.set(line.bookId, row);
      const { name } = line.book.category;
      categories.set(name, (categories.get(name) ?? 0) + line.price * line.quantity);
    }
    res.json({
      revenue: rows.reduce((sum, row) => sum + row.total, 0),
      previousRevenue: previous._sum.total ?? 0,
      orders: rows.length,
      previousOrders: previous._count,
      profit,
      customers,
      pendingReviews,
      pendingReturns,
      series: [...series.values()],
      byStatus: byStatus.map((row) => ({ status: row.status, count: row._count })),
      topBooks: [...books.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 8),
      lowStock,
      byCategory: [...categories].map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue),
      today: series.get(localDay(new Date(now))) ?? { day: '', total: 0, orders: 0 },
    });
  }),
);

/** Số việc đang chờ nhân viên, hiện cạnh tên mục trong thanh bên. */
dashboard.get(
  '/todo',
  route(async (_req, res) => {
    const [orders, returns, reviews, messages, chats, questions] = await Promise.all([
      db.order.count({ where: { status: { in: ['pending', 'paid'] } } }),
      db.returnRequest.count({ where: { status: 'pending' } }),
      db.review.count({ where: { status: 'pending' } }),
      db.message.count({ where: { repliedAt: null } }),
      db.chatLine.count({ where: { staff: null, seen: false } }),
      db.question.count({ where: { answeredAt: null } }),
    ]);
    res.json({ orders, returns, reviews, messages, chats, questions });
  }),
);

/** Tìm nhanh trong trang quản trị: đơn, sách và khách cùng lúc. */
dashboard.get(
  '/find',
  route(async (req, res) => {
    const { q } = z.object({ q: z.string().trim().min(2).max(60) }).parse(req.query);
    const term = stripAccents(q).toLowerCase();
    const seesPeople = can(req.session.role, 'staff:manage');
    const [orders, books, people] = await Promise.all([
      db.order.findMany({ where: { OR: [{ code: { contains: q.toUpperCase() } }, { user: { name: { contains: q, mode: 'insensitive' } } }] }, select: { id: true, code: true, status: true, total: true, user: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 5 }),
      db.book.findMany({ where: { AND: term.split(/\s+/).map((word) => ({ searchText: { contains: word } })) }, select: { id: true, title: true, author: true, stock: true }, orderBy: { sold: 'desc' }, take: 5 }),
      seesPeople ? db.user.findMany({ where: { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q.toLowerCase() } }] }, select: { id: true, name: true, email: true }, take: 5 }) : [],
    ]);
    res.json({ orders, books, people });
  }),
);

dashboard.get('/queues', route(async (_req, res) => res.json(await queueCounts())));

dashboard.get(
  '/audit',
  requireLogin('staff:manage'),
  route(async (req, res) => {
    const page = Page.parse(req.query);
    const [items, total] = await db.$transaction([db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, ...slice(page) }), db.auditLog.count()]);
    res.json(paged(items, total, page));
  }),
);

export const people = Router();
people.use(requireLogin('staff:manage'));

people.get(
  '/',
  route(async (req, res) => {
    const input = Page.extend({ q: z.string().trim().max(60).optional(), role: z.enum(['CUSTOMER', 'STAFF', 'ADMIN']).optional() }).parse(req.query);
    const where = { ...(input.role && { role: input.role }), ...(input.q && { OR: [{ email: { contains: input.q.toLowerCase() } }, { name: { contains: input.q, mode: 'insensitive' as const } }] }) };
    const [items, total] = await db.$transaction([
      db.user.findMany({ where, select: { id: true, email: true, name: true, role: true, points: true, disabled: true, createdAt: true, _count: { select: { orders: true } } }, orderBy: { createdAt: 'desc' }, ...slice(input) }),
      db.user.count({ where }),
    ]);
    res.json(paged(items, total, input));
  }),
);

people.post(
  '/',
  route(async (req, res) => {
    const input = z
      .object({ name: z.string().trim().min(2, 'Nhập họ tên').max(80), email: z.string().trim().toLowerCase().email('Email không hợp lệ'), role: z.enum(['STAFF', 'ADMIN']), password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự').max(72) })
      .parse(req.body);
    const { password, ...data } = input;
    const user = await db.user.create({ data: { ...data, passwordHash: await bcrypt.hash(password, 12), verifiedAt: new Date() } });
    await audit(req.session.email, 'user.create', user.email, { role: user.role });
    res.status(201).json({ id: user.id });
  }),
);

people.get(
  '/:id',
  route(async (req, res) => {
    const user = await db.user.findUniqueOrThrow({
      where: { id: req.params.id },
      omit: { passwordHash: true },
      include: { addresses: true, orders: { orderBy: { createdAt: 'desc' }, take: 20, select: { id: true, code: true, status: true, total: true, createdAt: true } }, reviews: { orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, rating: true, comment: true, book: { select: { title: true } } } }, readings: { orderBy: { updatedAt: 'desc' }, take: 12, select: { status: true, book: { select: { id: true, title: true } } } }, follows: { select: { author: true } }, _count: { select: { orders: true, wishlist: true, questions: true, seats: true } } },
    });
    res.json({ ...user, spent: await spentLastYear(user.id) });
  }),
);

people.patch(
  '/:id',
  route(async (req, res) => {
    const input = z.object({ role: z.enum(['CUSTOMER', 'STAFF', 'ADMIN']).optional(), disabled: z.boolean().optional() }).parse(req.body);
    if (req.params.id === req.session.userId) throw new HttpError(400, 'Bạn không thể tự đổi quyền hoặc khóa chính mình');
    const user = await db.user.update({ where: { id: req.params.id }, data: input });
    await audit(req.session.email, 'user.update', user.email, input);
    res.json({ id: user.id, role: user.role, disabled: user.disabled });
  }),
);
