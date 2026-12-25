import { COVER_PALETTES, COVER_SCENES, customCover } from '@bookhub/shared';
import { type CSSProperties, type PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../components/ui';
import { useToasts } from '../lib/toast';
import { useTitle } from '../lib/useTitle';

interface Design { scene: string; palette: string; layout: 'tren' | 'duoi' | 'nhan'; seed: number; title: string; author: string }
const FIRST: Design = { scene: 'sen', palette: 'chieu', layout: 'tren', seed: 7, title: 'Mùa hè năm ấy', author: 'Tên bạn' };
const KEY = 'bookhub-bia-tu-ve';
const LAYOUTS = [['tren', 'Chữ ở trên'], ['duoi', 'Chữ ở dưới'], ['nhan', 'Nhãn giữa bìa']] as const;
const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
const load = (): Design => { try { return { ...FIRST, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Design>) }; } catch { return FIRST; } };

/** Tự vẽ bìa: đổi cảnh, màu, chỗ đặt chữ; cuốn sách bên cạnh đổi theo và xoay được. Tải về dạng PNG. */
export function CoverPage() {
  useTitle('Tự vẽ bìa sách');
  const [design, setDesign] = useState(load);
  const show = useToasts((state) => state.show);
  const set = (part: Partial<Design>) => setDesign((before) => ({ ...before, ...part }));
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(design)), [design]);
  const cover = useMemo(() => customCover({ ...design, width: 600 }), [design]);
  const scenes = useMemo(() => COVER_SCENES.map((scene) => ({ scene, src: uri(customCover({ scene, palette: design.palette, seed: design.seed, width: 90 }).svg) })), [design.palette, design.seed]);
  const any = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
  const surprise = () => set({ scene: any(COVER_SCENES), palette: any(COVER_PALETTES).name, layout: any(LAYOUTS)[0], seed: Math.floor(Math.random() * 9_999) + 1 });

  const [spin, setSpin] = useState({ angle: -26, tilt: 5, on: false });
  const from = useRef({ x: 0, y: 0, angle: 0, tilt: 0 });
  const down = (event: PointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture(event.pointerId); from.current = { x: event.clientX, y: event.clientY, angle: spin.angle, tilt: spin.tilt }; setSpin({ ...spin, on: true }); };
  const move = (event: PointerEvent) => spin.on && setSpin({ on: true, angle: from.current.angle + (event.clientX - from.current.x) * 0.55, tilt: Math.max(-30, Math.min(35, from.current.tilt - (event.clientY - from.current.y) * 0.3)) });
  const up = () => setSpin((now) => ({ ...now, on: false }));

  async function download() {
    const [w, h] = [1_200, 1_800];
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const pen = canvas.getContext('2d')!;
    const image = new Image();
    image.src = uri(customCover({ ...design, width: w }).svg);
    await Promise.all([image.decode(), document.fonts.load("700 120px 'Yanone Kaffeesatz'", design.title)]);
    pen.drawImage(image, 0, 0, w, h);
    pen.fillStyle = cover.ink;
    pen.textBaseline = 'top';
    const words = design.title.split(' ');
    pen.font = "700 172px 'Yanone Kaffeesatz', sans-serif";
    const lines = words.reduce<string[]>((rows, word) => { const row = `${rows.at(-1) ?? ''} ${word}`.trim(); if (rows.length && pen.measureText(row).width < w - 200) rows[rows.length - 1] = row; else rows.push(word); return rows; }, []).slice(0, 4);
    let y = design.layout === 'tren' ? 96 : design.layout === 'duoi' ? 1_200 : 560;
    if (design.layout === 'nhan') {
      pen.fillStyle = '#fffdf6';
      pen.fillRect(120, 500, w - 240, lines.length * 156 + 230);
      pen.fillStyle = '#1d211f';
      pen.textAlign = 'center';
    }
    const x = design.layout === 'nhan' ? w / 2 : 96;
    for (const line of lines) { pen.fillText(line, x, y); y += 156; }
    pen.font = "400 66px Vollkorn, serif";
    pen.fillText(design.author, x, y + 24);
    const link = Object.assign(document.createElement('a'), { href: canvas.toDataURL('image/png'), download: 'bia-sach-cua-toi.png' });
    link.click();
    show('Đã lưu bìa của bạn');
  }

  return (
    <div className="full" style={{ background: `linear-gradient(color-mix(in oklab, ${cover.ground} 38%, white), var(--color-paper))` }}>
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-20">
        <h1 className="font-display text-6xl leading-[0.92] md:text-7xl">Tự vẽ bìa sách</h1>
        <p className="mt-3 max-w-xl text-xl">Bìa ở BookHub vẽ bằng công thức. Đây là bộ đồ nghề: chọn cảnh, chọn màu, gõ tên cuốn sách bạn muốn viết.</p>
        <div className="mt-8 grid items-start gap-12 lg:grid-cols-[400px_1fr]">
          <div className="lg:sticky lg:top-44">
            <div className={`book-stage ${spin.on ? 'cursor-grabbing' : 'cursor-grab'}`} style={{ '--depth': '34px', '--ground': cover.ground, '--angle': `${spin.angle}deg`, '--tilt': `${spin.tilt}deg` } as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <div className={`book-box ${spin.on ? '' : 'book-box-settle'}`}>
                <div className="book-face book-front"><img src={uri(cover.svg)} alt={`Bìa ${design.title}`} draggable={false} className="h-full w-full object-cover" /><div className="own-cover" data-layout={design.layout} style={{ color: cover.ink }}><p className="font-display">{design.title}</p><p>{design.author}</p></div></div>
                <div className="book-face book-back" style={{ background: cover.ground, color: cover.ink }}><p className="mt-auto font-display text-3xl leading-none">{design.title}</p><p>{design.author}</p></div>
                <div className="book-face book-spine flex items-center justify-center" style={{ color: cover.ink }}><span className="font-display text-xl leading-none whitespace-nowrap [writing-mode:vertical-rl]">{design.title}</span></div>
                <div className="book-face book-pages" /><div className="book-face book-top" /><div className="book-face book-bottom" />
              </div>
              <div aria-hidden className="book-shadow" />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3"><Button onClick={download}>Tải bìa về</Button><Button variant="secondary" onClick={surprise}>Vẽ ngẫu nhiên</Button></div>
          </div>
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1 block font-semibold">Tên sách</span><input value={design.title} maxLength={42} onChange={(event) => set({ title: event.target.value })} className="w-full rounded border border-stone-300 bg-white px-3 py-2" /></label>
              <label className="block"><span className="mb-1 block font-semibold">Tác giả</span><input value={design.author} maxLength={30} onChange={(event) => set({ author: event.target.value })} className="w-full rounded border border-stone-300 bg-white px-3 py-2" /></label>
            </div>
            <div role="group" aria-label="Chỗ đặt chữ" className="flex flex-wrap gap-2">{LAYOUTS.map(([value, label]) => <button key={value} type="button" aria-pressed={design.layout === value} onClick={() => set({ layout: value })} className="rounded-full border-2 border-stone-300 bg-white px-4 py-1.5 font-display text-xl leading-none hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white">{label}</button>)}</div>
            <div>
              <h2 className="font-display text-3xl leading-none">Màu</h2>
              <div className="mt-3 flex flex-wrap gap-2.5">{COVER_PALETTES.map((tone) => <button key={tone.name} type="button" aria-label={`Bộ màu ${tone.name}`} aria-pressed={design.palette === tone.name} onClick={() => set({ palette: tone.name })} className="size-11 overflow-hidden rounded-full border-3 border-white shadow transition-transform hover:scale-115 aria-pressed:scale-115 aria-pressed:border-ink" style={{ background: `conic-gradient(${tone.ground} 0 50%, ${tone.first} 0 78%, ${tone.second} 0)` }} />)}</div>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-4"><h2 className="font-display text-3xl leading-none">Cảnh</h2><button type="button" onClick={() => set({ seed: design.seed + 13 })} className="font-display text-xl text-brand underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son">Vẽ lại nét khác</button></div>
              <div className="mt-3 grid grid-cols-5 gap-2.5 sm:grid-cols-7 lg:grid-cols-8">{scenes.map(({ scene, src }) => <button key={scene} type="button" aria-label={`Cảnh ${scene.replaceAll('-', ' ')}`} aria-pressed={design.scene === scene} onClick={() => set({ scene })} className="overflow-hidden rounded border-3 border-transparent transition-transform hover:-translate-y-1 aria-pressed:border-ink"><img src={src} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover object-bottom" /></button>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
