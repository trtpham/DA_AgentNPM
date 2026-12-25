import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { notify } from '../lib/notify';
import { Page, paged, slice } from '../lib/pagination';
import { refreshRating } from '../lib/rating';
import { requireLogin } from '../middleware/auth';

export const reviews = Router();

reviews.get(
  '/book/:bookId',
  route(async (req, res) => {
    const page = Page.extend({ sort: z.enum(['newest', 'helpful', 'high', 'low']).default('helpful'), rating: z.coerce.number().int().min(1).max(5).optional() }).parse(req.query);
    const where = { bookId: req.params.bookId, status: 'approved' };
    const shown = { ...where, ...(page.rating && { rating: page.rating }) };
    const orderBy = { newest: { createdAt: 'desc' }, helpful: { votes: { _count: 'desc' } }, high: { rating: 'desc' }, low: { rating: 'asc' } } as const;
    const [items, total, groups] = await Promise.all([
      db.review.findMany({ where: shown, include: { user: { select: { name: true } }, _count: { select: { votes: true } } }, orderBy: [orderBy[page.sort], { createdAt: 'desc' }], ...slice(page) }),
      db.review.count({ where: shown }),
      db.review.groupBy({ by: ['rating'], where, _count: true }),
    ]);
    const histogram = [5, 4, 3, 2, 1].map((rating) => ({ rating, count: groups.find((group) => group.rating === rating)?._count ?? 0 }));
    res.json({ ...paged(items.map(({ id, rating, comment, createdAt, reply, repliedAt, user, _count }) => ({ id, rating, comment, createdAt, reply, repliedAt, name: user.name, helpful: _count.votes })), total, page), histogram });
  }),
);

/** Chỉ người đã nhận sách mới được đánh giá; sửa đánh giá thì phải duyệt lại. */
reviews.put(
  '/book/:bookId',
  requireLogin('review:create'),
  route(async (req, res) => {
    const input = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().trim().min(10, 'Viết ít nhất 10 ký tự').max(1_000) }).parse(req.body);
    const key = { userId: req.session.userId, bookId: req.params.bookId! };
    const bought = await db.orderLine.findFirst({ where: { bookId: key.bookId, order: { userId: key.userId, status: 'delivered' } } });
    if (!bought) throw new HttpError(403, 'Bạn cần mua và nhận sách này trước khi đánh giá');
    const review = await db.review.upsert({ where: { userId_bookId: key }, create: { ...key, ...input }, update: { ...input, status: 'pending', reply: null, repliedAt: null, createdAt: new Date() } });
    await refreshRating(key.bookId);
    res.status(201).json({ id: review.id, status: review.status });
  }),
);

/** Bấm "Hữu ích": mỗi người một phiếu, không tự bầu cho mình. */
reviews.put(
  '/:id/helpful',
  requireLogin(),
  route(async (req, res) => {
    const review = found(await db.review.findFirst({ where: { id: req.params.id, status: 'approved' } }), 'Không tìm thấy đánh giá');
    if (review.userId === req.session.userId) throw new HttpError(409, 'Bạn không tự bầu cho đánh giá của mình được');
    const key = { userId: req.session.userId, reviewId: review.id };
    await db.reviewVote.upsert({ where: { userId_reviewId: key }, create: key, update: {} });
    res.status(204).end();
  }),
);

reviews.delete(
  '/:id/helpful',
  requireLogin(),
  route(async (req, res) => {
    await db.reviewVote.deleteMany({ where: { userId: req.session.userId, reviewId: req.params.id } });
    res.status(204).end();
  }),
);

export const adminReviews = Router();
adminReviews.use(requireLogin('review:moderate'));

adminReviews.get(
  '/',
  route(async (req, res) => {
    const input = Page.extend({ status: z.enum(['pending', 'approved', 'rejected']).default('pending'), rating: z.coerce.number().int().min(1).max(5).optional() }).parse(req.query);
    const where = { status: input.status, ...(input.rating && { rating: input.rating }) };
    const [items, total] = await db.$transaction([
      db.review.findMany({ where, include: { user: { select: { name: true, email: true } }, book: { select: { title: true, slug: true } }, _count: { select: { votes: true } } }, orderBy: { createdAt: input.status === 'pending' ? 'asc' : 'desc' }, ...slice(input) }),
      db.review.count({ where }),
    ]);
    res.json(paged(items, total, input));
  }),
);

adminReviews.patch(
  '/:id',
  route(async (req, res) => {
    const { status } = z.object({ status: z.enum(['approved', 'rejected']) }).parse(req.body);
    const review = await db.review.update({ where: { id: req.params.id }, data: { status }, include: { book: { select: { title: true } } } });
    await refreshRating(review.bookId);
    await audit(req.session.email, `review.${status}`, review.book.title);
    res.json(review);
  }),
);

/** Lời đáp của nhà sách, hiện ngay dưới đánh giá. Để trống là gỡ lời đáp. */
adminReviews.put(
  '/:id/reply',
  route(async (req, res) => {
    const { reply } = z.object({ reply: z.string().trim().max(600) }).parse(req.body);
    const before = found(await db.review.findUnique({ where: { id: req.params.id }, include: { book: true } }), 'Không tìm thấy đánh giá');
    const review = await db.review.update({ where: { id: before.id }, data: { reply: reply || null, repliedAt: reply ? new Date() : null } });
    if (reply && !before.reply) await notify(before.userId, `Nhà sách đáp lại đánh giá "${before.book.title}"`, reply.slice(0, 140), `/sach/${before.book.slug}#danh-gia`);
    await audit(req.session.email, 'review.reply', before.book.title);
    res.json(review);
  }),
);
