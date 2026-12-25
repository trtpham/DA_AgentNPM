import { useState } from 'react';
import { create } from 'zustand';
import type { Book } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { useWish } from '../lib/useWish';
import { Icon } from './Icon';

/** Cuốn sách đang được cầm kéo trên trang. */
export const useCarry = create<{ book: Book | null; pick(book: Book | null): void }>()((set) => ({ book: null, pick: (book) => set({ book }) }));

/** Khay hiện lên khi khách nhấc một cuốn: thả vào giỏ hoặc vào danh sách yêu thích. */
export function CartDrop() {
  const book = useCarry((state) => state.book);
  const pick = useCarry((state) => state.pick);
  const addToCart = useAddToCart();
  const [over, setOver] = useState<'cart' | 'wish' | null>(null);
  const wish = useWish(book ?? { id: '', title: '' });
  const drop = (kind: 'cart' | 'wish') => {
    if (!book) return;
    if (kind === 'cart') addToCart(book);
    else wish.toggle();
    setOver(null);
    pick(null);
  };
  const zone = (kind: 'cart' | 'wish', icon: 'cart' | 'heart', label: string, busy: boolean) => (
    <div
      onDragOver={(event) => { if (!busy) { event.preventDefault(); setOver(kind); } }}
      onDragLeave={() => setOver(null)}
      onDrop={(event) => { event.preventDefault(); drop(kind); }}
      data-over={over === kind}
      className={`carry-zone ${busy ? 'opacity-50' : ''}`}
    >
      <Icon name={icon} className="size-9" /><span>{label}</span>
    </div>
  );
  return (
    <div aria-hidden className="carry" data-open={Boolean(book)}>
      {zone('cart', 'cart', book && !book.stock ? 'Hết hàng' : 'Thả vào giỏ', !book?.stock)}
      {zone('wish', 'heart', 'Để dành', false)}
    </div>
  );
}
