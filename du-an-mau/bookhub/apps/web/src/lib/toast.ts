import { create } from 'zustand';

interface Toast {
  id: number;
  text: string;
  link?: { to: string; label: string };
  /** Nút làm ngay tại chỗ, ví dụ hoàn tác. */
  act?: { label: string; run(): void };
}

interface ToastState {
  items: Toast[];
  show(text: string, link?: Toast['link'], act?: Toast['act']): void;
  close(id: number): void;
}

let sequence = 0;

export const useToasts = create<ToastState>()((set, get) => ({
  items: [],
  show: (text, link, act) => {
    const id = (sequence += 1);
    set(({ items }) => ({ items: [...items.slice(-2), { id, text, link, act }] }));
    setTimeout(() => get().close(id), act ? 7_000 : 4_000);
  },
  close: (id) => set(({ items }) => ({ items: items.filter((item) => item.id !== id) })),
}));
