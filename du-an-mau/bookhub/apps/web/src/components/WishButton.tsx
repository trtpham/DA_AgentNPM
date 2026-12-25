import type { Book } from '../lib/types';
import { useWish } from '../lib/useWish';
import { Icon } from './Icon';

export function WishButton({ book, className = '', size = 'size-6' }: { book: Pick<Book, 'id' | 'title'>; className?: string; size?: string }) {
  const { wished, toggle, busy } = useWish(book);
  const label = wished ? `Bỏ ${book.title} khỏi yêu thích` : `Lưu ${book.title} vào yêu thích`;
  return (
    <button type="button" aria-pressed={wished} aria-label={label} title={wished ? 'Bỏ yêu thích' : 'Yêu thích'} disabled={busy} onClick={toggle} className={`text-son ${className}`}>
      <span key={String(wished)} className={wished ? 'bump block' : 'block'}><Icon name="heart" filled={wished} className={size} /></span>
    </button>
  );
}
