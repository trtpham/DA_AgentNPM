import { type CSSProperties, useEffect, useState } from 'react';
import { calm } from '../stage/loop';
import { Cover } from './Cover';

/** Thùng hàng 3D: sách rơi vào, nắp đóng lại, dán nhãn. Hiện một lần sau khi đặt hàng xong. */
export function Parcel({ covers, code }: { covers: { src: string | null; title: string }[]; code: string }) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setClosed(true), calm() ? 0 : 1_300 + covers.length * 260);
    return () => clearTimeout(timer);
  }, [covers.length]);
  return (
    <div aria-hidden className="parcel-stage" data-closed={closed}>
      <div className="parcel">
        {covers.slice(0, 4).map((cover, index) => <span key={cover.title} className="parcel-book" style={{ animationDelay: `${300 + index * 260}ms`, '--turn': `${(index % 2 ? 1 : -1) * (6 + index * 4)}deg`, '--deep': `${-70 + index * 9}px` } as CSSProperties}><Cover src={cover.src} title={cover.title} className="w-full" /></span>)}
        <span className="parcel-side parcel-floor" />
        <span className="parcel-side parcel-back" />
        <span className="parcel-side parcel-left" />
        <span className="parcel-side parcel-right" />
        <span className="parcel-side parcel-front"><span className="parcel-label"><span className="font-display text-xl leading-none">BookHub</span><span>{code}</span></span></span>
        <span className="parcel-lid parcel-lid-back" />
        <span className="parcel-lid parcel-lid-front" />
      </div>
    </div>
  );
}
