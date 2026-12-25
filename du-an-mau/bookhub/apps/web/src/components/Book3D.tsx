import { barcode13, coverTone, thickness } from '@bookhub/shared';
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react';
import type { BookDetail } from '../lib/types';
import { calm } from '../stage/loop';
import { Cover } from './Cover';
import { SpineFace } from './Spine';

const VIEWS = [['Bìa trước', -24], ['Gáy sách', 58], ['Bìa sau', 156]] as const;
const OPEN_AT = 10;

function Barcode({ isbn }: { isbn: string }) {
  const bars = barcode13(isbn);
  return (
    <svg viewBox="0 0 109 62" role="img" aria-label={`Mã vạch ISBN ${isbn}`} className="w-full bg-white">
      {[...bars].map((bit, index) => bit === '1' && <rect key={index} x={7 + index} y={6} width={1.02} height={index < 3 || index > 91 || (index > 44 && index < 50) ? 46 : 41} fill="#1d1e26" />)}
      <text x={54.500} y={58.500} textAnchor="middle" fontSize={8} letterSpacing={1.8} fontFamily="monospace" fill="#1d1e26">{isbn}</text>
    </svg>
  );
}

/**
 * Cuốn sách cầm xoay được: kéo ngang để quay, kéo dọc để nghiêng, hất thì quay theo đà, bấm thì mở bìa.
 * Bìa trước là ảnh thật, bề dày tính theo số trang, bìa sau có lời giới thiệu và mã vạch đúng ISBN.
 */
export function Book3D({ book }: { book: BookDetail }) {
  const [angle, setAngle] = useState<number>(VIEWS[0][1]);
  const [tilt, setTilt] = useState(4);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const start = useRef({ x: 0, y: 0, angle: 0, tilt: 0, way: 0, speed: 0, at: 0 });
  const spin = useRef(0);
  useEffect(() => () => cancelAnimationFrame(spin.current), []);
  const tone = coverTone(book.title);
  const depth = Math.max(14, Math.round(thickness(book.pages ?? 200) * 1.55));
  const down = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(spin.current);
    start.current = { x: event.clientX, y: event.clientY, angle, tilt, way: 0, speed: 0, at: event.timeStamp };
    setDragging(true);
  };
  const move = (event: PointerEvent) => {
    if (!dragging) return;
    const from = start.current;
    const next = from.angle + (event.clientX - from.x) * 0.55;
    from.speed = from.speed * 0.6 + ((next - angle) / Math.max(8, event.timeStamp - from.at)) * 16 * 0.4;
    from.at = event.timeStamp;
    from.way = Math.max(from.way, Math.hypot(event.clientX - from.x, event.clientY - from.y));
    setAngle(next);
    if (event.pointerType === 'mouse') setTilt(Math.max(-32, Math.min(38, from.tilt - (event.clientY - from.y) * 0.3)));
  };
  const look = (view: number, opened = false) => {
    cancelAnimationFrame(spin.current);
    // quay về góc gần nhất, không xoay ngược cả vòng
    setAngle((current) => current + ((((view - current) % 360) + 540) % 360) - 180);
    setTilt(opened ? 14 : 4);
    setOpen(opened);
  };
  const up = () => {
    setDragging(false);
    if (start.current.way < 5) return look(open ? VIEWS[0][1] : OPEN_AT, !open);
    let { speed } = start.current;
    const glide = () => {
      if (Math.abs(speed) < 0.15) return;
      setAngle((current) => current + speed);
      speed *= 0.95;
      spin.current = requestAnimationFrame(glide);
    };
    if (!calm()) glide();
  };
  const facing = ((angle % 360) + 540) % 360 - 180;
  return (
    <div className="select-none">
      <div
        className={`book-stage book3d-photo ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ '--depth': `${depth}px`, '--ground': tone.ground, '--angle': `${angle}deg`, '--tilt': `${tilt}deg` } as CSSProperties}
        data-open={open}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => setDragging(false)}
      >
        <div className={`book-box ${dragging || Math.abs(start.current.speed) > 0.15 ? '' : 'book-box-settle'}`}>
          <div className="book-face book-first"><p className="font-display text-2xl leading-none">{book.title}</p><p className="mt-1 text-sm">{book.author}</p><p className="mt-4 line-clamp-[12] text-[0.82rem] leading-relaxed whitespace-pre-line">{book.sample.split(/\n---\n/)[0] || book.about.split('\n')[0] || book.description}</p></div>
          {[0, 1, 2].map((sheet) => <div key={sheet} aria-hidden className="book-face book-loose" style={{ '--to': sheet } as CSSProperties} />)}
          <div className="book-face book-inner" style={{ background: tone.first }} />
          <div className="book-face book-front"><Cover src={book.cover} title={book.title} className="h-full w-full !rounded-none" /></div>
          <div className="book-face book-back" style={{ background: tone.ground, color: tone.ink }}>
            <p className="font-display text-3xl leading-none">{book.title}</p>
            <p className="mt-3 text-[0.95rem] leading-snug">{book.description}</p>
            <div className="mt-auto w-[58%] self-end"><Barcode isbn={book.isbn} /></div>
          </div>
          <div className="book-face book-spine flex flex-col items-center justify-between py-4" style={{ color: tone.ink }}><SpineFace book={{ title: book.title, pages: Math.min(book.pages ?? 200, (depth - 12) * 24) }} full={420} /></div>
          <div className="book-face book-pages" />
          <div className="book-face book-top" />
          <div className="book-face book-bottom" />
        </div>
        <div aria-hidden className="book-shadow" />
      </div>
      <div role="group" aria-label="Xoay sách" className="mt-6 flex justify-center gap-1.5 font-display text-lg leading-none">
        {VIEWS.map(([label, value]) => {
          const active = !open && Math.abs(((facing - value + 540) % 360) - 180) < 40;
          return <button key={label} type="button" aria-pressed={active} onClick={() => look(value)} className="rounded-full px-3.5 py-1.5 hover:bg-white/60 aria-pressed:bg-ink aria-pressed:text-white">{label}</button>;
        })}
        <button type="button" aria-pressed={open} onClick={() => look(open ? VIEWS[0][1] : OPEN_AT, !open)} className="rounded-full px-3.5 py-1.5 hover:bg-white/60 aria-pressed:bg-ink aria-pressed:text-white">Mở bìa</button>
      </div>
      <p className="mt-2 text-center text-sm text-stone-700">Kéo để xoay, bấm để mở bìa. Dày khoảng {thickness(book.pages ?? 200)} mm.</p>
    </div>
  );
}
