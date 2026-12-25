import { barcode13, formatVnd } from '@bookhub/shared';
import { type CSSProperties, type PointerEvent, useState } from 'react';
import type { Loyalty, User } from '../lib/types';
import { Motif } from './Motif';

const TIER = { Bạc: ['#d3dad6', '#1d211f', 'nui'], Vàng: ['#dca541', '#1d211f', 'lich-su'], 'Kim cương': ['#12332f', '#ffffff', 'khoa-hoc'] } as Record<string, [string, string, string]>;

/** Mã 13 số của thẻ, suy từ mã tài khoản để quầy quét được; số cuối là số kiểm. */
function cardNumber(id: string) {
  const body = `20${[...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 10_000_000_000, 7).toString().padStart(10, '0')}`;
  const sum = [...body].reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return body + ((10 - (sum % 10)) % 10);
}

/** Thẻ thành viên nghiêng theo con trỏ, bấm thì lật ra mặt sau có mã vạch. */
export function MemberCard({ user, loyalty }: { user: User; loyalty: Loyalty }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [back, setBack] = useState(false);
  const [ground, ink, art] = TIER[loyalty.tier] ?? TIER.Bạc!;
  const number = cardNumber(user.id);
  const move = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    setTilt({ x: ((event.clientX - box.left) / box.width - 0.5) * 2, y: ((event.clientY - box.top) / box.height - 0.5) * 2 });
  };
  return (
    <button type="button" aria-label={back ? 'Lật về mặt trước thẻ' : 'Lật thẻ thành viên xem mã vạch'} onClick={() => setBack(!back)} onPointerMove={move} onPointerLeave={() => setTilt({ x: 0, y: 0 })} className="member-stage block w-full max-w-[420px] text-left" style={{ '--rx': `${-tilt.y * 9}deg`, '--ry': `${tilt.x * 13 + (back ? 180 : 0)}deg`, '--gx': `${50 + tilt.x * 40}%`, '--gy': `${50 + tilt.y * 40}%` } as CSSProperties}>
      <span className="member-card" style={{ color: ink }}>
        <span className="member-face flex flex-col justify-between p-6" style={{ background: ground }}>
          <Motif category={art} tone className="absolute -right-12 -bottom-14 size-60 rounded-full" />
          <span className="relative flex justify-between font-display text-3xl leading-none"><span>BookHub</span><span>{loyalty.tier}</span></span>
          <span className="relative"><span className="block font-display text-6xl leading-none">{loyalty.points} điểm</span><span className="mt-1 block">đổi được {formatVnd(loyalty.points * 100)}</span></span>
          <span className="relative font-display text-2xl leading-none">{user.name}</span>
        </span>
        <span className="member-face member-back flex flex-col justify-center gap-3 bg-white p-7 text-ink">
          <svg viewBox="0 0 95 34" preserveAspectRatio="none" className="h-24 w-full" role="img" aria-label={`Mã thẻ ${number}`}>{[...barcode13(number)].map((bit, index) => bit === '1' && <rect key={index} x={index} width={1.02} height={34} fill="#1d211f" />)}</svg>
          <span className="text-center font-mono tracking-[0.25em]">{number}</span>
          <span className="text-center text-stone-700">Đưa mã này ở quầy để tích điểm</span>
        </span>
      </span>
    </button>
  );
}
