import { bandSvg, motifSvg } from '@bookhub/shared';
import { useMemo } from 'react';

/** Họa tiết bìa dùng làm hình minh họa. Đưa vào thẻ img nên nội dung SVG không chạy được mã. `tone` dùng màu riêng của thể loại để liền với nền chung quanh. */
export function Motif({ category, seed, tone = false, className = '' }: { category: string; seed?: string; tone?: boolean; className?: string }) {
  const src = useMemo(() => `data:image/svg+xml,${encodeURIComponent(tone ? bandSvg(category, 1).replace('xMinYMax', 'xMidYMid') : motifSvg(category, seed))}`, [category, seed, tone]);
  return <img src={src} alt="" className={`object-cover ${className}`} />;
}

export const MOTIF_NAMES = ['sen', 'thuyen', 'nui', 'pho', 'chim', 'canh-hoa', 'rung', 'khoa-hoc', 'van-hoc-nuoc-ngoai'] as const;
