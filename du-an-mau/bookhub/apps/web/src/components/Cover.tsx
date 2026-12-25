import { coverTone } from '@bookhub/shared';
import { useState } from 'react';

export function Cover({ src, title, className = '' }: { src: string | null; title: string; className?: string }) {
  const { ground, ink } = coverTone(title);
  const [broken, setBroken] = useState<string | null>(null);
  if (!src || broken === src) return <div className={`flex aspect-[2/3] items-start rounded-sm p-3 font-display text-2xl leading-none ${className}`} style={{ background: ground, color: ink }}>{title}</div>;
  // màu nền hiện trước trong lúc ảnh đang tải
  return <img src={src} alt={title && `Bìa sách ${title}`} loading="lazy" onError={() => setBroken(src)} className={`aspect-[2/3] rounded-sm object-cover ${className}`} style={{ background: ground }} />;
}
