import { coverTone, readingHours, readingSessions, thickness } from '@bookhub/shared';
import dayjs from 'dayjs';
import { useState } from 'react';
import type { BookDetail } from '../../lib/types';

/** Kéo thanh trượt để biết ngày đọc xong. */
export function ReadingPlan({ pages }: { pages: number }) {
  const [minutes, setMinutes] = useState(30);
  const sessions = readingSessions(pages, minutes);
  const end = dayjs().add(sessions - 1, 'day');
  return (
    <section className="rounded-lg bg-hoe p-5">
      <h2 className="font-display text-3xl leading-none">Bao giờ đọc xong?</h2>
      <label className="mt-3 block">Mỗi tối đọc <strong className="tabular-nums">{minutes} phút</strong>
        <input type="range" min={10} max={120} step={5} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} className="mt-2 block w-full accent-(--color-brand)" />
      </label>
      <p className="mt-2 text-lg leading-snug">Bắt đầu tối nay thì xong {sessions === 1 ? 'ngay trong tối' : <>sau <strong>{sessions} tối</strong>, vào ngày <strong>{end.format(end.year() === dayjs().year() ? 'DD/MM' : 'DD/MM/YYYY')}</strong></>}. Tổng cộng chừng {readingHours(pages).toLocaleString('vi')} giờ.</p>
    </section>
  );
}

/** Kích thước thật của sách đặt cạnh một chiếc điện thoại 15 cm để dễ hình dung. */
export function SizeDrawing({ book }: { book: BookDetail }) {
  const thick = thickness(book.pages ?? 200);
  const scale = 0.62;
  const tone = coverTone(book.title);
  return (
    <svg viewBox="0 0 250 150" role="img" aria-label={`Sách khổ 13 nhân 20,5 xăng-ti-mét, dày khoảng ${thick} mi-li-mét, đặt cạnh điện thoại cao 15 xăng-ti-mét`} className="w-full">
      <g fill="none" stroke="#3a4440" strokeWidth={1.5}>
        <rect x={6} y={146 - 205 * scale} width={130 * scale} height={205 * scale} rx={2} fill={tone.ground} />
        <rect x={98} y={146 - 205 * scale} width={Math.max(3, thick * scale)} height={205 * scale} rx={1} fill={tone.ground} fillOpacity={0.75} />
        <rect x={190} y={146 - 150 * scale} width={72 * scale} height={150 * scale} rx={6} fill="#fff" />
        <path d="M2 146H248" />
      </g>
      <g fontSize={11} fill="#3a4440"><text x={18} y={88} fill={tone.ink}>13 × 20,5 cm</text><text x={98 + thick * scale + 6} y={34}>{thick} mm</text><text x={194} y={104}>15 cm</text></g>
    </svg>
  );
}
