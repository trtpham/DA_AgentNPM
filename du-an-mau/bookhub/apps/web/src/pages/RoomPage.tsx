import { categoryTone, formatVnd } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Button, Empty, Stars } from '../components/ui';
import { api } from '../lib/api';
import type { Book } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';
import { FLOORS, HALL, HOLE, STAIR, type Spot, layout } from '../stage/house-plan';
import { type RoomHandle, type RoomState, openRoom } from '../stage/room-scene';
import { Stage } from '../stage/stage';

export function RoomPage() {
  useTitle('Dạo nhà sách 3D');
  const categories = useQuery({ queryKey: ['categories'], queryFn: api.categories, staleTime: Infinity });
  // cả kho sách, mỗi lần hỏi được nhiều nhất 100 cuốn
  const books = useQuery({
    queryKey: ['books', 'house'],
    queryFn: async () => {
      const first = await api.books({ sort: 'popular' }, 100);
      const rest = await Promise.all(Array.from({ length: Math.min(3, first.pages) - 1 }, (_, index) => api.books({ sort: 'popular', page: index + 2 }, 100)));
      return [first, ...rest].flatMap((page) => page.items);
    },
    staleTime: 5 * 60_000,
  });
  const newest = useQuery({ queryKey: ['books', 'newest', 5], queryFn: () => api.books({ sort: 'newest' }, 5), staleTime: 5 * 60_000 });
  const [most] = useState(() => Math.min(24, Math.floor((Stage.layers() - 24) / 15)));
  const spots = useMemo(() => categories.data && books.data && newest.data && layout(categories.data, books.data, newest.data.items, matchMedia('(max-width: 700px)').matches ? Math.min(14, most) : most), [categories.data, books.data, newest.data, most]);
  const [able] = useState(Stage.supported);
  if (!able) {
    return <Empty title="Máy này chưa xem được nhà sách 3D"><p>Trình duyệt cần bật WebGL2. Bạn vẫn xem được <Link to="/sach" className="text-brand underline">mọi cuốn ở dạng danh sách</Link>.</p></Empty>;
  }
  return <div className="full relative h-[calc(100svh-var(--header,9rem))] min-h-[480px] overflow-hidden bg-stone-300">{spots ? <Room spots={spots} /> : <p className="grid h-full place-items-center font-display text-3xl">Đang mở cửa…</p>}</div>;
}

function Room({ spots }: { spots: Spot[] }) {
  const host = useRef<HTMLDivElement>(null);
  const room = useRef<RoomHandle | null>(null);
  const [state, setState] = useState<RoomState>({ spot: -1, floor: 0, yaw: 0, x: 0, z: 5.3, walking: false });
  const [book, setBook] = useState<Book | null>(null);
  useEffect(() => {
    room.current = openRoom(host.current!, spots, { take: setBook, move: setState });
    return () => room.current?.stop();
  }, [spots]);

  const near = spots[state.spot];
  const go = (act: () => void) => { room.current?.take(null); act(); };
  const onKeyDown = (event: KeyboardEvent) => {
    const act = {
      ArrowLeft: () => room.current?.turn(0.35),
      ArrowRight: () => room.current?.turn(-0.35),
      ArrowUp: () => room.current?.walk(0.8),
      ArrowDown: () => room.current?.walk(-0.8),
      PageUp: () => state.floor < 2 && go(() => room.current?.goFloor(state.floor + 1)),
      PageDown: () => state.floor > 0 && go(() => room.current?.goFloor(state.floor - 1)),
      Escape: () => room.current?.take(null),
    }[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  };
  return (
    <>
      <div ref={host} role="application" aria-label="Nhà sách 3D. Phím mũi tên để đi và xoay người, Page Up và Page Down để đổi tầng, Escape để cất sách. Danh sách sách của từng kệ nằm ở nút bên dưới." tabIndex={0} onKeyDown={onKeyDown} className="absolute inset-0 focus-visible:-outline-offset-4" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 bg-[radial-gradient(ellipse_34rem_15rem_at_0_0,rgb(18_51_47/0.82),transparent)] p-4 pb-24 text-white md:p-6 md:pb-28">
        <div>
          <AnimatePresence mode="wait">
            <motion.div key={near ? state.spot : `t${state.floor}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
              <h1 className="font-display text-4xl leading-none md:text-6xl">{near ? near.name : FLOORS[state.floor]!.title}</h1>
              <p className="mt-1.5 max-w-md">{near ? near.category ? `${near.books.length} cuốn trên kệ này. Bấm một cuốn để lấy xuống.` : near.line : `${FLOORS[state.floor]!.name}. ${FLOORS[state.floor]!.line}`}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        {state.spot >= 0 && <button type="button" onClick={() => go(() => room.current?.goTo(-1))} className="pointer-events-auto rounded-full bg-white px-5 py-2 font-display text-xl leading-none text-ink hover:bg-hoe">Ra giữa sảnh</button>}
      </div>

      <Plan spots={spots} state={state} onGo={(spot) => go(() => room.current?.goTo(spot))} onFloor={(floor) => go(() => room.current?.goFloor(floor))} />

      <div className="absolute right-4 bottom-20 flex gap-2 md:bottom-6 md:right-48">
        {([['Quay trái', '‹', () => room.current?.turn(0.5)], ['Tiến', '+', () => room.current?.walk(0.9)], ['Lùi', '−', () => room.current?.walk(-0.9)], ['Quay phải', '›', () => room.current?.turn(-0.5)]] as const).map(([label, sign, act]) => (
          <button key={label} type="button" aria-label={label} title={label} onClick={act} className="grid size-11 place-items-center rounded-full bg-white/90 font-display text-3xl leading-none text-ink shadow hover:bg-hoe">{sign}</button>
        ))}
      </div>

      {near && near.books.length > 0 && (
        <nav aria-label={`Sách ở ${near.name}`} className="sr-only">
          {near.books.map((item) => <button key={item.id} type="button" onClick={() => room.current?.take(item.id)}>{item.title}, {item.author}</button>)}
        </nav>
      )}
      <AnimatePresence>{book && <Taken key={book.id} book={book} onBack={() => room.current?.take(null)} />}</AnimatePresence>
    </>
  );
}

/** Sơ đồ từng tầng: bấm số tầng để xem, bấm một ô để đi tới; mũi tên là chỗ khách đang đứng. */
function Plan({ spots, state, onGo, onFloor }: { spots: Spot[]; state: RoomState; onGo(spot: number): void; onFloor(floor: number): void }) {
  const [shown, setShown] = useState(0);
  useEffect(() => setShown(state.floor), [state.floor]);
  const { x: X, z: Z } = HALL;
  return (
    <div className="absolute bottom-4 left-4 flex items-end gap-2 md:bottom-6 md:left-6">
      <div role="group" aria-label="Chọn tầng" className="flex flex-col-reverse gap-1.5">
        {FLOORS.map((floor, index) => (
          <button key={floor.name} type="button" aria-pressed={index === state.floor} title={floor.title} onPointerEnter={() => setShown(index)} onFocus={() => setShown(index)} onClick={() => onFloor(index)} className="rounded-lg bg-white/92 px-3.5 py-2.5 text-left font-display text-xl leading-none text-ink shadow-lg transition-colors hover:bg-hoe aria-pressed:bg-ink aria-pressed:text-white">{floor.name}</button>
        ))}
      </div>
      <div className="hidden rounded-lg bg-white/92 p-3 shadow-lg sm:block" onPointerLeave={() => setShown(state.floor)}>
        <svg viewBox={`${-X - 0.3} ${-Z - 0.3} ${X * 2 + 0.6} ${Z * 2 + 0.6}`} className="w-52" role="group" aria-label={`Sơ đồ ${FLOORS[shown]!.name.toLowerCase()}`}>
          <rect x={-X} y={-Z} width={X * 2} height={Z * 2} rx={0.3} fill="#eef2ef" stroke="#12332f" strokeWidth={0.16} />
          {shown === 0 ? <path d={`M-1.200 ${Z}H1.200`} stroke="#eef2ef" strokeWidth={0.4} /> : <rect x={-HOLE.x} y={-HOLE.z} width={HOLE.x * 2} height={HOLE.z * 2} fill="#cfdad5" />}
          <g stroke="#12332f" strokeWidth={0.07} fill="#b99a72">
            <rect x={-STAIR.x} y={STAIR.top} width={STAIR.x * 2} height={STAIR.foot - STAIR.top} />
            {Array.from({ length: 9 }, (_, index) => <path key={index} d={`M${-STAIR.x} ${STAIR.top + (index + 1) * 0.5}H${STAIR.x}`} />)}
          </g>
          {spots.map((spot, index) => spot.floor === shown && (
            <a key={index} role="button" tabIndex={0} aria-label={`Tới ${spot.name}`} onClick={() => onGo(index)} onKeyDown={(event) => event.key === 'Enter' && onGo(index)} className="cursor-pointer transition-opacity hover:opacity-75">
              <title>{spot.name}</title>
              <rect x={spot.x - spot.size[0] / 2} y={spot.z - spot.size[1] / 2} width={spot.size[0]} height={spot.size[1]} rx={spot.kind === 'nook' ? 0.4 : 0.12} fill={spot.category ? categoryTone(spot.category.slug).ground : spot.kind === 'nook' ? '#e5b9a5' : '#dca541'} stroke={index === state.spot ? '#b5412d' : '#12332f'} strokeWidth={index === state.spot ? 0.32 : 0.08} />
            </a>
          ))}
          {shown === state.floor && (
            <g transform={`translate(${state.x} ${state.z}) rotate(${(-state.yaw * 180) / Math.PI})`} className="pointer-events-none">
              <path d="M0 0L-1.700-2.900A3.400 3.400 0 0 1 1.700-2.900Z" fill="#b5412d" opacity={0.22} />
              <circle r={0.48} fill="#b5412d" stroke="#fff" strokeWidth={0.16} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

function Taken({ book, onBack }: { book: Book; onBack(): void }) {
  const addToCart = useAddToCart();
  const { data } = useQuery({ queryKey: ['book', book.slug], queryFn: () => api.book(book.slug) });
  return (
    <motion.aside
      aria-live="polite"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-x-3 bottom-3 rounded-lg bg-white p-5 shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[340px] md:top-1/2 md:right-[max(1.5rem,calc(50%-34rem))] md:bottom-auto md:-translate-y-1/2"
    >
      <button type="button" aria-label="Cất sách lên kệ" title="Cất sách lên kệ" onClick={onBack} className="absolute top-3 right-3 p-1 text-stone-600 hover:text-son"><Icon name="close" /></button>
      <h2 className="pr-8 font-display text-4xl leading-none">{book.title}</h2>
      <p className="mt-1 text-lg">{book.author}</p>
      {book.rating.average !== null && <p className="mt-1"><Stars value={book.rating.average} /> {book.rating.average.toFixed(1)} từ {book.rating.count} đánh giá</p>}
      <p className="mt-3 line-clamp-4 leading-snug">{data?.about.split('\n')[0] || data?.description}</p>
      <p className="mt-3 font-display text-3xl leading-none">{formatVnd(book.price)} {book.original && <s className="text-xl text-stone-500">{formatVnd(book.original)}</s>}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button disabled={!book.stock} onClick={() => addToCart(book)}>{book.stock ? 'Thêm vào giỏ' : 'Tạm hết'}</Button>
        <Link to={`/sach/${book.slug}`} state={{ book }} className="px-3 py-2 font-display text-xl leading-none text-brand underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son">Xem chi tiết</Link>
      </div>
      <p className="mt-3 text-sm text-stone-600">Kéo cuốn sách để xoay xem gáy và bìa sau.</p>
    </motion.aside>
  );
}
