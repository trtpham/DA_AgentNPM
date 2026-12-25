import { Link } from 'react-router-dom';
import type { Book } from '../lib/types';
import { BookCard } from './BookCard';

/** Một hàng sách có tiêu đề, dùng ở trang chủ và trang sách. */
export function Shelf({ title, books, more }: { title: string; books: Book[]; more?: { to: string; label: string } }) {
  if (!books.length) return null;
  return (
    <section className="mt-16">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-4xl">{title}</h2>
        {more && <Link to={more.to} className="font-display text-xl whitespace-nowrap text-brand underline decoration-hoe decoration-3 underline-offset-4 hover:decoration-son">{more.label}</Link>}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-7 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">{books.map((book) => <BookCard key={book.id} book={book} />)}</div>
    </section>
  );
}
