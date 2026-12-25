import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { burst } from '../lib/bits';

/** Thẻ cào: quét chuột hoặc ngón tay để bay lớp bạc. Cào được hơn nửa thì lớp bạc tự tan. Có nút mở cho người dùng bàn phím. */
export function ScratchCard({ children, onDone }: { children: ReactNode; onDone?(): void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const strokes = useRef(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const node = canvas.current!;
    const { width, height } = node.getBoundingClientRect();
    const scale = Math.min(2, devicePixelRatio);
    Object.assign(node, { width: width * scale, height: height * scale });
    const pen = node.getContext('2d')!;
    pen.scale(scale, scale);
    const silver = pen.createLinearGradient(0, 0, width, height);
    for (const [stop, color] of [[0, '#c9d1d0'], [0.35, '#f3f5f4'], [0.5, '#aeb8b6'], [0.72, '#e4e9e8'], [1, '#b9c3c1']] as const) silver.addColorStop(stop, color);
    pen.fillStyle = silver;
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = 'rgb(29 33 31 / 0.13)';
    pen.font = "700 26px 'Yanone Kaffeesatz', sans-serif";
    for (let y = 18; y < height + 30; y += 38) for (let x = (y % 76 ? -40 : 0); x < width; x += 118) pen.fillText('BookHub', x, y);
    pen.fillStyle = '#1d211f';
    pen.font = "700 34px 'Yanone Kaffeesatz', sans-serif";
    pen.textAlign = 'center';
    pen.fillText('Cào ở đây', width / 2, height / 2 + 10);
  }, []);
  const finish = () => { setDone(true); onDone?.(); };
  const cleared = () => {
    const node = canvas.current!;
    const { data } = node.getContext('2d')!.getImageData(0, 0, node.width, node.height);
    let empty = 0;
    let all = 0;
    for (let i = 3; i < data.length; i += 4 * 97) { all += 1; if (data[i]! < 40) empty += 1; }
    return empty / all;
  };
  const scratch = (event: PointerEvent<HTMLCanvasElement>) => {
    if (done || (event.pointerType === 'mouse' && !(event.buttons & 1))) { last.current = null; return; }
    const box = event.currentTarget.getBoundingClientRect();
    const point = { x: event.clientX - box.left, y: event.clientY - box.top };
    const from = last.current ?? point;
    const pen = event.currentTarget.getContext('2d')!;
    pen.globalCompositeOperation = 'destination-out';
    // nét cào lởm chởm như mép đồng xu, không phải một vệt cọ tròn
    pen.lineCap = 'round';
    for (let hair = -3; hair <= 3; hair += 1) {
      const shift = hair * 5.500 + Math.random() * 3;
      pen.lineWidth = 7 + Math.random() * 7;
      pen.beginPath();
      pen.moveTo(from.x + shift * 0.5, from.y + shift);
      pen.lineTo(point.x + shift * 0.5 + 0.1, point.y + shift);
      pen.stroke();
    }
    if (strokes.current % 3 === 0) burst(event.clientX, event.clientY, { colors: ['#c9d1d0', '#eef1f0', '#aeb8b6'], count: 2, size: 5, push: 26 });
    last.current = point;
    strokes.current += 1;
    if (strokes.current % 8 === 0 && cleared() > 0.52) finish();
  };
  return (
    <div className="relative overflow-hidden rounded-lg">
      {children}
      <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full cursor-grab touch-none transition-opacity duration-700 active:cursor-grabbing ${done ? 'pointer-events-none opacity-0' : ''}`} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); scratch(event); }} onPointerMove={scratch} onPointerUp={() => { last.current = null; }} />
      {!done && <button type="button" onClick={finish} className="sr-only focus:not-sr-only focus:absolute focus:right-3 focus:bottom-3 focus:rounded-full focus:bg-white focus:px-4 focus:py-1.5">Mở thẻ không cần cào</button>}
    </div>
  );
}
