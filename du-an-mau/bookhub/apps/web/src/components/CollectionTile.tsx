import { categoryTone } from '@bookhub/shared';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { CollectionCard } from '../lib/types';
import { Cover } from './Cover';

/** Tủ sách theo chủ đề: các bìa xòe như bài, rê chuột thì xòe rộng thêm. */
export function CollectionTile({ collection, large = false, className = '' }: { collection: CollectionCard; large?: boolean; className?: string }) {
  const tone = categoryTone(collection.art);
  const books = collection.books.slice(0, large ? 5 : 4);
  return (
    <Link to={`/tu-sach/${collection.slug}`} className={`group flex min-h-[320px] flex-col justify-between overflow-hidden rounded-lg p-6 ${className}`} style={{ background: tone.ground, color: tone.ink }}>
      <span>
        <span className={`block font-display leading-none group-hover:underline ${large ? 'text-5xl' : 'text-4xl'}`}>{collection.title}</span>
        <span className="mt-2 line-clamp-3 max-w-md leading-snug">{collection.intro}</span>
      </span>
      <span className="fan -mb-16 flex justify-center pt-6 pl-10" style={{ '--mid': (books.length - 1) / 2 } as CSSProperties}>
        {books.map((book, index) => <span key={book.id} className={`-ml-10 shrink-0 shadow-lg ${large ? 'w-32' : 'w-26'}`} style={{ '--i': index } as CSSProperties}><Cover src={book.cover} title={book.title} className="w-full" /></span>)}
      </span>
    </Link>
  );
}
