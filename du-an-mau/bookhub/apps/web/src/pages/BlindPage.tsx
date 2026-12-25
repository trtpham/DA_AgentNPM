import { READERS, formatVnd, readingHours, tagLabel } from '@bookhub/shared';
import { useQueries, useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { type CSSProperties, type PointerEvent, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cover } from '../components/Cover';
import { Button, Empty } from '../components/ui';
import { api } from '../lib/api';
import type { Book, BookDetail } from '../lib/types';
import { burst } from '../lib/bits';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';

const STRIPS = 7;
const draw = (books: Book[], seed: number) => {
  const pool = [...books];
  const hand: Book[] = [];
  for (let i = 0; i < 3 && pool.length; i += 1) hand.push(pool.splice(Math.floor((Math.abs(Math.sin(seed * 91.7 + i * 47.3)) * 9_973) % pool.length), 1)[0]!);
  return hand;
};

/** Manh mối của một gói: đủ để tò mò, không đủ để đoán ra tên. */
function clues(book: BookDetail) {
  const reader = book.tags.find((tag) => READERS.some((item) => item.value === tag));
  return [
    book.description,
    [book.pages && `${book.pages} trang, đọc chừng ${readingHours(book.pages).toLocaleString('vi')} giờ`, book.profile?.country && `viết ở ${book.profile.country}`].filter(Boolean).join(', '),
    book.tags.filter((tag) => tag !== reader).slice(0, 2).map((tag) => tagLabel(tag)).join(', '),
    reader ? `Hợp với ${tagLabel(reader).toLowerCase()}` : '',
  ].filter(Boolean);
}

/** Ba gói sách bọc giấy, chỉ có manh mối. Chọn một gói rồi tự tay xé giấy để biết là cuốn nào. */
export function BlindPage() {
  useTitle('Hẹn với sách giấu mặt');
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 100_000));
  const [chosen, setChosen] = useState<string | null>(null);
  const all = useQuery({ queryKey: ['books', 'all'], queryFn: () => api.books({ sort: 'popular' }, 100), staleTime: 5 * 60_000 });
  const hand = useMemo(() => draw((all.data?.items ?? []).filter((book) => book.stock > 0), seed), [all.data, seed]);
  const details = useQueries({ queries: hand.map((book) => ({ queryKey: ['book', book.slug], queryFn: () => api.book(book.slug) })) });
  const books = details.map((item) => item.data).filter((item): item is BookDetail => Boolean(item));
  const picked = books.find((book) => book.id === chosen);
  const again = () => { setChosen(null); setSeed((value) => value + 7); };
  if (all.error) return <Empty title="Chưa gói được sách">{all.error.message}</Empty>;
  return (
    <div className="full min-h-[calc(100svh-var(--header,9rem))] overflow-hidden bg-[#2f4a3f] text-white">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-20">
        <h1 className="max-w-3xl font-display text-6xl leading-[0.92] text-balance md:text-7xl">{picked ? 'Kéo ngang để xé giấy' : 'Hẹn với sách giấu mặt'}</h1>
        <p className="mt-3 max-w-xl text-xl">{picked ? 'Xé hết các dải giấy là gặp nhau.' : 'Ba cuốn đã gói kín. Đọc manh mối trên thẻ, chọn gói nào làm bạn tò mò rồi tự tay bóc.'}</p>
        <AnimatePresence mode="wait">
          {picked ? (
            <motion.div key={picked.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}><Unwrap book={picked} paper={books.indexOf(picked)} onAgain={again} /></motion.div>
          ) : (
            <motion.ul key={seed} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.2 }} className="mt-12 grid gap-10 md:grid-cols-3">
              {books.map((book, index) => (
                <motion.li key={book.id} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.12, type: 'spring', stiffness: 160, damping: 18 }}>
                  <button type="button" onClick={() => setChosen(book.id)} className="blind group block w-full text-left" style={{ '--lean': `${[-5, 3, -2][index]}deg` } as CSSProperties}>
                    <span aria-hidden className="blind-box"><span className="blind-face" data-paper={index} /><span className="blind-edge" /><span className="blind-twine" /></span>
                    <span className="blind-tag">{clues(book).map((clue, row) => <span key={clue} className={row ? 'mt-1.5 block text-base text-stone-700' : 'block font-display text-2xl leading-tight'}>{clue}</span>)}<span className="mt-3 block font-display text-xl text-son underline underline-offset-4">Bóc gói này, {formatVnd(book.price)}</span></span>
                  </button>
                </motion.li>
              ))}
              {!books.length && <li className="font-display text-3xl">Đang gói sách…</li>}
            </motion.ul>
          )}
        </AnimatePresence>
        {!picked && books.length > 0 && <p className="mt-12 text-center"><Button variant="secondary" onClick={again}>Đổi ba gói khác</Button></p>}
      </div>
    </div>
  );
}

function Unwrap({ book, paper, onAgain }: { book: BookDetail; paper: number; onAgain(): void }) {
  const [torn, setTorn] = useState<Record<number, 1 | -1>>({});
  const root = useRef<HTMLDivElement>(null);
  const from = useRef<{ x: number; strip: number } | null>(null);
  const strips = useRef<(HTMLElement | null)[]>([]);
  const addToCart = useAddToCart();
  const count = Object.keys(torn).length;
  const open = count >= STRIPS;
  const peel = (strip: number, part: number, way: 1 | -1) => {
    const paperStrip = strips.current[strip];
    if (!paperStrip) return;
    paperStrip.dataset.way = String(way);
    paperStrip.style.setProperty('--peel', String(part));
  };
  const tear = (strip: number, way: 1 | -1) => setTorn((before) => {
    if (before[strip]) return before;
    const box = strips.current[strip]?.getBoundingClientRect();
    if (box) burst(way > 0 ? box.right : box.left, box.top + box.height / 2, { colors: [['#c79a63', '#e2c293'], ['#8fa58a', '#b8c9b3'], ['#b98a86', '#dcbcb8']][paper] ?? ['#c79a63'], count: 7, size: 13, push: 70, way });
    peel(strip, 1, way);
    return { ...before, [strip]: way };
  });
  /** Buông tay giữa chừng: bóc quá nửa thì rách hẳn, chưa tới thì giấy cuộn về. */
  const release = () => {
    const held = from.current;
    from.current = null;
    const paperStrip = held && strips.current[held.strip];
    if (!held || !paperStrip || torn[held.strip]) return;
    delete paperStrip.dataset.held;
    const way = paperStrip.dataset.way === '-1' ? -1 : 1;
    if (Number(paperStrip.style.getPropertyValue('--peel')) > 0.45) tear(held.strip, way);
    else peel(held.strip, 0, way);
  };
  const stripAt = (event: PointerEvent) => {
    const box = root.current!.getBoundingClientRect();
    return Math.min(STRIPS - 1, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * STRIPS)));
  };
  const move = (event: PointerEvent) => {
    if (!from.current) return;
    const strip = stripAt(event);
    // sang dải khác thì tính lại từ đầu, mỗi dải phải kéo một đoạn mới rách
    if (strip !== from.current.strip) {
      release();
      from.current = { x: event.clientX, strip };
    }
    if (torn[strip]) return;
    const pull = event.clientX - from.current.x;
    const part = Math.min(1, Math.abs(pull) / (root.current!.clientWidth * 0.62));
    const paperStrip = strips.current[strip];
    if (paperStrip) paperStrip.dataset.held = '';
    peel(strip, part, pull < 0 ? -1 : 1);
    if (part >= 0.96) tear(strip, pull < 0 ? -1 : 1);
  };
  return (
    <div className="mt-10 grid items-center gap-12 md:grid-cols-[320px_1fr]">
      <div
        ref={root}
        className="unwrap mx-auto"
        data-paper={paper}
        data-open={open}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); from.current = { x: event.clientX, strip: stripAt(event) }; }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <Cover src={book.cover?.replace('/320.', '/640.') ?? null} title={open ? book.title : ''} className="h-full w-full !rounded-r-md" />
        {Array.from({ length: STRIPS }, (_, index) => <span key={index} ref={(node) => { strips.current[index] = node; }} aria-hidden className="unwrap-strip" data-torn={torn[index] ?? 0} style={{ '--row': index, '--rows': STRIPS } as CSSProperties}><i className="unwrap-paper" /><i className="unwrap-roll" /></span>)}
        {count === 0 && <span aria-hidden className="blind-twine" />}
      </div>
      <div aria-live="polite">
        {open ? (
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
            <p className="text-xl">Chào bạn, mình là</p>
            <h2 className="font-display text-6xl leading-[0.92] text-balance md:text-7xl">{book.title}</h2>
            <p className="mt-2 text-xl">{book.author}</p>
            <p className="mt-5 max-w-prose text-lg leading-relaxed">{book.about.split('\n')[0]}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => addToCart(book, 1, root.current)} className="rounded-full bg-hoe px-6 py-3 font-display text-2xl leading-none text-ink hover:bg-white">Đưa về nhà, {formatVnd(book.price)}</button>
              <Link to={`/sach/${book.slug}`} state={{ book }} className="px-3 font-display text-xl underline decoration-hoe decoration-2 underline-offset-4">Xem kỹ hơn</Link>
              <button type="button" onClick={onAgain} className="px-3 font-display text-xl underline decoration-2 underline-offset-4">Hẹn cuốn khác</button>
            </div>
          </motion.div>
        ) : (
          <>
            <ul className="space-y-3 text-xl">{clues(book).map((clue) => <li key={clue} className="border-l-4 border-hoe pl-4">{clue}</li>)}</ul>
            <p className="mt-6 text-stone-200">Còn {STRIPS - count} dải giấy.</p>
            <p className="mt-4 flex flex-wrap gap-5"><button type="button" onClick={() => Array.from({ length: STRIPS }, (_, index) => setTimeout(() => tear(index, index % 2 ? 1 : -1), index * 170))} className="font-display text-xl underline decoration-hoe decoration-2 underline-offset-4">Bóc giúp tôi</button><button type="button" onClick={onAgain} className="font-display text-xl underline decoration-2 underline-offset-4">Chọn gói khác</button></p>
          </>
        )}
      </div>
    </div>
  );
}
