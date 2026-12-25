import { localDay, readingStreak } from '@bookhub/shared';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';
import { HttpError, found, route } from '../lib/http';
import { requireLogin } from '../middleware/auth';
import { bookCard } from './books';

/** Tủ sách cá nhân và lịch đọc của khách. */
export const shelf = Router();
shelf.use(requireLogin());

shelf.get(
  '/',
  route(async (req, res) => {
    const { userId } = req.session;
    const today = localDay();
    const since = localDay(new Date(Date.now() - 370 * 86_400_000));
    const [{ yearGoal }, rows, log, bought] = await Promise.all([
      db.user.findUniqueOrThrow({ where: { id: userId } }),
      db.reading.findMany({ where: { userId }, include: { book: { include: { category: true } } }, orderBy: { updatedAt: 'desc' } }),
      db.readingLog.findMany({ where: { userId, day: { gte: since } }, orderBy: { day: 'asc' }, select: { day: true, pages: true } }),
      db.book.findMany({ where: { active: true, lines: { some: { order: { userId, status: 'delivered' } } }, readings: { none: { userId } } }, include: { category: true }, take: 12 }),
    ]);
    const year = today.slice(0, 4);
    const doneThisYear = rows.filter((row) => row.status === 'done' && row.finishedAt && localDay(row.finishedAt).startsWith(year)).length;
    res.json({
      goal: yearGoal,
      doneThisYear,
      pagesThisYear: log.filter((row) => row.day.startsWith(year)).reduce((sum, row) => sum + row.pages, 0),
      streak: readingStreak(log.map((row) => row.day), today),
      today,
      log,
      items: rows.map(({ status, page, note, finishedAt, updatedAt, book }) => ({ status, page, note, finishedAt, updatedAt, pages: book.pages, book: bookCard(book) })),
      bought: bought.map(bookCard),
    });
  }),
);

shelf.put(
  '/goal',
  route(async (req, res) => {
    const { goal } = z.object({ goal: z.number().int().min(0).max(365, 'Tối đa 365 cuốn một năm') }).parse(req.body);
    await db.user.update({ where: { id: req.session.userId }, data: { yearGoal: goal } });
    res.status(204).end();
  }),
);

/** Xếp sách vào tủ hoặc ghi tiến độ. Đọc thêm bao nhiêu trang thì cộng bấy nhiêu vào lịch đọc hôm nay. */
shelf.put(
  '/:bookId',
  route(async (req, res) => {
    const input = z.object({ status: z.enum(['want', 'reading', 'done']).optional(), page: z.number().int().min(0).optional(), note: z.string().trim().max(500).optional() }).parse(req.body);
    const key = { userId: req.session.userId, bookId: req.params.bookId! };
    const book = found(await db.book.findUnique({ where: { id: key.bookId } }), 'Không tìm thấy sách');
    const total = book.pages ?? 0;
    if (input.page && total && input.page > total) throw new HttpError(400, `Cuốn này có ${total} trang`);
    await db.$transaction(async (tx) => {
      const before = await tx.reading.findUnique({ where: { userId_bookId: key } });
      let status = input.status ?? before?.status ?? 'want';
      let page = input.page ?? before?.page ?? 0;
      if (!input.status && page > 0) status = total && page >= total ? 'done' : 'reading';
      if (status === 'done' && total) page = total;
      if (status === 'want') page = 0;
      const finishedAt = status === 'done' ? (before?.status === 'done' ? before.finishedAt : new Date()) : null;
      const data = { status, page, finishedAt, ...(input.note !== undefined && { note: input.note }) };
      await tx.reading.upsert({ where: { userId_bookId: key }, create: { ...key, ...data }, update: data });
      // chỉ tính trang khi khách ghi tiến độ; bấm thẳng "Đã đọc" cho sách cũ không làm phồng lịch đọc
      const read = input.page === undefined ? 0 : page - (before?.page ?? 0);
      if (read > 0) await tx.readingLog.upsert({ where: { userId_day: { userId: key.userId, day: localDay() } }, create: { userId: key.userId, day: localDay(), pages: read }, update: { pages: { increment: read } } });
    });
    res.status(204).end();
  }),
);

shelf.delete(
  '/:bookId',
  route(async (req, res) => {
    await db.reading.deleteMany({ where: { userId: req.session.userId, bookId: req.params.bookId } });
    res.status(204).end();
  }),
);
