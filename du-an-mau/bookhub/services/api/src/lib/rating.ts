import { db, type Tx } from './db';

/** Tính lại điểm trung bình của sách sau khi duyệt, ẩn hoặc xóa một đánh giá. */
export async function refreshRating(bookId: string, tx: Tx = db) {
  const { _avg, _count } = await tx.review.aggregate({ where: { bookId, status: 'approved' }, _avg: { rating: true }, _count: true });
  await tx.book.update({ where: { id: bookId }, data: { rating: _avg.rating ?? 0, ratingCount: _count } });
}
