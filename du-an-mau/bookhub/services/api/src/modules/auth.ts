import { normalizePhone } from '@bookhub/shared';
import bcrypt from 'bcrypt';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../lib/db';
import { HttpError, route } from '../lib/http';
import { pageUrl, peekSubject, readLink, signLink } from '../lib/links';
import { requestMail } from '../lib/queue';
import { requireLogin, signSession } from '../middleware/auth';

const Password = z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự').max(72, 'Mật khẩu quá dài');
const Login = z.object({ email: z.string().trim().toLowerCase().email('Email không hợp lệ'), password: z.string().min(1, 'Nhập mật khẩu') });
const Register = Login.extend({ password: Password, name: z.string().trim().min(2, 'Nhập họ tên').max(80) });
const ROUNDS = 12;
const DUMMY_HASH = bcrypt.hashSync('tai-khoan-khong-ton-tai', ROUNDS);

const present = (user: { id: string; email: string; name: string; phone: string | null; role: string; points: number; verifiedAt: Date | null }) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  phone: user.phone,
  role: user.role,
  points: user.points,
  verified: user.verifiedAt !== null,
});

const sendVerification = (user: { id: string; email: string; name: string }) => requestMail('verify-email', user.email, { name: user.name, link: pageUrl('/xac-minh', signLink('verify', user.id, user.email, '3d')) });

export const auth = Router();
const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 50, standardHeaders: true, legacyHeaders: false, message: { error: 'Thử quá nhiều lần, vui lòng đợi 15 phút' } });

auth.post(
  '/register',
  limiter,
  route(async (req, res) => {
    const { email, password, name } = Register.parse(req.body);
    if (await db.user.findUnique({ where: { email } })) throw new HttpError(409, 'Email này đã có tài khoản');
    const user = await db.user.create({ data: { email, name, passwordHash: await bcrypt.hash(password, ROUNDS) } });
    await sendVerification(user);
    res.status(201).json({ token: signSession({ userId: user.id, email, role: user.role }), user: present(user) });
  }),
);

auth.post(
  '/login',
  limiter,
  route(async (req, res) => {
    const { email, password } = Login.parse(req.body);
    const user = await db.user.findUnique({ where: { email } });
    // so sánh cả khi không có tài khoản để thời gian trả lời không lộ email nào tồn tại
    const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches || user.disabled) throw new HttpError(401, 'Sai email hoặc mật khẩu');
    res.json({ token: signSession({ userId: user.id, email, role: user.role }), user: present(user) });
  }),
);

auth.get(
  '/me',
  requireLogin(),
  route(async (req, res) => {
    res.json(present(await db.user.findUniqueOrThrow({ where: { id: req.session.userId } })));
  }),
);

auth.patch(
  '/me',
  requireLogin(),
  route(async (req, res) => {
    const input = z.object({ name: z.string().trim().min(2).max(80), phone: z.string().trim().optional() }).parse(req.body);
    const phone = input.phone ? normalizePhone(input.phone) : null;
    if (input.phone && !phone) throw new HttpError(400, 'Số điện thoại không hợp lệ');
    res.json(present(await db.user.update({ where: { id: req.session.userId }, data: { name: input.name, phone } })));
  }),
);

auth.post(
  '/password',
  limiter,
  requireLogin(),
  route(async (req, res) => {
    const input = z.object({ current: z.string(), next: Password }).parse(req.body);
    const user = await db.user.findUniqueOrThrow({ where: { id: req.session.userId } });
    if (!(await bcrypt.compare(input.current, user.passwordHash))) throw new HttpError(400, 'Mật khẩu hiện tại không đúng');
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(input.next, ROUNDS), passwordAt: new Date() } });
    // các phiên khác bị đăng xuất; phiên này nhận mã mới
    res.json({ token: signSession({ userId: user.id, email: user.email, role: user.role }) });
  }),
);

/** Luôn trả cùng một câu, dù email có tài khoản hay không. */
auth.post(
  '/forgot',
  limiter,
  route(async (req, res) => {
    const { email } = Login.pick({ email: true }).parse(req.body);
    const user = await db.user.findUnique({ where: { email } });
    if (user && !user.disabled) await requestMail('reset-password', email, { name: user.name, link: pageUrl('/dat-lai-mat-khau', signLink('reset', user.id, user.passwordHash)) });
    res.json({ message: 'Nếu email này có tài khoản, bạn sẽ nhận được liên kết đặt lại mật khẩu trong vài phút.' });
  }),
);

auth.post(
  '/reset',
  limiter,
  route(async (req, res) => {
    const { token, password } = z.object({ token: z.string(), password: Password }).parse(req.body);
    const user = await db.user.findUnique({ where: { id: peekSubject(token) ?? '' } });
    if (!user || user.disabled || !readLink('reset', token, user.passwordHash)) throw new HttpError(400, 'Liên kết đã hết hạn hoặc đã được dùng');
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, ROUNDS), passwordAt: new Date(), verifiedAt: user.verifiedAt ?? new Date() } });
    res.status(204).end();
  }),
);

auth.post(
  '/verify',
  route(async (req, res) => {
    const { token } = z.object({ token: z.string() }).parse(req.body);
    const user = await db.user.findUnique({ where: { id: peekSubject(token) ?? '' } });
    if (!user || !readLink('verify', token, user.email)) throw new HttpError(400, 'Liên kết xác minh đã hết hạn');
    await db.user.update({ where: { id: user.id }, data: { verifiedAt: user.verifiedAt ?? new Date() } });
    res.status(204).end();
  }),
);

auth.post(
  '/verify/resend',
  limiter,
  requireLogin(),
  route(async (req, res) => {
    const user = await db.user.findUniqueOrThrow({ where: { id: req.session.userId } });
    if (user.verifiedAt) throw new HttpError(400, 'Email đã được xác minh');
    await sendVerification(user);
    res.status(204).end();
  }),
);
