import { slugify } from '@bookhub/shared';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { pageUrl, readLink, signLink } from '../lib/links';
import { notify } from '../lib/notify';
import { Page, paged, slice } from '../lib/pagination';
import { requestMail } from '../lib/queue';
import { requireLogin } from '../middleware/auth';
import { announce } from '../realtime';
import { bookCard } from './books';
import { collectionCard, findCollections } from './collections';
import { eventCard, upcomingEvents } from './events';

const EmptySetting = { announcement: '', hotline: '', email: '', address: '', hours: '' };
const Email = z.string().trim().toLowerCase().email('Email không hợp lệ');
const settings = async () => (await db.setting.findUnique({ where: { id: 'shop' } })) ?? EmptySetting;

const SHELF_SIZE = 23;

function arrange<T extends { id: string }>(featured: T[], others: T[]) {
  const day = Math.floor(Date.now() / 86_400_000);
  const step = 7;
  const rest = others.map((_, index) => others[(index * step + day) % others.length]!).filter((book, index, all) => all.indexOf(book) === index);
  const shelf = rest.slice(0, SHELF_SIZE - featured.length);
  featured.forEach((book, index) => shelf.splice(Math.round(((index + 0.5) * SHELF_SIZE) / featured.length), 0, book));
  return shelf;
}

/** Nội dung công khai: trang chủ, tin tức, liên hệ, bản tin. */
export const site = Router();
const formLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau' } });

site.get('/settings', route(async (_req, res) => res.json(await settings())));

site.get(
  '/home',
  route(async (_req, res) => {
    const include = { category: true };
    const live = { active: true, stock: { gt: 0 } };
    const [collections, events, reviews, profiles, featured, others, onSale, popular, newest, posts] = await Promise.all([
      findCollections({ featured: true }, 5),
      upcomingEvents(3),
      db.review.findMany({ where: { status: 'approved', rating: { gte: 4 } }, include: { user: { select: { name: true } }, book: { include }, _count: { select: { votes: true } } }, orderBy: [{ votes: { _count: 'desc' } }, { createdAt: 'desc' }], distinct: ['bookId'], take: 40 }),
      db.authorProfile.findMany({ where: { bio: { not: '' } }, orderBy: { name: 'asc' } }),
      db.book.findMany({ where: { ...live, featured: true }, include, orderBy: { sold: 'desc' }, take: 6 }),
      db.book.findMany({ where: { ...live, featured: false, pages: { not: null } }, include, orderBy: { isbn: 'desc' }, take: 60 }),
      db.book.findMany({ where: { ...live, salePrice: { not: null }, OR: [{ saleEndsAt: null }, { saleEndsAt: { gt: new Date() } }] }, include, orderBy: { saleEndsAt: 'asc' }, take: 5 }),
      db.book.findMany({ where: live, include, orderBy: { sold: 'desc' }, take: 10 }),
      db.book.findMany({ where: live, include, orderBy: { createdAt: 'desc' }, take: 5 }),
      db.post.findMany({ where: { publishedAt: { lte: new Date() } }, orderBy: { publishedAt: 'desc' }, take: 3, omit: { body: true } }),
    ]);
    // tác giả trong ngày: xoay vòng theo ngày, chỉ chọn người có từ hai cuốn trở lên
    const written = await db.book.groupBy({ by: ['author'], where: live, _count: true, having: { author: { _count: { gte: 2 } } } });
    const candidates = profiles.filter((profile) => written.some((row) => row.author === profile.name));
    const chosen = candidates[Math.floor(Date.now() / 86_400_000) % Math.max(1, candidates.length)];
    const authorBooks = chosen ? await db.book.findMany({ where: { ...live, author: chosen.name }, include, orderBy: { sold: 'desc' }, take: 4 }) : [];
    res.json({
      collections: collections.map(collectionCard),
      events: events.map(eventCard),
      // mỗi lời chỉ hiện một lần, dù nhiều người viết giống nhau
      reviews: [...new Map(reviews.map((review) => [review.comment, review])).values()].slice(0, 6).map(({ id, rating, comment, user, book }) => ({ id, rating, comment, name: user.name, book: bookCard(book) })),
      author: chosen ? { ...chosen, books: authorBooks.map(bookCard) } : null,
      // kệ trưng bày: sách được chọn đứng xen giữa các cuốn khác, đổi mỗi ngày
      shelf: arrange(featured, others).map((book) => ({ ...bookCard(book), pages: book.pages, description: book.description, featured: book.featured })),
      onSale: onSale.map((book) => ({ ...bookCard(book), saleEndsAt: book.saleEndsAt })),
      popular: popular.map(bookCard),
      newest: newest.map(bookCard),
      posts,
    });
  }),
);

site.get(
  '/posts',
  route(async (req, res) => {
    const page = Page.parse(req.query);
    const where = { publishedAt: { lte: new Date() } };
    const [items, total] = await db.$transaction([db.post.findMany({ where, orderBy: { publishedAt: 'desc' }, omit: { body: true }, ...slice(page) }), db.post.count({ where })]);
    res.json(paged(items, total, page));
  }),
);

/** Bài viết kèm những cuốn được nhắc tên trong bài. */
site.get(
  '/posts/:slug',
  route(async (req, res) => {
    const published = { publishedAt: { lte: new Date() } };
    const post = found(await db.post.findFirst({ where: { slug: req.params.slug, ...published } }), 'Không tìm thấy bài viết');
    const [all, others] = await Promise.all([db.book.findMany({ where: { active: true }, include: { category: true } }), db.post.findMany({ where: { ...published, id: { not: post.id } }, orderBy: { publishedAt: 'desc' }, omit: { body: true }, take: 3 })]);
    const at = (title: string) => post.body.indexOf(`${title} của `);
    const books = all.filter((book) => at(book.title) >= 0).sort((a, b) => at(a.title) - at(b.title));
    res.json({ ...post, books: books.map(bookCard), others });
  }),
);

/** Danh sách yêu thích khách đã bật chia sẻ. Chỉ trả tên gọi và sách, không trả email. */
site.get(
  '/wishlist/:code',
  route(async (req, res) => {
    const code = z.string().min(10).max(20).parse(req.params.code);
    const owner = found(await db.user.findFirst({ where: { shareCode: code, disabled: false }, include: { wishlist: { where: { book: { active: true } }, include: { book: { include: { category: true } } }, orderBy: { createdAt: 'desc' } } } }), 'Danh sách này không còn được chia sẻ');
    res.json({ name: owner.name, books: owner.wishlist.map((wish) => bookCard(wish.book)) });
  }),
);

/** Số liệu thật của nhà sách, hiện ở trang giới thiệu. */
site.get(
  '/numbers',
  route(async (_req, res) => {
    const [books, authors, delivered, reviews] = await Promise.all([
      db.book.aggregate({ where: { active: true }, _count: true, _sum: { pages: true } }),
      db.book.groupBy({ by: ['author'], where: { active: true } }),
      db.orderLine.aggregate({ where: { order: { status: 'delivered' } }, _sum: { quantity: true } }),
      db.review.aggregate({ where: { status: 'approved' }, _count: true, _avg: { rating: true } }),
    ]);
    res.json({ books: books._count, pages: books._sum.pages ?? 0, authors: authors.length, delivered: delivered._sum.quantity ?? 0, reviews: reviews._count, rating: reviews._avg.rating });
  }),
);

site.post(
  '/contact',
  formLimiter,
  route(async (req, res) => {
    const input = z
      .object({ name: z.string().trim().min(2, 'Nhập họ tên').max(80), email: Email, topic: z.enum(['Đơn hàng', 'Sản phẩm', 'Trả hàng', 'Góp ý', 'Khác']), body: z.string().trim().min(10, 'Viết ít nhất 10 ký tự').max(2_000) })
      .parse(req.body);
    await db.message.create({ data: input });
    res.status(201).json({ message: 'Đã nhận thư. Chúng tôi trả lời qua email trong một ngày làm việc.' });
  }),
);

site.post(
  '/newsletter',
  formLimiter,
  route(async (req, res) => {
    const { email } = z.object({ email: Email }).parse(req.body);
    const existing = await db.subscriber.findUnique({ where: { email } });
    if (!existing) {
      await db.subscriber.create({ data: { email } });
      await requestMail('newsletter', email, { link: pageUrl('/huy-ban-tin', signLink('unsubscribe', email, '', '3650d')) });
    }
    res.status(201).json({ message: 'Đã đăng ký nhận bản tin' });
  }),
);

site.post(
  '/newsletter/cancel',
  route(async (req, res) => {
    const email = readLink('unsubscribe', z.object({ token: z.string() }).parse(req.body).token);
    if (!email) throw new HttpError(400, 'Liên kết không hợp lệ');
    await db.subscriber.deleteMany({ where: { email } });
    res.status(204).end();
  }),
);

// ---------------------------------------------------------------- quản trị

export const adminSite = Router();
adminSite.use(requireLogin('content:write'));

adminSite.put(
  '/settings',
  requireLogin('shop:configure'),
  route(async (req, res) => {
    const data = z.object({ announcement: z.string().trim().max(160), hotline: z.string().trim().max(30), email: z.union([Email, z.literal('')]), address: z.string().trim().max(160), hours: z.string().trim().max(80) }).parse(req.body);
    const saved = await db.setting.upsert({ where: { id: 'shop' }, create: data, update: data });
    await audit(req.session.email, 'shop.settings', 'Cài đặt cửa hàng');
    res.json(saved);
  }),
);

const PostInput = z.object({ title: z.string().trim().min(5, 'Tiêu đề quá ngắn').max(140), excerpt: z.string().trim().min(10, 'Tóm tắt quá ngắn').max(300), body: z.string().trim().min(20, 'Nội dung quá ngắn').max(20_000), published: z.boolean() });

adminSite.get('/posts', route(async (_req, res) => res.json(await db.post.findMany({ orderBy: { createdAt: 'desc' } }))));

adminSite.post(
  '/posts',
  route(async (req, res) => {
    const { published, ...input } = PostInput.parse(req.body);
    const author = (await db.user.findUniqueOrThrow({ where: { id: req.session.userId } })).name;
    const post = await db.post.create({ data: { ...input, author, slug: `${slugify(input.title)}-${Date.now().toString(36)}`, publishedAt: published ? new Date() : null } });
    await audit(req.session.email, 'post.create', post.title);
    res.status(201).json(post);
  }),
);

adminSite.patch(
  '/posts/:id',
  route(async (req, res) => {
    const { published, ...input } = PostInput.parse(req.body);
    const before = found(await db.post.findUnique({ where: { id: req.params.id } }), 'Không tìm thấy bài viết');
    const post = await db.post.update({ where: { id: before.id }, data: { ...input, publishedAt: published ? (before.publishedAt ?? new Date()) : null } });
    await audit(req.session.email, 'post.update', post.title, { published });
    res.json(post);
  }),
);

adminSite.delete(
  '/posts/:id',
  route(async (req, res) => {
    const post = await db.post.delete({ where: { id: req.params.id } });
    await audit(req.session.email, 'post.delete', post.title);
    res.status(204).end();
  }),
);

adminSite.get(
  '/messages',
  route(async (req, res) => {
    const input = Page.extend({ open: z.enum(['true', 'false']).default('true') }).parse(req.query);
    const where = { repliedAt: input.open === 'true' ? null : { not: null } };
    const [items, total] = await db.$transaction([db.message.findMany({ where, orderBy: { createdAt: 'desc' }, ...slice(input) }), db.message.count({ where })]);
    res.json(paged(items, total, input));
  }),
);

adminSite.post(
  '/messages/:id/reply',
  route(async (req, res) => {
    const { reply } = z.object({ reply: z.string().trim().min(5, 'Câu trả lời quá ngắn').max(4_000) }).parse(req.body);
    const { count } = await db.message.updateMany({ where: { id: req.params.id, repliedAt: null }, data: { reply, repliedBy: req.session.email, repliedAt: new Date() } });
    if (!count) throw new HttpError(409, 'Thư này đã được trả lời');
    const message = await db.message.findUniqueOrThrow({ where: { id: req.params.id } });
    await requestMail('contact-reply', message.email, { name: message.name, topic: message.topic, reply });
    const user = await db.user.findUnique({ where: { email: message.email } });
    if (user) await notify(user.id, 'BookHub đã trả lời thư của bạn', reply.slice(0, 140));
    await audit(req.session.email, 'message.reply', message.email);
    res.json(message);
  }),
);

adminSite.get('/subscribers', route(async (_req, res) => res.json(await db.subscriber.findMany({ orderBy: { createdAt: 'desc' } }))));

/** Gửi một thông báo tới nhiều khách cùng lúc. */
adminSite.post(
  '/broadcast',
  requireLogin('shop:configure'),
  route(async (req, res) => {
    const input = z.object({ title: z.string().trim().min(5, 'Tiêu đề quá ngắn').max(120), body: z.string().trim().min(5, 'Nội dung quá ngắn').max(500), link: z.string().trim().regex(/^\/[\w\-/?=&%.]*$/, 'Đường dẫn phải bắt đầu bằng /').or(z.literal('')).default(''), to: z.enum(['all', 'buyers', 'subscribers']) }).parse(req.body);
    const emails = input.to === 'subscribers' ? (await db.subscriber.findMany()).map((row) => row.email) : [];
    const users = await db.user.findMany({
      where: { role: 'CUSTOMER', disabled: false, ...(input.to === 'buyers' && { orders: { some: { status: 'delivered' } } }), ...(input.to === 'subscribers' && { email: { in: emails } }) },
      select: { id: true },
    });
    await db.notice.createMany({ data: users.map(({ id }) => ({ userId: id, title: input.title, body: input.body, link: input.link || null })) });
    for (const { id } of users) announce('notice', { title: input.title }, id);
    await audit(req.session.email, 'notice.broadcast', input.title, { count: users.length, to: input.to });
    res.status(201).json({ count: users.length });
  }),
);
