import { bandSvg } from '@bookhub/shared';
import { type CSSProperties, useMemo } from 'react';

export const ARTS = [
  { value: 'van-hoc-viet-nam', label: 'Trăng trên sóng' },
  { value: 'van-hoc-nuoc-ngoai', label: 'Vòm cửa' },
  { value: 'thieu-nhi', label: 'Diều' },
  { value: 'ky-nang', label: 'Bậc thang' },
  { value: 'lich-su', label: 'Trống đồng' },
  { value: 'khoa-hoc', label: 'Hành tinh' },
  { value: 'tin-hoc', label: 'Bảng mạch' },
  { value: 'kinh-te', label: 'Đồng xu' },
  { value: 'triet-hoc', label: 'Mê cung' },
];

/** Dải họa tiết Đông Hồ, cùng bộ hình với trang khách. */
export function Motif({ art, tiles = 1, style }: { art: string; tiles?: number; style?: CSSProperties }) {
  const src = useMemo(() => `data:image/svg+xml,${encodeURIComponent(bandSvg(art, tiles))}`, [art, tiles]);
  return <img src={src} alt="" style={{ objectFit: 'cover', display: 'block', ...style }} />;
}

/** Danh sách chọn họa tiết có hình xem trước. */
export const artOptions = ARTS.map(({ value, label }) => ({ value, label: <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Motif art={value} style={{ width: 26, height: 22, borderRadius: 4 }} />{label}</span> }));
