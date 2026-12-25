import { coverTone } from '@bookhub/shared';
import { type CSSProperties, type KeyboardEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { ShelfBook } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { Stage } from '../stage/stage';
import { Cover } from './Cover';
import { Price } from './Price';
import { Shelf3D } from './Shelf3D';
import { SpineFace, measureSpine } from './Spine';

const canDraw3D = () => Stage.supported() && !(navigator.hardwareConcurrency <= 2);

/** Kệ sách đầu trang chủ. Vẽ 3D khi máy vẽ được, không thì dùng kệ phẳng bằng CSS. */
export function SpineShelf({ books }: { books: ShelfBook[] }) {
  const [index, setIndex] = useState(() => Math.max(0, books.findIndex((book) => book.featured)));
  const [solid, setSolid] = useState(canDraw3D);
  const { t } = useTranslation();
  const row = useRef<HTMLDivElement>(null);
  const addToCart = useAddToCart();
  const chosen = books[index]!;

  const pull = (next: number) => {
    const target = (next + books.length) % books.length;
    setIndex(target);
    const button = row.current?.children[target] as HTMLElement | undefined;
    button?.focus({ preventScroll: true });
    if (!solid) button?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    pull(index + step);
  };
  const toolbar = { ref: row, role: 'toolbar', 'aria-label': 'Chọn sách, dùng phím mũi tên trái và phải', onKeyDown };

  return (
    <section aria-label="Kệ sách hôm nay" className="relative overflow-hidden bg-[#3d5a51] text-white">
      {solid && <Shelf3D books={books} index={index} onChoose={setIndex} onFail={() => setSolid(false)} />}
      <div className={`relative mx-auto max-w-6xl px-4 pt-10 pb-10 ${solid ? 'pointer-events-none' : ''}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h1 className="font-display text-6xl leading-[0.9] md:text-8xl">{t('Kéo một cuốn ra xem')}</h1>
          <p className="max-w-xs pb-2 text-lg leading-snug">{t('Gáy càng dày, sách càng nhiều trang. Kệ đổi sách mỗi ngày.')}</p>
        </div>

        {solid ? (
          <div {...toolbar} className="shelf-keys h-[clamp(270px,22vw,430px)]">
            {books.map((book, position) => <button key={book.id} type="button" aria-pressed={position === index} tabIndex={position === index ? 0 : -1} onClick={() => setIndex(position)} className="sr-only">{`${book.title}, ${book.author}`}</button>)}
          </div>
        ) : (
          <>
            <div className="-mx-4 mt-4 overflow-x-auto px-4 pt-6 [scrollbar-width:none]">
              <div {...toolbar} className="mx-auto flex w-max items-end gap-[3px]">
                {books.map((book, position) => {
                  const { spine, height } = measureSpine(book);
                  const tone = coverTone(book.title);
                  const pressed = position === index;
                  return (
                    <button key={book.id} type="button" aria-pressed={pressed} aria-label={`${book.title}, ${book.author}`} tabIndex={pressed ? 0 : -1} onClick={() => setIndex(position)} className="shelf-book" style={{ '--spine': `${spine}px`, '--height': `${height}px`, '--ground': tone.ground, '--order': position } as CSSProperties}>
                      <span className="shelf-spine flex flex-col items-center justify-between py-3" style={{ color: tone.ink }}><SpineFace book={book} /></span>
                      <span className="shelf-front"><Cover src={book.cover} title={book.title} className="h-full w-full shadow-xl" /></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div aria-hidden className="relative left-1/2 h-4 w-screen -translate-x-1/2 bg-brand-dark" />
          </>
        )}

        <div aria-live="polite" className={`pointer-events-auto grid items-end gap-x-12 gap-y-5 md:grid-cols-[1fr_auto] ${solid ? 'mt-14' : 'mt-7'}`}>
          <div>
            <h2 className="font-display text-4xl leading-none">{chosen.title}</h2>
            <p className="mt-1 text-lg">{chosen.author}{chosen.pages && `, ${chosen.pages} trang`}</p>
            <p className="mt-2 max-w-prose text-lg leading-relaxed">{chosen.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Price book={chosen} large light />
            <button type="button" onClick={() => addToCart(chosen)} className="rounded-full bg-hoe px-6 py-2.5 font-display text-2xl leading-none text-ink hover:brightness-110">{t('Thêm vào giỏ')}</button>
            <Link to={`/sach/${chosen.slug}`} state={{ book: chosen }} className="font-display text-xl underline decoration-2 underline-offset-4 hover:decoration-son">{t('Xem chi tiết')}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
