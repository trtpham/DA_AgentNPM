import { announce } from '../realtime';
import { db } from './db';

/** Lưu thông báo vào tài khoản khách và đẩy ngay nếu khách đang mở trang. */
export async function notify(userId: string, title: string, body: string, link?: string) {
  const notice = await db.notice.create({ data: { userId, title, body, link } });
  announce('notice', { id: notice.id, title }, userId);
}
