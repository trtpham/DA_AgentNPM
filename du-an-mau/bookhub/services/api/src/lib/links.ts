import jwt from 'jsonwebtoken';
import { config } from './config';

type Purpose = 'reset' | 'verify' | 'unsubscribe';

/**
 * Liên kết gửi qua email. `salt` được trộn vào khóa ký: với đặt lại mật khẩu đó là mã băm hiện tại,
 * nên liên kết tự hết hiệu lực ngay khi mật khẩu đổi.
 */
export const signLink = (purpose: Purpose, subject: string, salt = '', expiresIn: jwt.SignOptions['expiresIn'] = '1h') =>
  jwt.sign({ purpose }, config.JWT_SECRET + purpose + salt, { algorithm: 'HS256', subject, expiresIn });

/** Đọc chủ thể mà chưa kiểm chữ ký, chỉ dùng để tìm `salt`. */
export const peekSubject = (token: string) => {
  const payload = jwt.decode(token);
  return typeof payload === 'object' ? (payload?.sub ?? null) : null;
};

export function readLink(purpose: Purpose, token: string, salt = ''): string | null {
  try {
    return (jwt.verify(token, config.JWT_SECRET + purpose + salt, { algorithms: ['HS256'] }) as jwt.JwtPayload).sub ?? null;
  } catch {
    return null;
  }
}

export const pageUrl = (path: string, token: string) => `${config.PUBLIC_URL}${path}?ma=${encodeURIComponent(token)}`;
