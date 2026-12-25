import { type CSSProperties, useMemo } from 'react';

const COLORS = ['#1f5c5a', '#d99a2b', '#e07f66', '#4b2a45', '#a9cdb9', '#6d1f2e'];

/** Giấy màu rơi một lần khi đặt hàng xong. */
export function Confetti() {
  const pieces = useMemo(() => Array.from({ length: 46 }, (_, index) => ({ left: Math.random() * 100, delay: Math.random() * 0.7, drift: Math.random() * 180 - 90, turn: Math.random() * 1_080 - 540, color: COLORS[index % COLORS.length] })), []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((piece, index) => <span key={index} className="confetti" style={{ left: `${piece.left}%`, background: piece.color, animationDelay: `${piece.delay}s`, '--drift': `${piece.drift}px`, '--turn': `${piece.turn}deg` } as CSSProperties} />)}
    </div>
  );
}
