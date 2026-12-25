import { mkdir, rename } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { LENGTHS, MOODS, READERS, csvToObjects, isValidIsbn13, pickBooks, priceNow, scoreBook, slugify, stripAccents, toCsv } from '@bookhub/shared';
import type { Book, Category, Prisma } from '@prisma/client';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { config } from '../lib/config';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { Page, paged, slice } from '../lib/pagination';
import { announceNewBook, announcePriceDrop } from '../lib/price-drop';
import { requestCover } from '../lib/queue';
import { requireLogin } from '../middleware/auth';

type BookWithCategory = Book & { category: Category };

const coverUrl = (book: Book, width: number) => (book.coverVersion ? `/covers/${book.id}/${width}.jpg?v=${book.coverVersion}` : null);

/** Dữ liệu công khai: không trả giá vốn. */
export const bookCard = (book: BookWithCategory) => ({
  id: book.id,
  slug: book.slug,
  isbn: book.isbn,
  title: book.title,
  author: book.author,
  ...priceNow(book),
  stock: book.stock,
  sold: book.sold,
  grams: book.grams,
  pages: book.pages,
  rating: { average: book.ratingCount ? book.rating : null, count: book.ratingCount },
  cover: coverUrl(book, 320),
  category: { slug: book.category.slug, name: book.category.name },
});

const TAGS = new Set([...MOODS, ...READERS].map((tag) => tag.value));
const digits = (isbn: string) => isbn.replace(/[-\s]/g, '');
const BookInput = z.object({
  isbn: z.string().refine(isValidIsbn13, 'ISBN-13 không hợp lệ').transform(digits),
  title: z.string().trim().min(1, 'Nhập tên sách').max(200),
  author: z.string().trim().min(1, 'Nhập tác giả').max(120),
  publisher: z.string().trim().max(120).default(''),
  year: z.coerce.number().int().min(-3000).max(2100).nullish(),
  pages: z.coerce.number().int().positive().nullish(),
  grams: z.coerce.number().int().positive().default(300),
  description: z.string().trim().max(5_000).default(''),
  about: z.string().trim().max(5_000).default(''),
  fit: z.string().trim().max(300).default(''),
  tags: z.array(z.string()).max(12).default([]).transform((tags) => tags.filter((tag) => TAGS.has(tag))),
  sample: z.string().trim().max(40_000).default(''),
  price: z.coerce.number().int().positive('Giá bán phải lớn hơn 0'),
  salePrice: z.coerce.number().int().positive().nullish(),
  saleEndsAt: z.coerce.date().nullish(),
  featured: z.boolean().default(false),
  cost: z.coerce.number().int().nonnegative().default(0),
  leadTimeDays: z.coerce.number().int().positive().default(5),
  packSize: z.coerce.number().int().positive().default(10),
  categoryId: z.string().min(1, 'Chọn thể loại'),
  active: z.boolean().default(true),
});

const derived = (title: string, author: string, isbn: string) => ({ slug: `${slugify(title)}-${isbn.slice(-5)}`, searchText: stripAccents(`${title} ${author} ${isbn}`).toLowerCase() });

const Listing = Page.extend({
  q: z.string().trim().max(80).optional(),
  category: z.string().optional(),
  author: z.string().max(120).optional(),
  onSale: z.enum(['true']).optional(),
  sort: z.enum(['popular', 'newest', 'rating', 'price-asc', 'price-desc', 'title']).default('popular'),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  inStock: z.enum(['true', 'false']).optional(),
  length: z.enum(['ngan', 'vua', 'dai']).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  tag: z.string().max(40).optional(),
});

const ORDER: Record<z.infer<typeof Listing>['sort'], Prisma.BookOrderByWithRelationInput> = {
  popular: { sold: 'desc' },
  newest: { createdAt: 'desc' },
  rating: { rating: 'desc' },
  'price-asc': { price: 'asc' },
  'price-desc': { price: 'desc' },
  title: { title: 'asc' },
};

function whereFrom(input: z.infer<typeof Listing>): Prisma.BookWhereInput {
  const range = LENGTHS.find((item) => item.value === input.length);
  const terms = stripAccents(input.q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  return {
    AND: terms.map((term) => ({ searchText: { contains: term } })),
    ...(input.category && { category: { slug: input.category } }),
    ...(input.author && { author: input.author }),
    ...(input.onSale && { salePrice: { not: null }, OR: [{ saleEndsAt: null }, { saleEndsAt: { gt: new Date() } }] }),
    ...((input.minPrice !== undefined || input.maxPrice !== undefined) && { price: { gte: input.minPrice, lte: input.maxPrice } }),
    ...(input.inStock === 'true' && { stock: { gt: 0 } }),
    ...(range && { pages: { gte: range.min, ...(Number.isFinite(range.max) && { lte: range.max }) } }),
    ...(input.minRating && { rating: { gte: input.minRating } }),
    ...(input.tag && { tags: { has: input.tag } }),
  };
}

export const books = Router();

books.get(
  '/',
  route(async (req, res) => {
    const input = Listing.parse(req.query);
    const where = { ...whereFrom(input), active: true };
    const [items, total] = await db.$transaction([
      db.book.findMany({ where, include: { category: true }, orderBy: [ORDER[input.sort], { id: 'asc' }], ...slice(input) }),
      db.book.count({ where }),
    ]);
    res.json(paged(items.map(bookCard), total, input));
  }),
);

books.get(
  '/suggest',
  route(async (req, res) => {
    const { q } = z.object({ q: z.string().trim().min(2).max(80) }).parse(req.query);
    const candidates = await db.book.findMany({ where: { ...whereFrom({ q } as never), active: true }, include: { category: true }, take: 50 });
    const ranked = candidates.sort((a, b) => scoreBook(b, q) - scoreBook(a, q)).slice(0, 6);
    res.json(ranked.map(bookCard));
  }),
);

books.get(
  '/categories',
  route(async (_req, res) => {
    const rows = await db.category.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { books: { where: { active: true } } } } } });
    res.json(rows.map(({ id, slug, name, _count }) => ({ id, slug, name, count: _count.books })));
  }),
);

books.get(
  '/authors',
  route(async (_req, res) => {
    const [rows, profiles, best] = await Promise.all([
      db.book.groupBy({ by: ['author'], where: { active: true }, _count: true, _sum: { sold: true } }),
      db.authorProfile.findMany(),
      db.book.findMany({ where: { active: true }, include: { category: true }, orderBy: { sold: 'desc' }, distinct: ['author'] }),
    ]);
    const profileOf = new Map(profiles.map((profile) => [profile.name, profile]));
    const bestOf = new Map(best.map((book) => [book.author, book]));
    res.json(
      rows
        .map((row) => {
          const book = bestOf.get(row.author);
          return { name: row.author, books: row._count, sold: row._sum.sold ?? 0, country: profileOf.get(row.author)?.country ?? '', life: profileOf.get(row.author)?.life ?? '', cover: book ? coverUrl(book, 160) : null, title: book?.title ?? '', category: book?.category.slug ?? '' };
        })
        .sort((a, b) => a.name.localeCompare(b.name, 'vi')),
    );
  }),
);

books.get(
  '/authors/:name',
  route(async (req, res) => {
    const name = req.params.name!;
    const [profile, stats, followers] = await Promise.all([
      db.authorProfile.findUnique({ where: { name } }),
      db.book.aggregate({ where: { author: name, active: true }, _count: true, _sum: { sold: true, pages: true } }),
      db.authorFollow.count({ where: { author: name } }),
    ]);
    if (!profile && !stats._count) throw new HttpError(404, 'Chưa có tác giả này');
    res.json({ name, country: profile?.country ?? '', life: profile?.life ?? '', bio: profile?.bio ?? '', books: stats._count, sold: stats._sum.sold ?? 0, pages: stats._sum.pages ?? 0, followers });
  }),
);

/** "Chọn sách giúp tôi": chấm mọi cuốn còn hàng theo câu trả lời của khách. */
books.get(
  '/pick',
  route(async (req, res) => {
    const answers = z.object({ mood: z.string().max(40).optional(), reader: z.string().max(40).optional(), length: z.string().max(20).optional(), budget: z.coerce.number().int().positive().optional() }).parse(req.query);
    const rows = await db.book.findMany({ where: { active: true, stock: { gt: 0 } }, include: { category: true } });
    const picked = pickBooks(rows.map((book) => ({ ...book, price: priceNow(book).price })), answers, 4);
    res.json(picked.map(({ book, score, reasons }) => ({ score, reasons, description: book.description, book: bookCard(rows.find((row) => row.id === book.id)!) })));
  }),
);

/** Sách hay được mua cùng các cuốn đang có trong giỏ. */
books.get(
  '/together',
  route(async (req, res) => {
    const ids = z.object({ ids: z.string().max(2_000) }).parse(req.query).ids.split(',').filter(Boolean).slice(0, 40);
    const lines = await db.orderLine.groupBy({ by: ['bookId'], where: { bookId: { notIn: ids }, order: { status: { not: 'cancelled' }, lines: { some: { bookId: { in: ids } } } } }, _count: true, orderBy: { _count: { bookId: 'desc' } }, take: 12 });
    const rows = await db.book.findMany({ where: { id: { in: lines.map((line) => line.bookId) }, active: true, stock: { gt: 0 } }, include: { category: true } });
    res.json(lines.flatMap((line) => rows.find((book) => book.id === line.bookId) ?? []).slice(0, 5).map(bookCard));
  }),
);

books.get(
  '/:slug',
  route(async (req, res) => {
    const book = found(await db.book.findFirst({ where: { slug: req.params.slug, active: true }, include: { category: true } }), 'Không tìm thấy sách');
    const buyers = { some: { order: { status: { notIn: ['cancelled'] }, lines: { some: { bookId: book.id } } } } };
    const [profile, collections, events, alsoBought, related] = await Promise.all([
      db.authorProfile.findUnique({ where: { name: book.author } }),
      db.collection.findMany({ where: { books: { some: { bookId: book.id } } }, select: { slug: true, title: true, art: true } }),
      db.event.findMany({ where: { bookId: book.id, published: true, startsAt: { gt: new Date() } }, select: { slug: true, title: true, startsAt: true }, orderBy: { startsAt: 'asc' }, take: 2 }),
      db.book.findMany({ where: { active: true, id: { not: book.id }, lines: buyers }, include: { category: true, lines: { where: { order: { lines: { some: { bookId: book.id } } } }, select: { id: true } } }, take: 40 }),
      db.book.findMany({ where: { categoryId: book.categoryId, active: true, id: { not: book.id } }, include: { category: true }, orderBy: { sold: 'desc' }, take: 5 }),
    ]);
    res.json({
      ...bookCard(book),
      cover: coverUrl(book, 640),
      publisher: book.publisher,
      year: book.year,
      description: book.description,
      about: book.about,
      fit: book.fit,
      tags: book.tags,
      profile: profile && { country: profile.country, life: profile.life, bio: profile.bio },
      collections,
      events,
      sample: book.sample,
      alsoBought: alsoBought.sort((a, b) => b.lines.length - a.lines.length).slice(0, 5).map(bookCard),
      related: related.map(bookCard),
    });
  }),
);

// ---------------------------------------------------------------- quản trị

const upload = multer({
  dest: join(config.STORAGE_DIR, 'tmp'),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => done(null, ['image/jpeg', 'image/png', 'text/csv', 'application/vnd.ms-excel'].includes(file.mimetype)),
});

export const adminBooks = Router();
adminBooks.use(requireLogin('book:write'));

adminBooks.get(
  '/',
  route(async (req, res) => {
    const input = Listing.extend({ active: z.enum(['true', 'false']).optional() }).parse(req.query);
    const where = { ...whereFrom(input), ...(input.active && { active: input.active === 'true' }) };
    const [items, total] = await db.$transaction([
      db.book.findMany({ where, include: { category: true }, orderBy: [ORDER[input.sort], { id: 'asc' }], ...slice(input) }),
      db.book.count({ where }),
    ]);
    res.json(paged(items.map((book) => ({ ...book, cover: coverUrl(book, 160) })), total, input));
  }),
);

adminBooks.post(
  '/',
  route(async (req, res) => {
    const input = BookInput.parse(req.body);
    const book = await db.book.create({ data: { ...input, ...derived(input.title, input.author, input.isbn) }, include: { category: true } });
    await requestCover({ bookId: book.id, version: 1, title: book.title, author: book.author, category: book.category.slug });
    await audit(req.session.email, 'book.create', book.title);
    if (book.active) await announceNewBook(book);
    res.status(201).json(book);
  }),
);

adminBooks.get(
  '/export.csv',
  route(async (_req, res) => {
    const rows = await db.book.findMany({ include: { category: true }, orderBy: { title: 'asc' } });
    const table = [['isbn', 'title', 'author', 'publisher', 'year', 'pages', 'price', 'cost', 'stock', 'category'], ...rows.map((book) => [book.isbn, book.title, book.author, book.publisher, book.year, book.pages, book.price, book.cost, book.stock, book.category.slug])];
    res.type('text/csv').attachment('sach.csv').send(`\uFEFF${toCsv(table)}`);
  }),
);

/** Nhập CSV: dòng lỗi được báo lại, dòng đúng vẫn được ghi. ISBN đã có thì cập nhật. */
adminBooks.post(
  '/import',
  upload.single('file'),
  route(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Chọn một tệp CSV');
    const { readFile, unlink } = await import('node:fs/promises');
    const text = await readFile(req.file.path, 'utf8').finally(() => unlink(req.file!.path));
    const categories = new Map((await db.category.findMany()).map((category) => [category.slug, category.id]));
    const errors: { line: number; error: string }[] = [];
    let created = 0;
    let updated = 0;
    const rows: Record<string, string>[] = csvToObjects(text);
    if (rows.length > 2_000) throw new HttpError(400, 'Mỗi lần nhập tối đa 2.000 dòng');
    for (const [index, row] of rows.entries()) {
      const parsed = BookInput.safeParse({ ...row, year: row.year || null, pages: row.pages || null, categoryId: categories.get(row.category ?? '') ?? '' });
      if (!parsed.success) {
        errors.push({ line: index + 2, error: parsed.error.issues[0]!.message });
        continue;
      }
      const data = { ...parsed.data, ...derived(parsed.data.title, parsed.data.author, parsed.data.isbn) };
      const existing = await db.book.findUnique({ where: { isbn: data.isbn } });
      if (existing) await db.book.update({ where: { id: existing.id }, data });
      else await db.book.create({ data });
      if (existing) updated += 1;
      else created += 1;
    }
    await audit(req.session.email, 'book.import', req.file.originalname, { created, updated, errors: errors.length });
    res.json({ created, updated, errors });
  }),
);

adminBooks.patch(
  '/:id',
  route(async (req, res) => {
    const input = BookInput.partial().parse(req.body);
    const before = found(await db.book.findUnique({ where: { id: req.params.id } }), 'Không tìm thấy sách');
    const merged = { ...before, ...input };
    const book = await db.book.update({ where: { id: before.id }, data: { ...input, ...derived(merged.title, merged.author, merged.isbn) } });
    await audit(req.session.email, 'book.update', book.title, { price: [before.price, book.price], active: [before.active, book.active] });
    const now = priceNow(book).price;
    if (book.active && now < priceNow(before).price) await announcePriceDrop(book, now);
    res.json(book);
  }),
);

adminBooks.post(
  '/:id/cover',
  upload.single('cover'),
  route(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Chọn ảnh JPEG hoặc PNG, tối đa 5 MB');
    const book = found(await db.book.findUnique({ where: { id: req.params.id } }), 'Không tìm thấy sách');
    const folder = join(config.STORAGE_DIR, 'uploads');
    await mkdir(folder, { recursive: true });
    const file = join(folder, `${book.id}-${Date.now()}${extname(req.file.originalname).toLowerCase() === '.png' ? '.png' : '.jpg'}`);
    await rename(req.file.path, file);
    await requestCover({ bookId: book.id, version: book.coverVersion + 1, file, title: book.title, author: book.author });
    await audit(req.session.email, 'book.cover', book.title);
    res.status(202).json({ message: 'Đang xử lý ảnh bìa' });
  }),
);

adminBooks.get('/authors', route(async (_req, res) => {
  const [rows, profiles, follows] = await Promise.all([db.book.groupBy({ by: ['author'], _count: true, _sum: { sold: true } }), db.authorProfile.findMany(), db.authorFollow.groupBy({ by: ['author'], _count: true })]);
  res.json(rows.map((row) => ({ name: row.author, books: row._count, sold: row._sum.sold ?? 0, followers: follows.find((item) => item.author === row.author)?._count ?? 0, country: '', life: '', bio: '', ...profiles.find((profile) => profile.name === row.author) })).sort((a, b) => a.name.localeCompare(b.name, 'vi')));
}));

adminBooks.put(
  '/authors/:name',
  route(async (req, res) => {
    const data = z.object({ country: z.string().trim().max(60), life: z.string().trim().max(60), bio: z.string().trim().max(1_500) }).parse(req.body);
    const name = req.params.name!;
    found(await db.book.findFirst({ where: { author: name } }), 'Chưa có sách của tác giả này');
    const profile = await db.authorProfile.upsert({ where: { name }, create: { name, ...data }, update: data });
    await audit(req.session.email, 'author.update', name);
    res.json(profile);
  }),
);

adminBooks.post(
  '/categories',
  route(async (req, res) => {
    const { name } = z.object({ name: z.string().trim().min(2).max(60) }).parse(req.body);
    res.status(201).json(await db.category.create({ data: { name, slug: slugify(name) } }));
  }),
);

adminBooks.patch(
  '/categories/:id',
  route(async (req, res) => {
    const { name } = z.object({ name: z.string().trim().min(2).max(60) }).parse(req.body);
    res.json(await db.category.update({ where: { id: req.params.id }, data: { name, slug: slugify(name) } }));
  }),
);

adminBooks.delete(
  '/categories/:id',
  route(async (req, res) => {
    const count = await db.book.count({ where: { categoryId: req.params.id } });
    if (count) throw new HttpError(409, `Còn ${count} cuốn thuộc thể loại này, hãy chuyển sách sang thể loại khác trước`);
    await db.category.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);
