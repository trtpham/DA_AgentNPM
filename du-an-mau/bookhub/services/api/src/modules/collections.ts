import { slugify } from '@bookhub/shared';
import type { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { found, route } from '../lib/http';
import { requireLogin } from '../middleware/auth';
import { bookCard } from './books';

const withBooks = { books: { where: { book: { active: true } }, orderBy: { position: 'asc' }, include: { book: { include: { category: true } } } } } satisfies Prisma.CollectionInclude;
type Full = Prisma.CollectionGetPayload<{ include: typeof withBooks }>;

/** Thẻ tủ sách: năm bìa đầu để vẽ kệ nhỏ. */
export const collectionCard = ({ id, slug, title, intro, art, books }: Full) => ({
  id, slug, title, intro, art,
  count: books.length,
  books: books.slice(0, 6).map(({ book }) => bookCard(book)),
});

export const findCollections = (where: Prisma.CollectionWhereInput = {}, take?: number) => db.collection.findMany({ where: { books: { some: { book: { active: true } } }, ...where }, include: withBooks, orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }], take });

export const collections = Router();

collections.get('/', route(async (_req, res) => res.json((await findCollections()).map(collectionCard))));

collections.get(
  '/:slug',
  route(async (req, res) => {
    const row = found(await db.collection.findUnique({ where: { slug: req.params.slug }, include: withBooks }), 'Không tìm thấy tủ sách này');
    const others = await findCollections({ id: { not: row.id } }, 3);
    res.json({ ...collectionCard(row), books: row.books.map(({ note, book }) => ({ ...bookCard(book), note, description: book.description, pages: book.pages })), others: others.map(collectionCard) });
  }),
);

// ---------------------------------------------------------------- quản trị

const Input = z.object({
  title: z.string().trim().min(3, 'Tên tủ sách quá ngắn').max(80),
  intro: z.string().trim().min(10, 'Lời giới thiệu quá ngắn').max(400),
  art: z.string().trim().max(40),
  featured: z.boolean().default(true),
  books: z.array(z.object({ bookId: z.string(), note: z.string().trim().max(240).default('') })).min(1, 'Chọn ít nhất một cuốn').max(60),
});

const lines = (books: z.infer<typeof Input>['books']) => [...new Map(books.map((book) => [book.bookId, book])).values()].map(({ bookId, note }, position) => ({ bookId, note, position }));

export const adminCollections = Router();
adminCollections.use(requireLogin('content:write'));

adminCollections.get(
  '/',
  route(async (_req, res) => {
    const rows = await db.collection.findMany({ include: { books: { orderBy: { position: 'asc' }, include: { book: { select: { id: true, title: true, author: true, stock: true, active: true } } } } }, orderBy: { createdAt: 'desc' } });
    res.json(rows.map((row) => ({ ...row, books: row.books.map(({ note, book }) => ({ ...book, note })) })));
  }),
);

adminCollections.post(
  '/',
  route(async (req, res) => {
    const { books, ...input } = Input.parse(req.body);
    const row = await db.collection.create({ data: { ...input, slug: slugify(input.title), books: { create: lines(books) } } });
    await audit(req.session.email, 'collection.create', row.title);
    res.status(201).json(row);
  }),
);

adminCollections.put(
  '/:id',
  route(async (req, res) => {
    const { books, ...input } = Input.parse(req.body);
    const id = req.params.id!;
    const row = await db.$transaction(async (tx) => {
      found(await tx.collection.findUnique({ where: { id } }), 'Không tìm thấy tủ sách này');
      await tx.collectionBook.deleteMany({ where: { collectionId: id } });
      return tx.collection.update({ where: { id }, data: { ...input, books: { create: lines(books) } } });
    });
    await audit(req.session.email, 'collection.update', row.title);
    res.json(row);
  }),
);

adminCollections.delete(
  '/:id',
  route(async (req, res) => {
    const row = await db.collection.delete({ where: { id: req.params.id } });
    await audit(req.session.email, 'collection.delete', row.title);
    res.status(204).end();
  }),
);
