import { findProvince } from '@bookhub/shared';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';
import { route } from '../lib/http';
import { requireLogin } from '../middleware/auth';

const COUNTED = ['paid', 'packing', 'shipped', 'delivered'];

interface Group {
  key: string;
  label: string;
  orders: Set<string>;
  quantity: number;
  revenue: number;
  profit: number;
}

function add(groups: Map<string, Group>, key: string, label: string, orderId: string, quantity: number, revenue: number, profit: number) {
  const group = groups.get(key) ?? { key, label, orders: new Set<string>(), quantity: 0, revenue: 0, profit: 0 };
  group.orders.add(orderId);
  group.quantity += quantity;
  group.revenue += revenue;
  group.profit += profit;
  groups.set(key, group);
}

const rows = (groups: Map<string, Group>, limit = 50) => [...groups.values()].map((group) => ({ ...group, orders: group.orders.size })).sort((a, b) => b.revenue - a.revenue).slice(0, limit);

/** Báo cáo bán hàng theo khoảng ngày. Doanh thu là tiền sách sau giảm giá, không gồm phí giao. */
export const reports = Router();
reports.use(requireLogin('report:read'));

reports.get(
  '/sales',
  route(async (req, res) => {
    const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày không hợp lệ');
    const { from, to } = z.object({ from: Day, to: Day }).parse(req.query);
    const orders = await db.order.findMany({
      where: { status: { in: COUNTED }, createdAt: { gte: new Date(`${from}T00:00:00+07:00`), lte: new Date(`${to}T23:59:59.999+07:00`) } },
      include: { user: { select: { name: true, email: true } }, lines: { include: { book: { select: { author: true, category: { select: { slug: true, name: true } } } } } } },
    });
    const by = { category: new Map<string, Group>(), book: new Map<string, Group>(), author: new Map<string, Group>(), customer: new Map<string, Group>(), province: new Map<string, Group>(), payment: new Map<string, Group>() };
    const sum = { orders: orders.length, quantity: 0, revenue: 0, profit: 0, shipping: 0, discount: 0 };
    for (const order of orders) {
      const gross = order.lines.reduce((total, line) => total + line.price * line.quantity, 0);
      const paid = order.total - order.shipping;
      let quantity = 0;
      let profit = 0;
      for (const line of order.lines) {
        const revenue = gross ? Math.round((line.price * line.quantity * paid) / gross) : 0;
        const gain = revenue - line.cost * line.quantity;
        quantity += line.quantity;
        profit += gain;
        add(by.category, line.book.category.slug, line.book.category.name, order.id, line.quantity, revenue, gain);
        add(by.book, line.bookId, line.title, order.id, line.quantity, revenue, gain);
        add(by.author, line.book.author, line.book.author, order.id, line.quantity, revenue, gain);
      }
      const province = (order.address as { province?: string }).province ?? '';
      add(by.customer, order.userId, `${order.user.name} (${order.user.email})`, order.id, quantity, paid, profit);
      add(by.province, province, findProvince(province)?.name ?? 'Tại quầy', order.id, quantity, paid, profit);
      add(by.payment, order.payment, { cod: 'Tiền mặt khi nhận', card: 'Thẻ', counter: 'Tại quầy' }[order.payment] ?? order.payment, order.id, quantity, paid, profit);
      sum.quantity += quantity;
      sum.revenue += paid;
      sum.profit += profit;
      sum.shipping += order.shipping;
      sum.discount += gross - paid;
    }
    res.json({ sum, category: rows(by.category), book: rows(by.book), author: rows(by.author), customer: rows(by.customer), province: rows(by.province), payment: rows(by.payment) });
  }),
);
