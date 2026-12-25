import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { db } from '../lib/db';
import { found, route } from '../lib/http';
import { notify } from '../lib/notify';
import { Page, paged, slice } from '../lib/pagination';
import { announce } from '../realtime';
import { requireLogin } from '../middleware/auth';

export const questions = Router();
const limiter = rateLimit({ windowMs: 60 * 60_000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Bạn hỏi quá nhanh, vui lòng thử lại sau' } });

/** Câu đã có lời đáp hiện công khai; câu chưa đáp chỉ người hỏi thấy ở trang tài khoản. */
questions.get(
  '/book/:bookId',
  route(async (req, res) => {
    const rows = await db.question.findMany({ where: { bookId: req.params.bookId, answer: { not: null } }, include: { user: { select: { name: true } } }, orderBy: { answeredAt: 'desc' }, take: 30 });
    res.json(rows.map(({ id, body, answer, answeredAt, createdAt, user }) => ({ id, body, answer, answeredAt, createdAt, name: user.name })));
  }),
);

questions.get(
  '/mine',
  requireLogin(),
  route(async (req, res) => {
    const rows = await db.question.findMany({ where: { userId: req.session.userId }, include: { book: { select: { slug: true, title: true } } }, orderBy: { createdAt: 'desc' }, take: 50 });
    res.json(rows.map(({ id, body, answer, answeredAt, createdAt, book }) => ({ id, body, answer, answeredAt, createdAt, book })));
  }),
);

questions.post(
  '/book/:bookId',
  requireLogin(),
  limiter,
  route(async (req, res) => {
    const { body } = z.object({ body: z.string().trim().min(8, 'Câu hỏi quá ngắn').max(500) }).parse(req.body);
    const book = found(await db.book.findFirst({ where: { id: req.params.bookId, active: true } }), 'Không tìm thấy sách');
    const question = await db.question.create({ data: { userId: req.session.userId, bookId: book.id, body } });
    announce('question', { id: question.id, title: book.title });
    res.status(201).json({ message: 'Đã gửi câu hỏi. Bạn nhận thông báo khi nhà sách trả lời.' });
  }),
);

export const adminQuestions = Router();
adminQuestions.use(requireLogin('content:write'));

adminQuestions.get(
  '/',
  route(async (req, res) => {
    const input = Page.extend({ open: z.enum(['true', 'false']).default('true') }).parse(req.query);
    const where = { answeredAt: input.open === 'true' ? null : { not: null } };
    const [items, total] = await db.$transaction([
      db.question.findMany({ where, include: { user: { select: { name: true, email: true } }, book: { select: { title: true, slug: true } } }, orderBy: { createdAt: input.open === 'true' ? 'asc' : 'desc' }, ...slice(input) }),
      db.question.count({ where }),
    ]);
    res.json(paged(items, total, input));
  }),
);

/** Trả lời hoặc sửa câu trả lời; người hỏi chỉ được báo ở lần đầu. */
adminQuestions.put(
  '/:id/answer',
  route(async (req, res) => {
    const { answer } = z.object({ answer: z.string().trim().min(3, 'Câu trả lời quá ngắn').max(1_000) }).parse(req.body);
    const before = found(await db.question.findUnique({ where: { id: req.params.id }, include: { book: true } }), 'Không tìm thấy câu hỏi');
    const row = await db.question.update({ where: { id: before.id }, data: { answer, answeredBy: req.session.email, answeredAt: before.answeredAt ?? new Date() } });
    if (!before.answeredAt) await notify(before.userId, `Câu hỏi về "${before.book.title}" đã có lời đáp`, answer.slice(0, 140), `/sach/${before.book.slug}#hoi-dap`);
    await audit(req.session.email, 'question.answer', before.book.title);
    res.json(row);
  }),
);

adminQuestions.delete(
  '/:id',
  route(async (req, res) => {
    const row = await db.question.delete({ where: { id: req.params.id }, include: { book: { select: { title: true } } } });
    await audit(req.session.email, 'question.delete', row.book.title);
    res.status(204).end();
  }),
);
