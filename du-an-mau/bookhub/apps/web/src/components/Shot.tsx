import type { photo } from '../lib/photos';

/** Ảnh trong thẻ bài viết và sự kiện; chưa có ảnh thì để một mảng màu. */
export function Shot({ picture, className = '' }: { picture: ReturnType<typeof photo>; className?: string }) {
  return picture ? <img src={picture.small} alt="" loading="lazy" className={`object-cover ${className}`} style={{ objectPosition: picture.focus }} /> : <span className={`block bg-stone-200 ${className}`} />;
}
