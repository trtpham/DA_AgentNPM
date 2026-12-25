import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useRouteError } from 'react-router-dom';
import { calm } from '../stage/loop';
import { SearchBox } from './SearchBox';

export type ErrorKind = 'mat' | 'do' | 'mang';

const FLOOR = 296;
const COLORS = ['#1f4f4a', '#b5412d', '#dca541', '#3f7a54', '#7d3036', '#e8dcc0', '#35586b', '#8f6a4a', '#5b4a7a', '#c98a6b'];
/** Hàng sách trên kệ: ba cuốn giữa mang số của lỗi, các cuốn khác cao thấp khác nhau. */
const SHELF = (() => {
  const dice = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
  let x = 26;
  return Array.from({ length: 21 }, (_, i) => {
    const big = i >= 9 && i <= 11;
    const [w, h] = big ? [84, 206 - (i === 10 ? 16 : 0)] : [22 + dice(i) * 17, 108 + dice(i * 3 + 1) * 74];
    const book = { x, w, h, big, color: big ? ['#b5412d', '#1f4f4a', '#dca541'][i - 9]! : COLORS[Math.floor(dice(i * 7 + 2) * COLORS.length)]!, band: dice(i * 5) > 0.45 };
    x += w + 3;
    return book;
  });
})();
const WIDTH = SHELF.at(-1)!.x + SHELF.at(-1)!.w + 26;

const WORDS: Record<ErrorKind, { digits: string; title: string; text: (path: string) => ReactNode }> = {
  mat: { digits: '404', title: 'Trang này bị mọt ăn mất rồi', text: (path) => <>Không có gì ở <b className="break-all">{path}</b>. Liên kết đã cũ hoặc gõ nhầm một chữ.</> },
  do: { digits: '500', title: 'Kệ sách vừa đổ', text: () => 'Lỗi ở phía nhà sách, không phải do bạn. Giỏ hàng vẫn còn nguyên.' },
  mang: { digits: '...', title: 'Mất kết nối với nhà sách', text: () => 'Kiểm tra mạng của bạn. Có mạng lại thì trang này tự mở tiếp.' },
};

/**
 * Trang lỗi có con mọt sách bò trên hàng gáy sách, mắt nhìn theo con trỏ; bấm một cuốn thì nó nảy lên, hất con mọt.
 * mat: không có trang; do: trang hỏng, sách đổ domino; mang: mất mạng, tắt đèn, chỉ còn đèn của con mọt, tự thử lại.
 */
export function ErrorScene({ kind, onRetry }: { kind: ErrorKind; onRetry?(): void }) {
  const { pathname } = useLocation();
  const [fallen, setFallen] = useState(false);
  const [wait, setWait] = useState(8);
  const svg = useRef<SVGSVGElement>(null);
  const worm = useRef<SVGGElement>(null);
  const books = useRef<(SVGGElement | null)[]>([]);
  const state = useRef({ hop: SHELF.map(() => ({ y: 0, speed: 0 })), fallen: false, mouse: { x: 400, y: 80 } });
  state.current.fallen = fallen;
  const { digits, title, text } = WORDS[kind];
  const retry = onRetry ?? (() => window.location.reload());

  useEffect(() => {
    if (kind !== 'do') return;
    const timer = setTimeout(() => setFallen(true), 900);
    return () => clearTimeout(timer);
  }, [kind]);

  // mất mạng: đếm ngược rồi thử lại, có mạng thì thử ngay
  useEffect(() => {
    if (kind !== 'mang') return;
    const again = () => void fetch('/api/site/settings', { cache: 'no-store' }).then((answer) => answer.ok && retry(), () => undefined);
    const timer = setInterval(() => setWait((left) => { if (left > 1) return left - 1; again(); return 8; }), 1_000);
    window.addEventListener('online', again);
    return () => { clearInterval(timer); window.removeEventListener('online', again); };
    // retry đổi theo mỗi lần vẽ nhưng việc làm như nhau
  }, [kind]);

  // con mọt: đầu bò theo mặt trên của sách, các đốt đi đúng đường đầu vừa qua
  useEffect(() => {
    const parts = [...worm.current!.querySelectorAll<SVGGElement>('[data-order]')].sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
    const eyes = [...worm.current!.querySelectorAll<SVGCircleElement>('[data-eye]')];
    const still = calm();
    const head = { x: still ? 470 : 40, y: 90, way: 1, speed: 0 };
    const trail = Array.from({ length: 200 }, () => ({ x: head.x - 1, y: head.y }));
    let handle = 0;
    let last = 0;
    let pause = 0;
    const topAt = (x: number) => {
      if (state.current.fallen) return FLOOR - 34;
      const i = SHELF.findIndex((book) => x >= book.x - 2 && x <= book.x + book.w + 2);
      return i < 0 ? FLOOR - 10 : FLOOR - SHELF[i]!.h + state.current.hop[i]!.y;
    };
    const frame = (now: number) => {
      const seconds = Math.min(0.04, last ? (now - last) / 1_000 : 0.016);
      last = now;
      state.current.hop.forEach((hop, i) => {
        if (!hop.y && !hop.speed) return;
        hop.speed += 1_500 * seconds;
        hop.y += hop.speed * seconds;
        if (hop.y >= 0) { hop.speed = hop.speed > 120 ? hop.speed * -0.38 : 0; hop.y = 0; }
        books.current[i]?.setAttribute('transform', `translate(0 ${hop.y.toFixed(1)}) rotate(${(hop.y * 0.07 * (i % 2 ? 1 : -1)).toFixed(2)} ${SHELF[i]!.x + SHELF[i]!.w / 2} ${FLOOR})`);
      });
      pause -= seconds;
      const crawl = pause > 0 ? 0 : 34 + 30 * Math.sin(now / 260) ** 2; // co rồi duỗi
      head.x += head.way * crawl * seconds;
      if (head.x > WIDTH - 40 || head.x < 40) { head.way *= -1; head.x = Math.max(40, Math.min(WIDTH - 40, head.x)); }
      if (pause < -5 && Math.random() < 0.004) pause = 1.4; // thỉnh thoảng dừng lại ngó
      const rest = Math.min(topAt(head.x), topAt(head.x + head.way * 12)) - 11;
      head.speed += (rest > head.y ? 900 : 0) * seconds;
      head.y = rest < head.y ? head.y + (rest - head.y) * (1 - Math.exp(-seconds * 11)) : Math.min(rest, head.y + head.speed * seconds);
      if (head.y >= rest - 0.5) head.speed = 0;
      if (Math.hypot(head.x - trail[0]!.x, head.y - trail[0]!.y) > 1) { trail.unshift({ x: head.x, y: head.y }); trail.length = 200; }
      parts.forEach((part, i) => {
        const at = i ? trail[Math.min(199, i * 13)]! : head;
        const hump = i ? Math.sin(now / 130 - i * 1.1) * (pause > 0 ? 0.4 : 2.6) : 0;
        part.setAttribute('transform', `translate(${at.x.toFixed(1)} ${(at.y - Math.max(0, hump)).toFixed(1)}) scale(${i ? 1 : head.way} 1)`);
      });
      const { mouse } = state.current;
      const angle = Math.atan2(mouse.y - head.y, (mouse.x - head.x) * head.way);
      for (const eye of eyes) { eye.setAttribute('cx', `${Number(eye.dataset.eye) + Math.cos(angle) * 2}`); eye.setAttribute('cy', `${-5 + Math.sin(angle) * 2}`); }
      svg.current?.style.setProperty('--den-x', `${(head.x / WIDTH) * 100}%`);
      svg.current?.style.setProperty('--den-y', `${(head.y / 330) * 100}%`);
      if (!still) handle = requestAnimationFrame(frame);
    };
    const look = (event: PointerEvent) => {
      const box = svg.current?.getBoundingClientRect();
      if (box) state.current.mouse = { x: ((event.clientX - box.left) / box.width) * WIDTH, y: ((event.clientY - box.top) / box.height) * 330 };
    };
    if (still) for (let i = 0; i < 80; i += 1) frame(i * 40);
    else handle = requestAnimationFrame(frame);
    window.addEventListener('pointermove', look, { passive: true });
    return () => { cancelAnimationFrame(handle); window.removeEventListener('pointermove', look); };
  }, []);

  const hop = (i: number) => { if (!calm()) state.current.hop[i]!.speed = -330 - Math.random() * 90; };
  const rebuild = () => { setFallen(false); setTimeout(retry, calm() ? 0 : 1_100); };
  return (
    <div className={`err full ${kind === 'mang' ? 'err-dark' : ''}`}>
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 md:pt-12">
        <svg ref={svg} viewBox={`0 0 ${WIDTH} 330`} className="err-shelf" role="img" aria-label={`Lỗi ${digits}: ${title}`}>
          <rect x={0} y={FLOOR} width={WIDTH} height={13} rx={2} fill="#8f6a4a" />
          <rect x={0} y={FLOOR + 13} width={WIDTH} height={5} fill="#5e4430" />
          {[60, WIDTH - 72].map((x) => <path key={x} d={`M${x} ${FLOOR + 18}h12v14q-12 0-12-14z`} fill="#5e4430" />)}
          {SHELF.map((book, i) => {
            const digit = book.big ? digits[i - 9] : null;
            // đổ kiểu domino: ngả sang phải, cuốn sau đỡ cuốn trước, cuốn cuối nằm hẳn
            const lean = Math.min(83, 58 + (i / SHELF.length) * 25);
            return (
              <g key={book.x} className="err-drop" style={{ '--thu': i } as CSSProperties}>
                <g className="err-fall" style={{ transformOrigin: `${book.x + book.w}px ${FLOOR}px`, transform: fallen ? `rotate(${lean}deg)` : 'none', transitionDelay: `${fallen ? i * 55 : (SHELF.length - i) * 28}ms` }}>
                  <g ref={(node) => { books.current[i] = node; }} onPointerDown={() => hop(i)} className="cursor-pointer">
                    <rect x={book.x} y={FLOOR - book.h} width={book.w} height={book.h} rx={3} fill={book.color} />
                    <rect x={book.x} y={FLOOR - book.h} width={book.w * 0.22} height={book.h} rx={3} fill="#fff" opacity={0.13} />
                    <rect x={book.x + book.w * 0.82} y={FLOOR - book.h} width={book.w * 0.18} height={book.h} rx={3} fill="#000" opacity={0.16} />
                    {book.band && !digit && <><rect x={book.x} y={FLOOR - book.h + 14} width={book.w} height={6} fill="#f6efdc" opacity={0.75} /><rect x={book.x} y={FLOOR - 26} width={book.w} height={6} fill="#f6efdc" opacity={0.75} /></>}
                    {digit && <text x={book.x + book.w / 2} y={FLOOR - book.h / 2 + 47} textAnchor="middle" fontSize={140} fontWeight={700} fontFamily="var(--font-display)" fill={i === 11 ? '#1d211f' : '#fffaf0'}>{digit}</text>}
                  </g>
                </g>
              </g>
            );
          })}
          <g ref={worm} aria-hidden className="pointer-events-none">
            {[5, 4, 3, 2, 1].map((n) => <g key={n} data-order={n}><circle r={10.5 - n * 0.6} fill={n % 2 ? '#8fb573' : '#a4c786'} /></g>)}
            <g data-order={0}>
              <path d="M-3-10Q-8-20-12-21M4-11Q4-21 9-24" fill="none" stroke="#5f8449" strokeWidth={2} strokeLinecap="round" /><circle cx={-12} cy={-21} r={2.4} fill="#b5412d" /><circle cx={9} cy={-24} r={2.4} fill="#b5412d" />
              <circle r={13} fill="#a4c786" />
              <circle cx={-1} cy={-5} r={5} fill="#fff" /><circle cx={8} cy={-5} r={5} fill="#fff" /><circle data-eye={-1} cx={-1} cy={-5} r={2.3} fill="#1d211f" /><circle data-eye={8} cx={8} cy={-5} r={2.3} fill="#1d211f" />
              <path d="M-1 4q4 4 8 1" fill="none" stroke="#3f5c30" strokeWidth={1.8} strokeLinecap="round" />
              <g fill="none" stroke="#1d211f" strokeWidth={1.3}><circle cx={-1} cy={-5} r={6} /><circle cx={8} cy={-5} r={6} /></g>
              {kind === 'mang' && <><path d="M-11-11q11-11 22 0z" fill="#dca541" /><circle cx={11} cy={-14} r={4} fill="#fff6d0" /></>}
            </g>
          </g>
        </svg>
        <div className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="font-display text-6xl leading-[0.92] text-balance md:text-7xl">{title}</h1>
            <p className="mt-3 max-w-prose text-xl">{text(decodeURI(pathname))}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            {kind === 'do' && <button type="button" onClick={rebuild} className="rounded-full bg-brand px-6 py-3 font-display text-2xl leading-none text-white hover:bg-brand-dark">Dựng lại kệ</button>}
            {kind === 'mang' && <button type="button" onClick={retry} className="rounded-full bg-hoe px-6 py-3 font-display text-2xl leading-none text-ink hover:bg-white">Thử lại ngay ({wait})</button>}
            {kind === 'mat' && <Link to="/sach" className="rounded-full bg-brand px-6 py-3 font-display text-2xl leading-none text-white hover:bg-brand-dark">Xem mọi cuốn sách</Link>}
            <Link to="/" className="font-display text-xl underline decoration-hoe decoration-2 underline-offset-4">Về trang chủ</Link>
            {kind === 'mat' && <Link to="/hen-voi-sach" className="font-display text-xl underline decoration-hoe decoration-2 underline-offset-4">Bóc một cuốn giấu mặt</Link>}
            </div>
          </div>
          {kind === 'mat' && <div className="max-w-md text-ink md:pt-3"><SearchBox /></div>}
        </div>
      </div>
    </div>
  );
}

/** Lỗi khi tải dữ liệu của cả trang: máy chủ bảo không có, máy chủ hỏng, hay không gọi được. */
export function LoadError({ error, onRetry }: { error: Error; onRetry?(): void }) {
  return <ErrorScene kind={error.cause === 404 || error.cause === 400 ? 'mat' : typeof error.cause === 'number' && error.cause < 502 ? 'do' : 'mang'} onRetry={onRetry} />;
}

/** Trang vỡ lúc vẽ: vẫn giữ được tên cửa hàng và đường về. */
export function CrashPage() {
  const error = useRouteError();
  useEffect(() => console.error(error), [error]);
  return <main className="px-4"><p className="mx-auto max-w-6xl pt-5"><Link to="/" className="font-display text-3xl leading-none text-brand">BookHub</Link></p><ErrorScene kind="do" /></main>;
}
