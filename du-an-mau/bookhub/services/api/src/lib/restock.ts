import { db } from './db';
import { notify } from './notify';
import { requestMail } from './queue';

/** Báo cho khách đã đăng ký chờ khi sách có hàng trở lại. Mỗi lượt đăng ký chỉ báo một lần. */
export async function announceRestock(bookIds: string[]) {
  const alerts = await db.stockAlert.findMany({ where: { bookId: { in: bookIds }, book: { stock: { gt: 0 }, active: true } }, include: { user: true, book: true } });
  for (const { user, book } of alerts) {
    const { count } = await db.stockAlert.deleteMany({ where: { userId: user.id, bookId: book.id } });
    if (!count) continue;
    await notify(user.id, `"${book.title}" đã có hàng`, `Còn ${book.stock} cuốn. Đặt sớm để không lỡ.`, `/sach/${book.slug}`);
    await requestMail('back-in-stock', user.email, { name: user.name, title: book.title, slug: book.slug });
  }
}
