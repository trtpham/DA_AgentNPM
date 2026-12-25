import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book } from './types';

interface RecentState {
  books: Book[];
  see(book: Book): void;
}

/** Tám cuốn xem gần nhất, lưu trên máy của khách. */
export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      books: [],
      // nhận cả dữ liệu trang chi tiết nhưng chỉ giữ các trường cần cho một thẻ sách
      see: ({ id, slug, isbn, title, author, price, original, stock, sold, grams, pages, rating, cover, category }) =>
        set(({ books }) => ({ books: [{ id, slug, isbn, title, author, price, original, stock, sold, grams, pages, rating, cover, category }, ...books.filter((item) => item.id !== id)].slice(0, 8) })),
    }),
    // bản 1: thẻ sách có thêm điểm đánh giá; danh sách lưu từ trước đó thiếu trường này nên bỏ đi
    { name: 'bookhub-recent', version: 1, migrate: () => ({ books: [] }), merge: (saved, current) => ({ ...current, books: ((saved as Partial<RecentState> | undefined)?.books ?? []).filter((book) => book?.slug && book.rating) }) },
  ),
);
