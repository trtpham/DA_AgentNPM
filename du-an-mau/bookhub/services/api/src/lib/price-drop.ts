import { formatVnd } from '@bookhub/shared';
import type { Book } from '@prisma/client';
import { db } from './db';
import { notify } from './notify';
import { requestMail } from './queue';

/** Báo cho khách đã lưu sách ở giá cao hơn giá đang bán. */
export async function announcePriceDrop(book: Book, price: number) {
  const wishes = await db.wish.findMany({ where: { bookId: book.id, savedPrice: { gt: price } }, include: { user: true } });
  for (const { user, savedPrice } of wishes) {
    await notify(user.id, `"${book.title}" vừa giảm giá`, `Giá mới ${formatVnd(price)}, thấp hơn lúc bạn lưu ${formatVnd(savedPrice - price)}.`, `/sach/${book.slug}`);
    await requestMail('price-drop', user.email, { name: user.name, title: book.title, slug: book.slug, price, saved: savedPrice });
  }
}

/** Báo cho người theo dõi tác giả khi nhà sách có cuốn mới. */
export async function announceNewBook(book: Book) {
  const follows = await db.authorFollow.findMany({ where: { author: book.author } });
  for (const { userId } of follows) await notify(userId, `${book.author} có sách mới ở BookHub`, `"${book.title}" vừa lên kệ.`, `/sach/${book.slug}`);
}
