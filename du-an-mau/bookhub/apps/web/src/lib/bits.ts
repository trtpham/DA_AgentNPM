import { calm } from '../stage/loop';

/** Mẩu giấy, vụn bạc bắn ra rồi rơi theo trọng lực, tự dọn khi rơi xong. Tọa độ tính theo màn hình. */
export function burst(x: number, y: number, { colors, count = 8, size = 9, push = 90, way = 0 }: { colors: string[]; count?: number; size?: number; push?: number; way?: number }) {
  if (calm()) return;
  for (let i = 0; i < count; i += 1) {
    const bit = document.createElement('i');
    const big = size * (0.5 + Math.random() * 0.8);
    Object.assign(bit.style, { position: 'fixed', zIndex: '70', left: `${x}px`, top: `${y}px`, width: `${big}px`, height: `${big * (0.5 + Math.random() * 0.6)}px`, background: colors[i % colors.length], borderRadius: `${Math.random() * 3}px ${Math.random() * 5}px`, pointerEvents: 'none' });
    // hộp thoại đang mở nằm trên mọi thứ, nên mẩu giấy phải nằm trong đó mới thấy
    (document.querySelector('dialog[open]') ?? document.body).append(bit);
    const [dx, up] = [(Math.random() - 0.5) * push * 2 + way * push, (0.4 + Math.random()) * push * 0.7];
    const [turn, fall] = [(Math.random() - 0.5) * 900, 140 + Math.random() * 160];
    const frames = Array.from({ length: 9 }, (_, step) => {
      const t = step / 8;
      return { transform: `translate(${dx * (1 - (1 - t) ** 2)}px, ${-up * 4 * t * (1 - t) + fall * t * t}px) rotate(${turn * t}deg) rotateX(${turn * 1.7 * t}deg)`, opacity: t < 0.65 ? 1 : (1 - t) / 0.35 };
    });
    bit.animate(frames, { duration: 700 + Math.random() * 500, easing: 'linear' }).finished.finally(() => bit.remove());
  }
}
