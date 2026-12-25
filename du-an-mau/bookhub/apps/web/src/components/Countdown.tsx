import { useEffect, useState } from 'react';

const two = (value: number) => String(value).padStart(2, '0');

/** Đếm ngược tới lúc hết khuyến mãi. Trình đọc màn hình chỉ đọc một lần, không đọc từng giây. */
export function Countdown({ until }: { until: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.floor((new Date(until).getTime() - now) / 1_000));
  const days = Math.floor(left / 86_400);
  return (
    <span role="timer" aria-live="off" className="font-display text-4xl tabular-nums">
      {days > 0 && `${days} ngày `}
      {two(Math.floor(left / 3_600) % 24)}:{two(Math.floor(left / 60) % 60)}:{two(left % 60)}
    </span>
  );
}
