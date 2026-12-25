import { randomBytes } from 'node:crypto';
import { amountToNextTier, normalizePhone, priceNow, tierFor, validateAddress } from '@bookhub/shared';
import bcrypt from 'bcrypt';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { Page, paged, slice } from '../lib/pagination';
import { refreshRating } from '../lib/rating';
import { requireLogin } from '../middleware/auth';
import { bookCard } from './books';

const AddressInput = z.object({
  recipient: z.string().trim().max(80),
  phone: z.string().trim().max(20),
  province: z.string(),
  ward: z.string().trim().max(80),
  street: z.string().trim().max(160),
  isDefault: z.boolean().default(false),
});

function checked(body: unknown) {
  const input = AddressInput.parse(body);
  const [error] = validateAddress(input);
  if (error) throw new HttpError(400, error);
  return { ...input, phone: normalizePhone(input.phone)! };
}

export async function spentLastYear(userId: string) {
  const since = new Date(Date.now() - 365 * 86_400_000);
  const { _sum } = await db.order.aggregate({ where: { userId, status: 'delivered', deliveredAt: { gte: since } }, _sum: { total: true } });
  return _sum.total ?? 0;
}

export const account = Router();
account.use(requireLogin());

account.get(
  '/loyalty',
  route(async (req, res) => {
    const spent = await spentLastYear(req.session.userId);
    const { points } = await db.user.findUniqueOrThrow({ where: { id: req.session.userId } });
    res.json({ points, spent, tier: tierFor(spent)!.name, toNextTier: amountToNextTier(spent) });
  }),
);

account.get(
  '/addresses',
  route(async (req, res) => {
    res.json(await db.address.findMany({ where: { userId: req.session.userId }, orderBy: [{ isDefault: 'desc' }, { recipient: 'asc' }] }));
  }),
);

account.post(
  '/addresses',
  route(async (req, res) => {
    const input = checked(req.body);
    const { userId } = req.session;
    const address = await db.$transaction(async (tx) => {
      const count = await tx.address.count({ where: { userId } });
      if (count >= 10) throw new HttpError(400, 'Mỗi tài khoản lưu tối đa 10 địa chỉ');
      const isDefault = input.isDefault || count === 0;
      if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
      return tx.address.create({ data: { ...input, isDefault, userId } });
    });
    res.status(201).json(address);
  }),
);

account.put(
  '/addresses/:id',
  route(async (req, res) => {
    const input = checked(req.body);
    const { userId } = req.session;
    found(await db.address.findFirst({ where: { id: req.params.id, userId } }), 'Không tìm thấy địa chỉ');
    if (input.isDefault) await db.address.updateMany({ where: { userId }, data: { isDefault: false } });
    res.json(await db.address.update({ where: { id: req.params.id }, data: input }));
  }),
);

account.delete(
  '/addresses/:id',
  route(async (req, res) => {
    const { count } = await db.address.deleteMany({ where: { id: req.params.id, userId: req.session.userId } });
    if (!count) throw new HttpError(404, 'Không tìm thấy địa chỉ');
    res.status(204).end();
  }),
);

account.get(
  '/wishlist',
  route(async (req, res) => {
    const wishes = await db.wish.findMany({ where: { userId: req.session.userId, book: { active: true } }, include: { book: { include: { category: true } } }, orderBy: { createdAt: 'desc' } });
    res.json(wishes.map((wish) => ({ ...bookCard(wish.book), savedPrice: wish.savedPrice })));
  }),
);

account.put(
  '/wishlist/:bookId',
  route(async (req, res) => {
    const key = { userId: req.session.userId, bookId: req.params.bookId! };
    const book = found(await db.book.findUnique({ where: { id: key.bookId } }), 'Không tìm thấy sách');
    await db.wish.upsert({ where: { userId_bookId: key }, create: { ...key, savedPrice: priceNow(book).price }, update: {} });
    res.status(204).end();
  }),
);

account.delete(
  '/wishlist/:bookId',
  route(async (req, res) => {
    await db.wish.deleteMany({ where: { userId: req.session.userId, bookId: req.params.bookId } });
    res.status(204).end();
  }),
);

/** Liên kết chia sẻ danh sách yêu thích: bật thì sinh mã mới, tắt thì liên kết cũ hết dùng. */
account.get('/wishlist-share', route(async (req, res) => res.json({ code: (await db.user.findUniqueOrThrow({ where: { id: req.session.userId } })).shareCode })));

account.put(
  '/wishlist-share',
  route(async (req, res) => {
    const { on } = z.object({ on: z.boolean() }).parse(req.body);
    const { shareCode } = await db.user.update({ where: { id: req.session.userId }, data: { shareCode: on ? randomBytes(9).toString('base64url') : null } });
    res.json({ code: shareCode });
  }),
);

account.get('/authors', route(async (req, res) => res.json((await db.authorFollow.findMany({ where: { userId: req.session.userId }, orderBy: { createdAt: 'desc' } })).map((follow) => follow.author))));

account.put(
  '/authors/:name',
  route(async (req, res) => {
    const key = { userId: req.session.userId, author: req.params.name! };
    found(await db.book.findFirst({ where: { author: key.author } }), 'Chưa có tác giả này');
    await db.authorFollow.upsert({ where: { userId_author: key }, create: key, update: {} });
    res.status(204).end();
  }),
);

account.delete(
  '/authors/:name',
  route(async (req, res) => {
    await db.authorFollow.deleteMany({ where: { userId: req.session.userId, author: req.params.name } });
    res.status(204).end();
  }),
);

/** Các đánh giá khách đã bấm "Hữu ích". */
account.get('/votes', route(async (req, res) => res.json((await db.reviewVote.findMany({ where: { userId: req.session.userId } })).map((vote) => vote.reviewId))));

account.get(
  '/notices',
  route(async (req, res) => {
    const page = Page.parse(req.query);
    const where = { userId: req.session.userId };
    const [items, total, unread] = await db.$transaction([db.notice.findMany({ where, orderBy: { createdAt: 'desc' }, ...slice(page) }), db.notice.count({ where }), db.notice.count({ where: { ...where, readAt: null } })]);
    res.json({ ...paged(items, total, page), unread });
  }),
);

account.post(
  '/notices/read',
  route(async (req, res) => {
    await db.notice.updateMany({ where: { userId: req.session.userId, readAt: null }, data: { readAt: new Date() } });
    res.status(204).end();
  }),
);

account.get(
  '/reviews',
  route(async (req, res) => {
    const reviews = await db.review.findMany({ where: { userId: req.session.userId }, include: { book: { include: { category: true } } }, orderBy: { createdAt: 'desc' } });
    res.json(reviews.map(({ id, rating, comment, status, reply, createdAt, book }) => ({ id, rating, comment, status, reply, createdAt, book: bookCard(book) })));
  }),
);

account.get('/points', route(async (req, res) => res.json(await db.pointEntry.findMany({ where: { userId: req.session.userId }, orderBy: { createdAt: 'desc' }, take: 50, select: { id: true, delta: true, reason: true, createdAt: true } }))));

account.get('/alerts', route(async (req, res) => res.json((await db.stockAlert.findMany({ where: { userId: req.session.userId } })).map((alert) => alert.bookId))));

account.put(
  '/alerts/:bookId',
  route(async (req, res) => {
    const key = { userId: req.session.userId, bookId: req.params.bookId! };
    const book = found(await db.book.findUnique({ where: { id: key.bookId } }), 'Không tìm thấy sách');
    if (book.stock > 0) throw new HttpError(409, 'Sách đang còn hàng');
    await db.stockAlert.upsert({ where: { userId_bookId: key }, create: key, update: {} });
    res.status(204).end();
  }),
);

account.delete(
  '/alerts/:bookId',
  route(async (req, res) => {
    await db.stockAlert.deleteMany({ where: { userId: req.session.userId, bookId: req.params.bookId } });
    res.status(204).end();
  }),
);

/** Sách đã nhận mà chưa đánh giá. */
account.get(
  '/reviews/waiting',
  route(async (req, res) => {
    const { userId } = req.session;
    const books = await db.book.findMany({ where: { lines: { some: { order: { userId, status: 'delivered' } } }, reviews: { none: { userId } } }, include: { category: true }, take: 20 });
    res.json(books.map(bookCard));
  }),
);

account.delete(
  '/reviews/:id',
  route(async (req, res) => {
    const review = found(await db.review.findFirst({ where: { id: req.params.id, userId: req.session.userId } }), 'Không tìm thấy đánh giá');
    await db.review.delete({ where: { id: review.id } });
    await refreshRating(review.bookId);
    res.status(204).end();
  }),
);

account.get('/returns', route(async (req, res) => res.json(await db.returnRequest.findMany({ where: { userId: req.session.userId }, include: { order: { select: { code: true } } }, orderBy: { createdAt: 'desc' } }))));

/** Đóng tài khoản: xóa dữ liệu cá nhân, giữ đơn hàng cho sổ sách. */
account.post(
  '/close',
  route(async (req, res) => {
    const { password } = z.object({ password: z.string() }).parse(req.body);
    const user = await db.user.findUniqueOrThrow({ where: { id: req.session.userId } });
    if (user.role !== 'CUSTOMER') throw new HttpError(403, 'Tài khoản nhân viên do quản trị viên quản lý');
    if (!(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(400, 'Mật khẩu không đúng');
    const open = await db.order.count({ where: { userId: user.id, status: { in: ['pending', 'paid', 'packing', 'shipped'] } } });
    if (open) throw new HttpError(409, `Bạn còn ${open} đơn chưa giao xong`);
    await db.$transaction([
      db.address.deleteMany({ where: { userId: user.id } }),
      db.wish.deleteMany({ where: { userId: user.id } }),
      db.notice.deleteMany({ where: { userId: user.id } }),
      db.chatLine.deleteMany({ where: { userId: user.id } }),
      db.stockAlert.deleteMany({ where: { userId: user.id } }),
      db.reading.deleteMany({ where: { userId: user.id } }),
      db.readingLog.deleteMany({ where: { userId: user.id } }),
      db.authorFollow.deleteMany({ where: { userId: user.id } }),
      db.subscriber.deleteMany({ where: { email: user.email } }),
      db.user.update({ where: { id: user.id }, data: { email: `${user.id}@da-dong.invalid`, name: 'Khách đã đóng tài khoản', phone: null, points: 0, shareCode: null, yearGoal: 0, disabled: true, passwordHash: '' } }),
    ]);
    res.status(204).end();
  }),
);
