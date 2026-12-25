import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import { STATUS_LABELS, canMove, canReturn, formatVnd, normalizePhone, pointsEarned, priceCart, priceNow, redeem, refundFor, shippingFee } from '@bookhub/shared';
import type { Prisma } from '@prisma/client';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { config } from '../lib/config';
import { db, type Tx } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { notify } from '../lib/notify';
import { changePoints } from '../lib/points';
import { announceRestock } from '../lib/restock';
import { Page, paged, slice } from '../lib/pagination';
import { requestInvoice, requestMail } from '../lib/queue';
import { announce } from '../realtime';
import { requireLogin } from '../middleware/auth';
import { spentLastYear } from './account';
import { bookCard } from './books';
import { consumeCoupon } from './coupons';

const detail = { lines: { include: { book: { select: { slug: true, coverVersion: true } } } }, events: { orderBy: { createdAt: 'asc' } }, returns: true, user: { select: { name: true, email: true } } } satisfies Prisma.OrderInclude;

/** Bỏ giá vốn trước khi trả đơn cho khách. */
const forCustomer = <T extends { lines: { cost: number }[] }>(order: T) => ({ ...order, lines: order.lines.map(({ cost: _cost, ...line }) => line) });

const Checkout = z.object({
  lines: z.array(z.object({ bookId: z.string(), quantity: z.number().int().min(1).max(50) })).min(1, 'Giỏ hàng đang trống').max(40),
  addressId: z.string().min(1, 'Chọn địa chỉ giao hàng'),
  payment: z.enum(['cod', 'card']),
  coupon: z.string().trim().toUpperCase().optional(),
  points: z.number().int().nonnegative().default(0),
  note: z.string().trim().max(300).default(''),
  gift: z.boolean().default(false),
  giftNote: z.string().trim().max(200).default(''),
});

const newCode = () => `BH${new Date().toISOString().slice(2, 10).replaceAll('-', '')}${randomInt(1000, 10_000)}`;
const paymentToken = (orderId: string) => createHmac('sha256', config.JWT_SECRET).update(`pay:${orderId}`).digest('hex');

async function takeStock(tx: Tx, lines: { bookId: string; quantity: number }[], actor: string, reason: string) {
  for (const { bookId, quantity } of [...lines].sort((a, b) => a.bookId.localeCompare(b.bookId))) {
    // điều kiện tồn kho nằm trong câu lệnh cập nhật để hai đơn cùng lúc không bán quá số lượng
    const { count } = await tx.book.updateMany({ where: { id: bookId, active: true, stock: { gte: quantity } }, data: { stock: { decrement: quantity }, sold: { increment: quantity } } });
    if (!count) {
      const book = await tx.book.findUnique({ where: { id: bookId } });
      throw new HttpError(409, book ? `"${book.title}" chỉ còn ${book.stock} cuốn` : 'Có sách không còn bán');
    }
    await tx.stockMove.create({ data: { bookId, quantity: -quantity, reason, actor } });
  }
}

async function putBack(tx: Tx, lines: { bookId: string; quantity: number }[], actor: string, reason: string) {
  for (const { bookId, quantity } of lines) {
    await tx.book.update({ where: { id: bookId }, data: { stock: { increment: quantity }, sold: { decrement: quantity } } });
    await tx.stockMove.create({ data: { bookId, quantity, reason, actor } });
  }
}

/** Chuyển trạng thái đơn cùng mọi việc đi kèm: hoàn kho, hoàn điểm, cộng điểm, xuất hóa đơn, báo khách. */
export async function moveOrder(orderId: string, status: string, actor: string, shipment: { carrier?: string; trackingCode?: string } = {}) {
  const order = await db.$transaction(async (tx) => {
    const current = found(await tx.order.findUnique({ where: { id: orderId }, include: { lines: true } }), 'Không tìm thấy đơn hàng');
    if (!canMove(current.status, status)) throw new HttpError(409, `Đơn đang ở trạng thái "${current.status}", không thể chuyển sang "${status}"`);
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: current.status },
      data: { status, ...(status === 'shipped' && shipment), ...(status === 'paid' && { paidAt: new Date() }), ...(status === 'delivered' && { deliveredAt: new Date() }) },
    });
    if (!count) throw new HttpError(409, 'Đơn vừa được người khác cập nhật');
    await tx.orderEvent.create({ data: { orderId, status, actor } });
    if (status === 'cancelled') {
      await putBack(tx, current.lines, actor, `Hủy đơn ${current.code}`);
      await changePoints(current.userId, current.pointsUsed, `Hoàn điểm vì hủy đơn ${current.code}`, tx);
      if (current.couponCode) await tx.coupon.updateMany({ where: { code: current.couponCode, used: { gt: 0 } }, data: { used: { decrement: 1 } } });
    }
    return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: detail });
  });
  if (status === 'delivered') {
    const earned = pointsEarned(order.total - order.shipping, await spentLastYear(order.userId));
    await changePoints(order.userId, earned, `Mua đơn ${order.code}`);
  }
  if (status === 'cancelled') await announceRestock(order.lines.map((line) => line.bookId));
  if (['paid', 'packing'].includes(status) && !order.hasInvoice) await requestInvoice(order.id);
  await requestMail('order-status', order.user.email, { name: order.user.name, code: order.code, status });
  announce('order:status', { id: order.id, code: order.code, status }, order.userId);
  await notify(order.userId, `Đơn ${order.code}: ${STATUS_LABELS[status as keyof typeof STATUS_LABELS]}`, status === 'delivered' ? 'Bạn có 7 ngày để yêu cầu trả hàng nếu sách có vấn đề.' : 'Mở đơn để xem chi tiết.', `/don-hang/${order.code}`);
  return order;
}

export const orders = Router();

/** Cổng thanh toán mô phỏng gọi lại địa chỉ này; chữ ký HMAC thay cho chữ ký của cổng thật. */
orders.post(
  '/:id/payment',
  route(async (req, res) => {
    const { token, success } = z.object({ token: z.string().length(64), success: z.boolean() }).parse(req.body);
    if (!timingSafeEqual(Buffer.from(token), Buffer.from(paymentToken(req.params.id!)))) throw new HttpError(403, 'Chữ ký thanh toán không hợp lệ');
    const order = await moveOrder(req.params.id!, success ? 'paid' : 'cancelled', 'Cổng thanh toán');
    res.json({ code: order.code, status: order.status });
  }),
);

/** Tra cứu không cần đăng nhập: phải khớp cả mã đơn lẫn số điện thoại người nhận, và chỉ trả thông tin tối thiểu. */
orders.post(
  '/track',
  rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Tra cứu quá nhiều lần, vui lòng đợi 15 phút' } }),
  route(async (req, res) => {
    const input = z.object({ code: z.string().trim().toUpperCase(), phone: z.string() }).parse(req.body);
    const order = await db.order.findUnique({ where: { code: input.code }, include: { events: { orderBy: { createdAt: 'asc' } }, _count: { select: { lines: true } } } });
    const phone = normalizePhone(input.phone);
    if (!order || !phone || (order.address as { phone?: string }).phone !== phone) throw new HttpError(404, 'Không tìm thấy đơn khớp mã và số điện thoại này');
    res.json({ code: order.code, status: order.status, createdAt: order.createdAt, carrier: order.carrier, trackingCode: order.trackingCode, items: order._count.lines, events: order.events.map(({ id, status, createdAt }) => ({ id, status, createdAt })) });
  }),
);

orders.use(requireLogin());

orders.post(
  '/quote',
  route(async (req, res) => {
    const input = z.object({ lines: Checkout.shape.lines, province: z.string() }).parse(req.body);
    const found = await db.book.findMany({ where: { id: { in: input.lines.map((line) => line.bookId) } } });
    const lines = input.lines.flatMap((line) => {
      const book = found.find((item) => item.id === line.bookId);
      return book ? [{ price: priceNow(book).price, grams: book.grams, quantity: line.quantity }] : [];
    });
    const { subtotal } = priceCart(lines);
    res.json({ subtotal, shipping: shippingFee({ province: input.province, grams: lines.reduce((sum, line) => sum + line.grams * line.quantity, 0), amount: subtotal }) });
  }),
);

orders.post(
  '/',
  requireLogin('order:create'),
  route(async (req, res) => {
    const input = Checkout.parse(req.body);
    const { userId, email } = req.session;
    const order = await db.$transaction(async (tx) => {
      const address = found(await tx.address.findFirst({ where: { id: input.addressId, userId } }), 'Không tìm thấy địa chỉ giao hàng');
      const books = await tx.book.findMany({ where: { id: { in: input.lines.map((line) => line.bookId) } } });
      const lines = input.lines.map(({ bookId, quantity }) => {
        const book = found(books.find((item) => item.id === bookId), 'Có sách không còn bán');
        return { bookId, quantity, title: book.title, price: priceNow(book).price, cost: book.cost, grams: book.grams };
      });
      await takeStock(tx, lines, email, 'Bán hàng');
      const { subtotal } = priceCart(lines);
      const discount = input.coupon ? await consumeCoupon(tx, input.coupon, subtotal) : 0;
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const points = redeem(input.points, user.points, subtotal - discount);
      const amount = subtotal - discount - points.discount;
      const shipping = shippingFee({ province: address.province, grams: lines.reduce((sum, line) => sum + line.grams * line.quantity, 0), amount });
      const { recipient, phone, province, ward, street } = address;
      const code = newCode();
      await changePoints(userId, -points.used, `Đổi điểm cho đơn ${code}`, tx);
      return tx.order.create({
        data: {
          code,
          userId,
          payment: input.payment,
          subtotal,
          discount,
          pointsUsed: points.used,
          pointsDiscount: points.discount,
          shipping,
          total: amount + shipping,
          couponCode: input.coupon,
          note: input.note,
          gift: input.gift,
          giftNote: input.gift ? input.giftNote : '',
          address: { recipient, phone, province, ward, street },
          lines: { create: lines.map(({ grams: _grams, ...line }) => line) },
          events: { create: { status: 'pending', actor: email } },
        },
        include: detail,
      });
    });
    await requestMail('order-created', email, { name: order.user.name, code: order.code, total: order.total });
    announce('order:created', { id: order.id, code: order.code, total: order.total, name: order.user.name });
    res.status(201).json({ id: order.id, code: order.code, total: order.total, ...(input.payment === 'card' && { paymentToken: paymentToken(order.id) }) });
  }),
);

orders.get(
  '/',
  route(async (req, res) => {
    const page = Page.extend({ group: z.enum(['open', 'delivered', 'cancelled']).optional() }).parse(req.query);
    const groups = { open: ['pending', 'paid', 'packing', 'shipped'], delivered: ['delivered', 'returned'], cancelled: ['cancelled'] };
    const where = { userId: req.session.userId, ...(page.group && { status: { in: groups[page.group] } }) };
    const [items, total] = await db.$transaction([db.order.findMany({ where, include: { lines: { include: { book: { select: { slug: true, coverVersion: true } } } } }, orderBy: { createdAt: 'desc' }, ...slice(page) }), db.order.count({ where })]);
    res.json(paged(items.map(forCustomer), total, page));
  }),
);

orders.get(
  '/:code',
  route(async (req, res) => {
    const order = found(await db.order.findFirst({ where: { code: req.params.code, userId: req.session.userId }, include: detail }), 'Không tìm thấy đơn hàng');
    res.json({ ...forCustomer(order), canReturn: canReturn(order) && order.returns.length === 0, ...(order.status === 'pending' && order.payment === 'card' && { paymentToken: paymentToken(order.id) }) });
  }),
);

orders.post(
  '/:code/cancel',
  route(async (req, res) => {
    const order = found(await db.order.findFirst({ where: { code: req.params.code, userId: req.session.userId } }), 'Không tìm thấy đơn hàng');
    if (order.status !== 'pending') throw new HttpError(409, 'Chỉ hủy được đơn chưa xử lý');
    await moveOrder(order.id, 'cancelled', req.session.email);
    res.status(204).end();
  }),
);

/** Mua lại: trả về các sách còn bán kèm số lượng cũ để web bỏ vào giỏ. */
orders.get(
  '/:code/again',
  route(async (req, res) => {
    const order = found(await db.order.findFirst({ where: { code: req.params.code, userId: req.session.userId }, include: { lines: { include: { book: { include: { category: true } } } } } }), 'Không tìm thấy đơn hàng');
    const available = order.lines.filter((line) => line.book.active && line.book.stock > 0);
    res.json({ items: available.map((line) => ({ book: bookCard(line.book), quantity: Math.min(line.quantity, line.book.stock) })), missing: order.lines.filter((line) => !available.includes(line)).map((line) => line.title) });
  }),
);

orders.post(
  '/:code/return',
  route(async (req, res) => {
    const input = z.object({ reason: z.string(), items: z.array(z.object({ bookId: z.string(), quantity: z.number().int().positive() })).min(1, 'Chọn sách cần trả') }).parse(req.body);
    const order = found(await db.order.findFirst({ where: { code: req.params.code, userId: req.session.userId }, include: { lines: true, returns: true } }), 'Không tìm thấy đơn hàng');
    if (!canReturn(order)) throw new HttpError(409, 'Đơn đã quá hạn trả hàng 7 ngày');
    if (order.returns.length) throw new HttpError(409, 'Đơn này đã có yêu cầu trả hàng');
    const { amount, restock } = refundFor(order, input.items, input.reason);
    const request = await db.returnRequest.create({ data: { orderId: order.id, userId: order.userId, reason: input.reason, items: input.items, amount, restock } });
    announce('return:created', { id: request.id, code: order.code, amount });
    res.status(201).json(request);
  }),
);

const sendInvoice = async (order: { id: string; code: string; hasInvoice: boolean }, res: import('express').Response) => {
  if (!order.hasInvoice) throw new HttpError(404, 'Hóa đơn đang được tạo, vui lòng thử lại sau ít phút');
  res.type('application/pdf').attachment(`${order.code}.pdf`);
  createReadStream(join(config.STORAGE_DIR, 'invoices', `${order.id}.pdf`)).pipe(res);
};

orders.get(
  '/:code/invoice.pdf',
  route(async (req, res) => sendInvoice(found(await db.order.findFirst({ where: { code: req.params.code, userId: req.session.userId } }), 'Không tìm thấy đơn hàng'), res)),
);

// ---------------------------------------------------------------- quản trị

export const adminOrders = Router();
adminOrders.use(requireLogin('order:read'));

adminOrders.get(
  '/',
  route(async (req, res) => {
    const input = Page.extend({ status: z.string().optional(), q: z.string().trim().max(60).optional() }).parse(req.query);
    const where: Prisma.OrderWhereInput = {
      ...(input.status && { status: input.status }),
      ...(input.q && { OR: [{ code: { contains: input.q.toUpperCase() } }, { user: { email: { contains: input.q.toLowerCase() } } }, { user: { name: { contains: input.q, mode: 'insensitive' } } }] }),
    };
    const [items, total] = await db.$transaction([
      db.order.findMany({ where, include: { user: { select: { name: true, email: true } }, _count: { select: { lines: true } } }, orderBy: { createdAt: 'desc' }, ...slice(input) }),
      db.order.count({ where }),
    ]);
    res.json(paged(items, total, input));
  }),
);

/** Bán tại quầy: thu tiền và giao sách ngay nên đơn vào thẳng trạng thái đã giao. */
adminOrders.post(
  '/counter',
  requireLogin('order:update'),
  route(async (req, res) => {
    const input = z.object({ lines: z.array(z.object({ isbn: z.string(), quantity: z.number().int().min(1).max(50) })).min(1, 'Chưa có sách nào').max(60), phone: z.string().trim().optional(), clientRef: z.string().uuid().optional() }).parse(req.body);
    const { email, userId } = req.session;
    const sent = input.clientRef ? await db.order.findUnique({ where: { clientRef: input.clientRef } }) : null;
    if (sent) return void res.json({ id: sent.id, code: sent.code, total: sent.total, member: null });
    const phone = input.phone ? normalizePhone(input.phone) : null;
    if (input.phone && !phone) throw new HttpError(400, 'Số điện thoại không hợp lệ');
    const member = phone ? await db.user.findFirst({ where: { phone, role: 'CUSTOMER', disabled: false } }) : null;
    const order = await db.$transaction(async (tx) => {
      const books = await tx.book.findMany({ where: { isbn: { in: input.lines.map((line) => line.isbn) } } });
      const lines = input.lines.map(({ isbn, quantity }) => {
        const book = found(books.find((item) => item.isbn === isbn), `Không có sách mang mã ${isbn}`);
        return { bookId: book.id, quantity, title: book.title, price: priceNow(book).price, cost: book.cost };
      });
      await takeStock(tx, lines, email, 'Bán tại quầy');
      const { subtotal } = priceCart(lines);
      const now = new Date();
      return tx.order.create({
        data: {
          code: newCode(), clientRef: input.clientRef, userId: member?.id ?? userId, status: 'delivered', payment: 'counter', subtotal, discount: 0, shipping: 0, total: subtotal, paidAt: now, deliveredAt: now,
          address: { recipient: member?.name ?? 'Khách tại quầy', phone: phone ?? '', province: '', ward: '', street: 'Mua tại cửa hàng' },
          lines: { create: lines },
          events: { create: { status: 'delivered', actor: email } },
        },
        include: detail,
      });
    });
    if (member) await changePoints(member.id, pointsEarned(order.total, await spentLastYear(member.id)), `Mua tại quầy ${order.code}`);
    await requestInvoice(order.id);
    await audit(email, 'order.counter', order.code, { total: order.total });
    res.status(201).json({ id: order.id, code: order.code, total: order.total, member: member?.name ?? null });
  }),
);

adminOrders.get('/:id', route(async (req, res) => res.json(found(await db.order.findUnique({ where: { id: req.params.id }, include: detail }), 'Không tìm thấy đơn hàng'))));
adminOrders.get('/:id/invoice.pdf', route(async (req, res) => sendInvoice(found(await db.order.findUnique({ where: { id: req.params.id } }), 'Không tìm thấy đơn hàng'), res)));

adminOrders.patch(
  '/:id/status',
  requireLogin('order:update'),
  route(async (req, res) => {
    const { status, ...shipment } = z.object({ status: z.string(), carrier: z.string().trim().max(60).optional(), trackingCode: z.string().trim().max(40).optional() }).parse(req.body);
    const order = await moveOrder(req.params.id!, status, req.session.email, shipment);
    await audit(req.session.email, 'order.status', order.code, { status });
    res.json(order);
  }),
);

export const adminReturns = Router();
adminReturns.use(requireLogin('return:handle'));

adminReturns.get('/', route(async (_req, res) => res.json(await db.returnRequest.findMany({ include: { order: { select: { code: true, total: true, lines: { select: { bookId: true, title: true } } } }, user: { select: { name: true, email: true } } }, orderBy: [{ status: 'desc' }, { createdAt: 'desc' }], take: 100 }))));

adminReturns.patch(
  '/:id',
  route(async (req, res) => {
    const { approve } = z.object({ approve: z.boolean() }).parse(req.body);
    const request = await db.$transaction(async (tx) => {
      const { count } = await tx.returnRequest.updateMany({ where: { id: req.params.id, status: 'pending' }, data: { status: approve ? 'approved' : 'rejected' } });
      if (!count) throw new HttpError(409, 'Yêu cầu này đã được xử lý');
      const row = await tx.returnRequest.findUniqueOrThrow({ where: { id: req.params.id }, include: { order: true, user: true } });
      if (approve) {
        const back = pointsEarned(row.amount, 0);
        await changePoints(row.userId, -Math.min(back, row.user.points), `Trả hàng đơn ${row.order.code}`, tx);
        if (row.restock) await putBack(tx, row.items as { bookId: string; quantity: number }[], req.session.email, `Trả hàng ${row.order.code}`);
        await tx.order.update({ where: { id: row.orderId }, data: { status: 'returned', events: { create: { status: 'returned', actor: req.session.email } } } });
      }
      await audit(req.session.email, approve ? 'return.approve' : 'return.reject', row.order.code, { amount: row.amount }, tx);
      return row;
    });
    if (approve && request.restock) await announceRestock((request.items as { bookId: string }[]).map((item) => item.bookId));
    await requestMail(approve ? 'return-approved' : 'return-rejected', request.user.email, { name: request.user.name, code: request.order.code, amount: request.amount });
    announce('order:status', { id: request.orderId, code: request.order.code, status: approve ? 'returned' : 'delivered' }, request.userId);
    await notify(request.userId, approve ? `Đã duyệt trả hàng đơn ${request.order.code}` : `Yêu cầu trả hàng đơn ${request.order.code} chưa được duyệt`, approve ? `Số tiền hoàn: ${formatVnd(request.amount)}` : 'Liên hệ cửa hàng nếu bạn cần giải thích thêm.', `/don-hang/${request.order.code}`);
    res.json({ id: request.id, status: approve ? 'approved' : 'rejected' });
  }),
);
