import { can } from '@bookhub/shared';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../lib/config';
import { db } from '../lib/db';

export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN';

export interface Session {
  userId: string;
  email: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      session: Session;
    }
  }
}

export const signSession = (session: Session) => jwt.sign(session, config.JWT_SECRET, { algorithm: 'HS256', expiresIn: '8h' });

export function readSession(token: string): Session & { issuedAt: number } {
  const { userId, email, role, iat = 0 } = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] }) as Session & jwt.JwtPayload;
  return { userId, email, role, issuedAt: iat * 1_000 };
}

/** Yêu cầu đăng nhập; nếu có `permission` thì kiểm thêm quyền. Vai trò đọc lại từ cơ sở dữ liệu nên khóa tài khoản có hiệu lực ngay. */
export function requireLogin(permission?: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    if (!token) return void res.status(401).json({ error: 'Bạn chưa đăng nhập' });
    try {
      const { userId, issuedAt } = readSession(token);
      const user = await db.user.findUnique({ where: { id: userId } });
      if (!user || user.disabled) return void res.status(401).json({ error: 'Tài khoản không còn hoạt động' });
      // iat chỉ chính xác tới giây nên cho lệch một giây
      if (issuedAt + 1_000 < user.passwordAt.getTime()) return void res.status(401).json({ error: 'Mật khẩu đã đổi, vui lòng đăng nhập lại' });
      if (permission && !can(user.role, permission)) return void res.status(403).json({ error: 'Bạn không có quyền làm việc này' });
      req.session = { userId, email: user.email, role: user.role };
      next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) return void res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn' });
      next(error);
    }
  };
}
