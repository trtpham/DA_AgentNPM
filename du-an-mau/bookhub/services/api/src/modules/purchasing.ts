import { averageCost } from '@bookhub/shared';
import { randomInt } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { Page, paged, slice } from '../lib/pagination';
import { announceRestock } from '../lib/restock';
import { requireLogin } from '../middleware/auth';

const SupplierInput = z.object({
  name: z.string().trim().min(2, 'Nhập tên nhà cung cấp').max(120),
  contact: z.string().trim().max(80).default(''),
  phone: z.string().trim().max(30).default(''),
  email: z.union([z.string().trim().email('Email không hợp lệ'), z.literal('')]).default(''),
  address: z.string().trim().max(160).default(''),
  active: z.boolean().default(true),
});

export const suppliers = Router();
suppliers.use(requireLogin('stock:adjust'));

suppliers.get('/', route(async (_req, res) => res.json(await db.supplier.findMany({ include: { _count: { select: { purchases: true } } }, orderBy: { name: 'asc' } }))));

suppliers.post(
  '/',
  route(async (req, res) => {
    const supplier = await db.supplier.create({ data: SupplierInput.parse(req.body) });
    await audit(req.session.email, 'supplier.save', supplier.name);
    res.status(201).json(supplier);
  }),
);

suppliers.patch(
  '/:id',
  route(async (req, res) => {
    const supplier = await db.supplier.update({ where: { id: req.params.id }, data: SupplierInput.partial().parse(req.body) });
    await audit(req.session.email, 'supplier.save', supplier.name);
    res.json(supplier);
  }),
);

const detail = { supplier: true, lines: { include: { book: { select: { title: true, isbn: true, stock: true } } } } };

/** Phiếu nhập: đặt nhà cung cấp, khi hàng về thì cộng kho và tính lại giá vốn trong một giao dịch. */
export const purchases = Router();
purchases.use(requireLogin('stock:adjust'));

purchases.get(
  '/',
  route(async (req, res) => {
    const input = Page.extend({ status: z.enum(['ordered', 'received', 'cancelled']).optional() }).parse(req.query);
    const where = { ...(input.status && { status: input.status }) };
    const [items, total] = await db.$transaction([db.purchase.findMany({ where, include: detail, orderBy: { createdAt: 'desc' }, ...slice(input) }), db.purchase.count({ where })]);
    res.json(paged(items, total, input));
  }),
);

purchases.post(
  '/',
  route(async (req, res) => {
    const input = z
      .object({
        supplierId: z.string().min(1, 'Chọn nhà cung cấp'),
        note: z.string().trim().max(300).default(''),
        lines: z.array(z.object({ bookId: z.string(), quantity: z.number().int().positive(), cost: z.number().int().nonnegative() })).min(1, 'Phiếu nhập chưa có sách').max(200),
      })
      .refine(({ lines }) => new Set(lines.map((line) => line.bookId)).size === lines.length, 'Một sách chỉ được có một dòng')
      .parse(req.body);
    const { lines, ...rest } = input;
    const code = `PN${new Date().toISOString().slice(2, 10).replaceAll('-', '')}${randomInt(100, 1_000)}`;
    const purchase = await db.purchase.create({ data: { ...rest, code, createdBy: req.session.email, lines: { create: lines } }, include: detail });
    await audit(req.session.email, 'purchase.create', code, { supplier: purchase.supplier.name, lines: lines.length });
    res.status(201).json(purchase);
  }),
);

purchases.post(
  '/:id/receive',
  route(async (req, res) => {
    const purchase = await db.$transaction(async (tx) => {
      const { count } = await tx.purchase.updateMany({ where: { id: req.params.id, status: 'ordered' }, data: { status: 'received', receivedAt: new Date() } });
      if (!count) throw new HttpError(409, 'Phiếu này đã nhập kho hoặc đã hủy');
      const row = await tx.purchase.findUniqueOrThrow({ where: { id: req.params.id }, include: { lines: true } });
      for (const line of [...row.lines].sort((a, b) => a.bookId.localeCompare(b.bookId))) {
        const book = found(await tx.book.findUnique({ where: { id: line.bookId } }), 'Không tìm thấy sách');
        await tx.book.update({ where: { id: book.id }, data: { stock: { increment: line.quantity }, cost: averageCost(book.stock, book.cost, line.quantity, line.cost) } });
        await tx.stockMove.create({ data: { bookId: book.id, quantity: line.quantity, reason: `Phiếu nhập ${row.code}`, actor: req.session.email } });
      }
      await audit(req.session.email, 'purchase.receive', row.code, undefined, tx);
      return row;
    });
    await announceRestock(purchase.lines.map((line) => line.bookId));
    res.json({ code: purchase.code });
  }),
);

purchases.post(
  '/:id/cancel',
  route(async (req, res) => {
    const { count } = await db.purchase.updateMany({ where: { id: req.params.id, status: 'ordered' }, data: { status: 'cancelled' } });
    if (!count) throw new HttpError(409, 'Chỉ hủy được phiếu đang chờ hàng');
    await audit(req.session.email, 'purchase.cancel', req.params.id!);
    res.status(204).end();
  }),
);
