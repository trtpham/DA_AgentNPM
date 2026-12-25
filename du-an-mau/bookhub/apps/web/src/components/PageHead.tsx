import { bandSvg, categoryTone } from '@bookhub/shared';
import { type CSSProperties, type ReactNode, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { photo } from '../lib/photos';
import type { Book } from '../lib/types';

interface Props {
  title: ReactNode;
  lead?: ReactNode;
  art?: string;
  /** Ảnh chụp thay cho dải tranh; `wide` trải ảnh hết bề ngang và đặt chữ đè lên. */
  shot?: string;
  wide?: boolean;
  /** Vài cuốn sách dựng nghiêng ở góc phải, dùng cho trang danh mục. */
  books?: Pick<Book, 'id' | 'cover' | 'title'>[];
  /** Chỉ có chữ, cho các trang cần đọc hơn cần ngắm. */
  plain?: boolean;
  crumbs?: [to: string, label: string][];
  children?: ReactNode;
}

/** Đầu trang trải hết bề ngang. Mỗi loại trang một kiểu: ảnh chụp, chồng sách thật, dải tranh khắc hoặc chỉ có chữ. */
export function PageHead({ title, lead, art = 'van-hoc-viet-nam', shot, wide, books, plain, crumbs = [], children }: Props) {
  const tone = categoryTone(art);
  const picture = shot ? photo(shot) : null;
  const drawn = !picture && !books?.length && !plain;
  const band = useMemo(() => (drawn ? `url("data:image/svg+xml,${encodeURIComponent(bandSvg(art))}")` : undefined), [art, drawn]);
  const over = Boolean(picture && wide);
  const style = plain ? undefined : over ? { background: '#1d211f', color: '#fff' } : { background: tone.ground, color: tone.ink };
  return (
    <header className={`page-head full ${over ? 'page-head-over' : ''} ${plain ? 'page-head-plain' : ''}`} style={style}>
      {band && <div aria-hidden className="page-head-art" style={{ backgroundImage: band }} />}
      {picture && <img src={picture.src} alt="" className="page-head-shot" style={{ objectPosition: picture.focus }} />}
      {Boolean(books?.length) && <div aria-hidden className="page-head-books">{books!.slice(0, 6).map((book, index) => <img key={book.id} src={book.cover ?? undefined} alt="" style={{ '--i': index } as CSSProperties} />)}</div>}
      <div className="mx-auto max-w-6xl px-4">
        <div className={`relative max-w-[34rem] py-9 md:py-11 ${plain ? '' : over ? 'md:min-h-[330px] md:pt-24' : 'md:min-h-[230px]'}`}>
          {crumbs.length > 0 && <nav aria-label="Đường dẫn" className="mb-3 flex flex-wrap gap-x-4 text-base">{crumbs.map(([to, label]) => <Link key={to} to={to} className="underline decoration-current/40 underline-offset-4 hover:decoration-current">{label}</Link>)}</nav>}
          <h1 className="font-display text-5xl leading-[0.95] text-balance md:text-7xl">{title}</h1>
          {lead && <div className="mt-3 max-w-[30rem] text-lg leading-snug">{lead}</div>}
          {children && <div className="mt-5">{children}</div>}
        </div>
      </div>
    </header>
  );
}
