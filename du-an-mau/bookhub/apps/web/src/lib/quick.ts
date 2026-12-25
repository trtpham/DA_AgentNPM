import { create } from 'zustand';
import type { Book } from './types';

/** Cuốn đang mở ở khung xem nhanh. */
export const useQuick = create<{ book: Book | null; open(book: Book): void; close(): void }>()((set) => ({
  book: null,
  open: (book) => set({ book }),
  close: () => set({ book: null }),
}));
