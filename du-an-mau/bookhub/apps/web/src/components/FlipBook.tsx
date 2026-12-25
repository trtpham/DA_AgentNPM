import { type CSSProperties, type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { calm } from '../stage/loop';

const SLICES = 10;
const rad = Math.PI / 180;
/** Độ tối của mặt giấy theo góc nghiêng, sáng nhất khi nằm phẳng. */
const dusk = (angle: number) => Math.sin(Math.min(180, Math.max(0, -angle)) * rad) * 0.25;

/**
 * Tờ giấy đang lật, chia thành nhiều dải dọc nối nhau: mỗi dải nghiêng thêm một chút so với dải trước nên giấy cong mềm.
 * Lúc nhấc lên mép ngoài đi trước, lúc ngả xuống mép ngoài đi sau. Bìa sách thì cứng, không cong.
 */
function Leaf({ part, stiff, front, back }: { part: number; stiff: boolean; front: ReactNode; back: ReactNode }) {
  const bend = stiff ? 0 : Math.sin(part * Math.PI) * (16 + 46 * Math.cos(part * Math.PI));
  const angles = Array.from({ length: SLICES }, (_, i) => Math.min(0, Math.max(-180, part * -180 - bend * ((i / (SLICES - 1)) * 2 - 1))));
  const side = (i: number) => angles[Math.min(SLICES - 1, Math.max(0, i))]!;
  let slice: ReactNode = null;
  for (let i = SLICES - 1; i >= 0; i -= 1) {
    const [before, after] = [dusk((side(i - 1) + side(i)) / 2), dusk((side(i) + side(i + 1)) / 2)];
    const shade = (from: number, to: number) => ({ background: `linear-gradient(90deg, rgb(38 28 12 / ${from.toFixed(3)}), rgb(38 28 12 / ${to.toFixed(3)}))` });
    slice = (
      <div className="flip-slice" style={{ transform: `rotateY(${(side(i) - (i ? side(i - 1) : 0)).toFixed(3)}deg)`, ...(i ? {} : { width: `${100 / SLICES}%`, left: 0 }) }}>
        <div className="flip-side"><div className="flip-page flip-front" style={{ width: `${SLICES * 100}%`, left: `${-i * 100}%` }}>{front}</div><span className="flip-shade" style={shade(before, after)} /></div>
        <div className="flip-side flip-side-back"><div className="flip-page flip-back" style={{ width: `${SLICES * 100}%`, left: `${-(SLICES - 1 - i) * 100}%` }}>{back}</div><span className="flip-shade" style={shade(after * 0.8, before * 0.8)} /></div>
        {slice}
      </div>
    );
  }
  return <div className="flip-leaf">{slice}</div>;
}

/**
 * Sách lật được bằng tay: kéo mép giấy sang trái hoặc phải, buông giữa chừng thì tờ giấy tự ngả về bên gần hơn.
 * Màn hình rộng mở hai trang, màn hình hẹp mở một trang.
 */
export function FlipBook({ pages, label }: { pages: ReactNode[]; label: string }) {
  const [wide, setWide] = useState(() => matchMedia('(min-width: 820px)').matches);
  const step = wide ? 2 : 1;
  // số trang đã lật qua bên trái; ở chế độ hai trang luôn là số chẵn
  const [at, setAt] = useState(0);
  const [flip, setFlip] = useState<{ way: 1 | -1; part: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const hand = useRef({ on: false, x: 0, way: 1 as 1 | -1, part: 0, moved: 0, speed: 0, at: 0 });
  const frame = useRef(0);
  const last = Math.ceil(pages.length / step) * step - step;
  useEffect(() => {
    const query = matchMedia('(min-width: 820px)');
    const change = () => { setWide(query.matches); setAt((value) => (query.matches ? value - (value % 2) : value)); };
    query.addEventListener('change', change);
    root.current?.parentElement?.focus({ preventScroll: true }); // để phím mũi tên dùng được ngay
    return () => { query.removeEventListener('change', change); cancelAnimationFrame(frame.current); };
  }, []);

  const settle = useCallback((way: 1 | -1, from: number, to: 0 | 1) => {
    cancelAnimationFrame(frame.current);
    const finish = () => { setFlip(null); if (to) setAt((value) => value + way * step); };
    if (calm()) return finish();
    const began = performance.now();
    const time = 260 + Math.abs(to - from) * 620;
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / time);
      // bấm nút thì khởi động từ từ; buông tay giữa chừng thì đi tiếp ngay theo đà
      const eased = from ? 1 - (1 - t) ** 2.6 : t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      if (t >= 1) return finish();
      setFlip({ way, part: from + (to - from) * eased });
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [step]);
  const can = (way: 1 | -1) => (way > 0 ? at < last : at > 0);
  const turn = (way: 1 | -1) => { if (!flip && can(way)) settle(way, 0, 1); };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (flip || (event.target as Element).closest('a, button')) return;
    const box = root.current!.getBoundingClientRect();
    const way = event.clientX - box.left > box.width / 2 ? 1 : -1;
    if (!can(way)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    hand.current = { on: true, x: event.clientX, way, part: 0, moved: 0, speed: 0, at: event.timeStamp };
  };
  const move = (event: PointerEvent) => {
    const now = hand.current;
    if (!now.on) return;
    // mép giấy đi đúng theo ngón tay: từ vị trí ngang suy ra góc lật
    const box = root.current!.getBoundingClientRect();
    const [spine, page] = wide ? [box.left + box.width / 2, box.width / 2] : [box.left, box.width];
    const reach = Math.max(page * 0.35, (now.x - spine) * now.way);
    const across = wide ? 1 - ((now.x - event.clientX) * now.way * 2) / (reach + page) : 1 - ((now.x - event.clientX) * now.way * 2) / (page * 1.15);
    const part = Math.acos(Math.min(1, Math.max(-1, across))) / Math.PI;
    now.speed = now.speed * 0.5 + ((part - now.part) / Math.max(6, event.timeStamp - now.at)) * 500;
    now.at = event.timeStamp;
    now.moved = Math.max(now.moved, Math.abs(event.clientX - now.x));
    now.part = part;
    if (now.part > 0) setFlip({ way: now.way, part: now.part });
  };
  const up = () => {
    const now = hand.current;
    if (!now.on) return;
    now.on = false;
    if (now.moved < 6) return settle(now.way, 0, 1);
    settle(now.way, now.part, now.speed > 0.6 || (now.part > 0.36 && now.speed > -0.6) ? 1 : 0);
  };

  // tờ đang lật: sang tới thì bắt đầu ở bên phải, lùi lại thì bắt đầu ở bên trái
  const base = flip?.way === -1 ? at - step : at;
  const turned = flip ? (flip.way > 0 ? flip.part : 1 - flip.part) : 0;
  const lift = Math.sin(turned * Math.PI);
  const left = pages[base - 1];
  const right = pages[flip ? base + step : at];
  // sách đang đóng thì nằm giữa màn hình, mở ra thì dịch dần cho đủ hai trang
  const gone = flip ? flip.part : 0;
  const closed = (place: number) => (place === 0 ? -25 : place >= last && pages.length % 2 === 1 ? 0 : place > last - 1 && !pages[place] ? 25 : 0);
  const offset = wide ? closed(at) + (closed(at + (flip?.way ?? 0) * step) - closed(at)) * gone : 0;
  return (
    <div role="group" aria-label={label} tabIndex={0} className="flip" onKeyDown={(event) => { if (event.key === 'ArrowRight') turn(1); if (event.key === 'ArrowLeft') turn(-1); }}>
      <div ref={root} className="flip-book" data-wide={wide} style={{ transform: `translateX(${offset}%)` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {/* chồng giấy hai bên dày mỏng theo số trang đã qua */}
        <span aria-hidden className="flip-stack" style={{ '--qua': wide ? at / pages.length : 0, '--con': 1 - at / pages.length } as CSSProperties} data-left={wide && left !== undefined} data-right={right !== undefined} />
        {wide && <div className="flip-page flip-left" data-none={left === undefined}>{left}{flip && <span className="flip-cast" style={{ opacity: turned > 0.5 ? lift * 0.55 : 0 }} />}</div>}
        <div className="flip-page flip-right" data-none={right === undefined}>{right}{flip && <span className="flip-cast flip-cast-right" style={{ opacity: turned < 0.5 ? 0.18 + lift * 0.4 : (1 - turned) * 0.8 }} />}{!flip && can(1) && <span aria-hidden className="flip-corner" />}</div>
        {flip && <Leaf part={turned} stiff={base === 0 || base + step >= pages.length} front={pages[base]} back={wide ? pages[base + 1] : null} />}
      </div>
      <div className="relative mt-9 flex items-center justify-center gap-5 font-display text-xl leading-none">
        <button type="button" disabled={at === 0} onClick={() => turn(-1)} className="rounded-full bg-white px-4 py-2 text-ink hover:bg-hoe disabled:opacity-40">Trang trước</button>
        <span aria-live="polite" className="tabular-nums">{Math.min(at + 1, pages.length)}{wide && at + 2 <= pages.length ? `, ${at + 2}` : ''} / {pages.length}</span>
        <button type="button" disabled={at >= last} onClick={() => turn(1)} className="rounded-full bg-white px-4 py-2 text-ink hover:bg-hoe disabled:opacity-40">Trang sau</button>
      </div>
    </div>
  );
}
