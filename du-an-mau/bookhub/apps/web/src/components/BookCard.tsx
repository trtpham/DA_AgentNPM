import { type PointerEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useViewTransitionState } from 'react-router-dom';
import { useCart } from '../lib/cart';
import { calm } from '../stage/loop';
import { useCarry } from './CartDrop';
import { useQuick } from '../lib/quick';
import type { Book } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { Price } from './Price';
import { WishButton } from './WishButton';

export function BookCard({ book }: { book: Book }) {
  const { t } = useTranslation();
  const root = useRef<HTMLElement>(null);
  const addToCart = useAddToCart();
  const peek = useQuick((state) => state.open);
  const inCart = useCart((state) => state.lines.find((line) => line.book.id === book.id)?.quantity ?? 0);
  const carry = useCarry((state) => state.pick);
  /** Bìa nghiêng theo chuột như cầm trên tay. */
  const lean = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || calm()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [(event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5];
    event.currentTarget.style.setProperty('--ry', `${x * 30 - 8}deg`);
    event.currentTarget.style.setProperty('--rx', `${y * -18}deg`);
    event.currentTarget.style.setProperty('--shine', `${(x + 0.5) * 100}% ${(y + 0.5) * 100}%`);
  };
  const rest = (event: PointerEvent<HTMLElement>) => ['--rx', '--ry'].forEach((name) => event.currentTarget.style.removeProperty(name));
  const soldOut = book.stock === 0;
  const to = `/sach/${book.slug}`;
  const moving = useViewTransitionState(to);
  return (
    <article ref={root} className="book-card relative flex flex-col">
      <div className="relative">
        <Link to={to} state={{ book }} viewTransition tabIndex={-1} aria-hidden className="book-hold block" onPointerMove={lean} onPointerLeave={rest} onDragStart={(event) => { event.dataTransfer.setData('text/plain', book.title); event.dataTransfer.effectAllowed = 'copy'; const image = event.currentTarget.querySelector('img'); if (image) event.dataTransfer.setDragImage(image, 60, 80); setTimeout(() => carry(book)); }} onDragEnd={() => carry(null)}>
          <span className="book3d" style={{ viewTransitionName: moving ? 'cover' : undefined }}>
            <Cover src={book.cover} title={book.title} className={`w-full ${soldOut ? 'opacity-60 grayscale' : ''}`} />
          </span>
        </Link>
        {book.original && <span className="pointer-events-none absolute -right-3 -bottom-3 grid size-12 rotate-12 place-items-center rounded-full bg-son font-display text-xl text-white">-{Math.round((1 - book.price / book.original) * 100)}%</span>}
        <span className="book-card-tools absolute top-2 -right-2 flex flex-col gap-1.5">
          <WishButton book={book} size="size-5" className="grid size-9 place-items-center rounded-full bg-white shadow-md hover:bg-stone-100" />
          <button type="button" onClick={() => peek(book)} aria-label={`Xem nhanh ${book.title}`} title="Xem nhanh" className="grid size-9 place-items-center rounded-full bg-white text-brand shadow-md hover:bg-stone-100"><Icon name="eye" className="size-5" /></button>
        </span>
      </div>
      <h3 className="mt-4 line-clamp-2 leading-snug font-semibold"><Link to={to} state={{ book }} viewTransition className="hover:text-brand hover:underline">{book.title}</Link></h3>
      <p className="line-clamp-1 text-base text-stone-600">{book.author}</p>
      {book.rating.average !== null && <p className="flex items-center gap-1 text-base text-stone-600"><span aria-hidden className="text-hoe">★</span><span className="sr-only">Điểm </span>{book.rating.average.toFixed(1)} ({book.rating.count})</p>}
      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
        <Price book={book} />
        <button
          type="button"
          disabled={soldOut || inCart >= book.stock}
          onClick={() => addToCart(book, 1, root.current)}
          aria-label={soldOut ? `${book.title} đã hết hàng` : `Thêm ${book.title} vào giỏ`}
          className="flex shrink-0 items-center gap-1.5 rounded-full border-2 border-brand px-3 py-0.5 font-display text-lg text-brand transition-colors hover:bg-brand hover:text-white disabled:border-stone-300 disabled:bg-transparent disabled:text-stone-500"
        >
          {soldOut ? t('Hết hàng') : <><Icon name="cart" className="size-5" />{inCart > 0 ? inCart : t('Thêm')}</>}
        </button>
      </div>
    </article>
  );
}

export function BookCardSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="aspect-[2/3] rounded-sm bg-stone-200" />
      <div className="mt-4 h-5 w-4/5 rounded bg-stone-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-stone-200" />
    </div>
  );
}
