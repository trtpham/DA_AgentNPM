import { couponDiscount, formatVnd } from '@bookhub/shared';
import type { Coupon } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db, type Tx } from '../lib/db';
import { HttpError, route } from '../lib/http';
import { requireLogin } from '../middleware/auth';

export function assertUsable(coupon: Coupon | null, subtotal: number): Coupon {
  if (!coupon || !coupon.active) throw new HttpError(400, 'Mã giảm giá không tồn tại');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new HttpError(400, 'Mã giảm giá đã hết hạn');
  if (coupon.usageLimit !== null && coupon.used >= coupon.usageLimit) throw new HttpError(400, 'Mã giảm giá đã hết lượt dùng');
  if (subtotal < coupon.minimum) throw new HttpError(400, `Đơn cần từ ${formatVnd(coupon.minimum)} để dùng mã này`);
  return coupon;
}

/** Tăng lượt dùng bằng một câu lệnh có điều kiện, tránh hai đơn cùng lấy lượt cuối. */
export async function consumeCoupon(tx: Tx, code: string, subtotal: number) {
  const coupon = assertUsable(await tx.coupon.findUnique({ where: { code } }), subtotal);
  const { count } = await tx.coupon.updateMany({
    where: { code, active: true, ...(coupon.usageLimit !== null && { used: { lt: coupon.usageLimit } }) },
    data: { used: { increment: 1 } },
  });
  if (!count) throw new HttpError(409, 'Mã giảm giá vừa hết lượt dùng');
  return couponDiscount(subtotal, { type: coupon.type as 'percent' | 'fixed', value: coupon.value, minimum: coupon.minimum, cap: coupon.cap ?? undefined });
}

export const coupons = Router();

/** Mã đang dùng được, hiện ở trang khuyến mãi. */
coupons.get(
  '/',
  route(async (_req, res) => {
    const rows = await db.coupon.findMany({ where: { active: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, orderBy: { minimum: 'asc' } });
    res.json(rows.filter((coupon) => coupon.usageLimit === null || coupon.used < coupon.usageLimit).map(({ code, type, value, minimum, cap, expiresAt }) => ({ code, type, value, minimum, cap, expiresAt })));
  }),
);

coupons.get(
  '/check',
  route(async (req, res) => {
    const { code, subtotal } = z.object({ code: z.string().trim().toUpperCase(), subtotal: z.coerce.number().int().nonnegative() }).parse(req.query);
    const coupon = assertUsable(await db.coupon.findUnique({ where: { code } }), subtotal);
    res.json({ code, discount: couponDiscount(subtotal, { type: coupon.type as 'percent' | 'fixed', value: coupon.value, minimum: coupon.minimum, cap: coupon.cap ?? undefined }) });
  }),
);

const CouponInput = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, 'Mã gồm 3–20 chữ hoa hoặc số'),
    type: z.enum(['percent', 'fixed']),
    value: z.number().int().positive(),
    minimum: z.number().int().nonnegative().default(0),
    cap: z.number().int().positive().nullish(),
    usageLimit: z.number().int().positive().nullish(),
    active: z.boolean().default(true),
    expiresAt: z.coerce.date().nullish(),
  })
  .refine((coupon) => coupon.type === 'fixed' || coupon.value <= 100, { message: 'Phần trăm giảm không được quá 100', path: ['value'] });

export const adminCoupons = Router();
adminCoupons.use(requireLogin('coupon:write'));

adminCoupons.get('/', route(async (_req, res) => res.json(await db.coupon.findMany({ orderBy: [{ active: 'desc' }, { code: 'asc' }] }))));

adminCoupons.put(
  '/:code',
  route(async (req, res) => {
    const input = CouponInput.parse({ ...req.body, code: req.params.code });
    const coupon = await db.coupon.upsert({ where: { code: input.code }, create: input, update: input });
    await audit(req.session.email, 'coupon.save', coupon.code, { value: coupon.value, active: coupon.active });
    res.json(coupon);
  }),
);
