import { averageCost, reorderSuggestion } from '@bookhub/shared';
import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { announceRestock } from '../lib/restock';
import { requireLogin } from '../middleware/auth';

export const inventory = Router();
inventory.use(requireLogin('stock:adjust'));

async function soldRecently() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const rows = await db.orderLine.groupBy({ by: ['bookId'], where: { order: { createdAt: { gte: since }, status: { notIn: ['cancelled', 'refunded'] } } }, _sum: { quantity: true } });
  return new Map(rows.map((row) => [row.bookId, row._sum.quantity ?? 0]));
}

/** Danh sách sách cần nhập, sách sắp hết trước đứng trên. */
inventory.get(
  '/reorder',
  route(async (_req, res) => {
    const [books, sold] = await Promise.all([db.book.findMany({ where: { active: true } }), soldRecently()]);
    const rows = books
      .map((book) => {
        const soldLast30Days = sold.get(book.id) ?? 0;
        return { id: book.id, title: book.title, stock: book.stock, soldLast30Days, cost: book.cost, ...reorderSuggestion({ stock: book.stock, soldLast30Days, leadTimeDays: book.leadTimeDays, packSize: book.packSize }) };
      })
      .filter((row) => row.quantity > 0)
      .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0));
    res.json({ rows, budget: rows.reduce((sum, row) => sum + row.quantity * row.cost, 0) });
  }),
);

inventory.get('/:bookId/moves', route(async (req, res) => res.json(await db.stockMove.findMany({ where: { bookId: req.params.bookId }, orderBy: { createdAt: 'desc' }, take: 50 }))));

inventory.post(
  '/:bookId/receive',
  route(async (req, res) => {
    const input = z.object({ quantity: z.number().int().positive(), cost: z.number().int().nonnegative() }).parse(req.body);
    const book = await db.$transaction(async (tx) => {
      const current = found(await tx.book.findUnique({ where: { id: req.params.bookId } }), 'Không tìm thấy sách');
      await tx.stockMove.create({ data: { bookId: current.id, quantity: input.quantity, reason: 'Nhập hàng', actor: req.session.email } });
      return tx.book.update({ where: { id: current.id }, data: { stock: { increment: input.quantity }, cost: averageCost(current.stock, current.cost, input.quantity, input.cost) } });
    });
    await audit(req.session.email, 'stock.receive', book.title, input);
    await announceRestock([book.id]);
    res.json({ id: book.id, stock: book.stock, cost: book.cost });
  }),
);

inventory.post(
  '/:bookId/adjust',
  route(async (req, res) => {
    const input = z.object({ quantity: z.number().int().refine((value) => value !== 0, 'Số lượng phải khác 0'), reason: z.string().trim().min(3, 'Nhập lý do').max(120) }).parse(req.body);
    const book = await db.$transaction(async (tx) => {
      const { count } = await tx.book.updateMany({ where: { id: req.params.bookId, stock: { gte: Math.max(0, -input.quantity) } }, data: { stock: { increment: input.quantity } } });
      if (!count) throw new HttpError(409, 'Tồn kho không được âm');
      await tx.stockMove.create({ data: { bookId: req.params.bookId!, quantity: input.quantity, reason: input.reason, actor: req.session.email } });
      return tx.book.findUniqueOrThrow({ where: { id: req.params.bookId } });
    });
    await audit(req.session.email, 'stock.adjust', book.title, input);
    await announceRestock([book.id]);
    res.json({ id: book.id, stock: book.stock });
  }),
);
