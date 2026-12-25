import { formatVnd } from '@bookhub/shared';
import type { Book } from '../lib/types';

export function Price({ book, large = false, light = false }: { book: Pick<Book, 'price' | 'original'>; large?: boolean; light?: boolean }) {
  return (
    <span className={`tabular-nums ${large ? 'flex flex-wrap items-baseline gap-3' : 'leading-tight'}`}>
      <span className={`font-semibold ${large ? 'font-display text-4xl leading-none' : ''} ${book.original ? (light ? 'text-hoe' : 'text-son') : ''}`}>{formatVnd(book.price)}</span>
      {book.original && (
        <>
          <s className={`${light ? 'opacity-70' : 'text-stone-500'} ${large ? 'text-lg' : 'block text-sm'}`}>{formatVnd(book.original)}</s>
          {large && <span className="rounded-full bg-son px-3 py-1 font-display text-lg leading-none text-white">Giảm {Math.round((1 - book.price / book.original) * 100)}%</span>}
        </>
      )}
    </span>
  );
}
