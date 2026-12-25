import { useCart } from './cart';
import { flyToCart } from './fly';
import { useToasts } from './toast';
import type { Book } from './types';

/** Thêm vào giỏ kèm phản hồi: bìa bay vào giỏ và một dòng báo có liên kết. */
export function useAddToCart() {
  const add = useCart((state) => state.add);
  const show = useToasts((state) => state.show);
  return (book: Book, quantity = 1, from: Element | null = null) => {
    add(book, quantity);
    flyToCart(from);
    show(`Đã thêm "${book.title}" vào giỏ`, { to: '/gio-hang', label: 'Xem giỏ' });
  };
}
