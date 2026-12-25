import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from './api';
import type { Book } from './types';

export interface CartLine {
  book: Pick<Book, 'id' | 'slug' | 'title' | 'author' | 'price' | 'stock' | 'cover'>;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  /** Sách để dành mua sau, không tính vào đơn. */
  later: CartLine['book'][];
  add(book: CartLine['book'], quantity?: number): void;
  setQuantity(id: string, quantity: number): void;
  remove(id: string): void;
  keep(id: string): void;
  unkeep(id: string): void;
  clear(): void;
  /** Lấy lại mã, giá và tồn kho mới nhất; trả về số cuốn phải bỏ vì nhà sách không còn bán. */
  renew(): Promise<number>;
}

const card = ({ id, slug, title, author, price, stock, cover }: CartLine['book']): CartLine['book'] => ({ id, slug, title, author, price, stock, cover });

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      later: [],
      add: ({ id, slug, title, author, price, stock, cover }, quantity = 1) =>
        set(({ lines, later }) => {
          const current = lines.find((line) => line.book.id === id)?.quantity ?? 0;
          const line = { book: { id, slug, title, author, price, stock, cover }, quantity: Math.min(current + quantity, stock) };
          return { lines: current ? lines.map((item) => (item.book.id === id ? line : item)) : [...lines, line], later: later.filter((book) => book.id !== id) };
        }),
      setQuantity: (id, quantity) =>
        set(({ lines }) => ({ lines: lines.map((line) => (line.book.id === id ? { ...line, quantity: Math.max(1, Math.min(quantity, line.book.stock)) } : line)) })),
      remove: (id) => set(({ lines }) => ({ lines: lines.filter((line) => line.book.id !== id) })),
      keep: (id) =>
        set(({ lines, later }) => {
          const line = lines.find((item) => item.book.id === id);
          return line ? { lines: lines.filter((item) => item !== line), later: [line.book, ...later.filter((book) => book.id !== id)] } : {};
        }),
      unkeep: (id) => set(({ later }) => ({ later: later.filter((book) => book.id !== id) })),
      clear: () => set({ lines: [] }),
      renew: async () => {
        const slugs = [...new Set([...get().lines.map((line) => line.book), ...get().later].map((book) => book.slug))];
        // null: không còn bán; undefined: chưa hỏi được máy chủ, cứ giữ nguyên
        const answers = await Promise.all(slugs.map((slug) => api.book(slug).then(card, (error: Error) => (error.cause === 404 ? null : undefined))));
        const found = new Map(slugs.map((slug, index) => [slug, answers[index]]));
        const fresh = (book: CartLine['book']) => (found.get(book.slug) === undefined ? book : found.get(book.slug));
        const before = get().lines.length;
        set(({ lines, later }) => ({
          lines: lines.flatMap(({ book: old, quantity }) => {
            const book = fresh(old);
            return book ? [{ book, quantity: Math.max(1, Math.min(quantity, book.stock)) }] : [];
          }),
          later: later.flatMap((old) => fresh(old) ?? []),
        }));
        return before - get().lines.length;
      },
    }),
    {
      name: 'bookhub-cart',
      // dòng nào trong máy khách bị hỏng thì bỏ riêng dòng đó, không để cả trang vỡ theo
      merge: (saved, current) => {
        const { lines, later } = (saved ?? {}) as Partial<CartState>;
        const whole = (book?: CartLine['book'] | null) => Boolean(book?.id && book.slug && book.price);
        return { ...current, lines: (Array.isArray(lines) ? lines : []).filter((line) => whole(line?.book) && line.quantity > 0), later: (Array.isArray(later) ? later : []).filter(whole) };
      },
    },
  ),
);

export const cartCount = (state: CartState) => state.lines.reduce((total, line) => total + line.quantity, 0);
