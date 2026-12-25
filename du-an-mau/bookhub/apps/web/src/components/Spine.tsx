import { coverTone, seedOf } from '@bookhub/shared';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../lib/types';

/** Gáy dày theo số trang thật; chữ trên gáy co lại cho vừa chiều cao. */
export function measureSpine(book: Pick<Book, 'title' | 'pages'>, full = 268) {
  const seed = seedOf(book.title);
  const spine = Math.round(Math.min(72, Math.max(28, 20 + (book.pages ?? 200) / 26)) * Math.min(1, full / 240));
  const height = Math.round(full * (0.84 + (seed % 5) * 0.034));
  const fontSize = Math.min(spine * 0.66, 34, (height - 78 * (full / 268)) / (book.title.length * 0.4));
  return { seed, spine, height, fontSize };
}

export function SpineFace({ book, full }: { book: Pick<Book, 'title' | 'pages'>; full?: number }) {
  const { seed, spine, fontSize } = measureSpine(book, full);
  const tone = coverTone(book.title);
  return (
    <>
      <span className="w-full space-y-1">
        <span className="block h-1.5 w-full" style={{ background: tone.first }} />
        {seed % 2 === 0 && <span className="block h-0.5 w-full" style={{ background: tone.ink }} />}
      </span>
      <span className="font-display leading-none whitespace-nowrap [writing-mode:vertical-rl]" style={{ fontSize, transform: 'rotate(180deg)' }}>{book.title}</span>
      <span className="block" style={{ width: spine * 0.4, height: spine * 0.4, background: tone.second, borderRadius: seed % 3 ? '50%' : 0 }} />
    </>
  );
}

/** Một gáy sách đứng trên kệ, bấm vào thì mở trang sách. */
export function Spine({ book, full = 220, order = 0 }: { book: Book; full?: number; order?: number }) {
  const { spine, height } = measureSpine(book, full);
  const tone = coverTone(book.title);
  return (
    <Link
      to={`/sach/${book.slug}`}
      state={{ book }}
      title={`${book.title}, ${book.author}`}
      className="spine flex flex-col items-center justify-between py-2.5"
      style={{ width: spine, height, color: tone.ink, '--ground': tone.ground, '--order': Math.min(order, 30) } as CSSProperties}
    >
      <SpineFace book={book} full={full} />
    </Link>
  );
}

/** Nhiều gáy xếp thành nhiều tầng kệ, tự xuống tầng khi hết chỗ. */
export function SpineRows({ books, full = 220 }: { books: Book[]; full?: number }) {
  return (
    <div className="spine-rows" style={{ '--row': `${full + 34}px`, '--full': `${full + 14}px` } as CSSProperties}>
      {books.map((book, index) => <span key={book.id} className="flex items-end" style={{ height: full + 14, marginBottom: 20 }}><Spine book={book} full={full} order={index} /></span>)}
    </div>
  );
}
