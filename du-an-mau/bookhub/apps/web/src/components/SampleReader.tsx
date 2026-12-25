import { coverTone, readingHours, tagLabel } from '@bookhub/shared';
import { type ReactNode, useRef, useState } from 'react';
import type { BookDetail } from '../lib/types';
import { Cover } from './Cover';
import { FlipBook } from './FlipBook';
import { Icon } from './Icon';

/** Chia đoạn dài thành các trang vừa mắt, ngắt ở cuối câu. */
function split(text: string, size = 430) {
  const pages: string[] = [];
  let page = '';
  for (const piece of text.split(/(?<=[.!?…]["”]?)\s+|(?=\n)/)) {
    if (page && page.length + piece.length > size) {
      pages.push(page.trim());
      page = '';
    }
    page += piece.startsWith('\n') ? piece : `${page ? ' ' : ''}${piece}`;
  }
  return [...pages, page.trim()].filter(Boolean);
}

/** Lật xem bên trong: trang tên sách, giới thiệu, đoạn đọc thử nếu nhà xuất bản có gửi, rồi tới tác giả. */
export function SampleReader({ book }: { book: BookDetail }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const tone = coverTone(book.title);
  const text = (title: string, body: string, key: string): ReactNode => (
    <div key={key} className="flip-text flex h-full flex-col px-[10%] pt-[11%] pb-[7%]">
      {title && <p className="mb-5 border-b-2 border-son/70 pb-3 font-display text-4xl leading-none text-son">{title}</p>}
      <p className={`leading-relaxed whitespace-pre-line ${title ? 'flip-lead' : ''} ${body.length < 230 ? 'text-xl' : ''}`}>{body}</p>
    </div>
  );
  const samples = book.sample ? book.sample.split(/\n---\n/) : [];
  const pages: ReactNode[] = [
    <div key="bia" className="h-full"><Cover src={book.cover?.replace('/320.', '/640.') ?? null} title={book.title} className="h-full w-full !rounded-none" /></div>,
    <div key="lot" className="grid h-full place-items-center p-[10%] text-center" style={{ background: tone.ground, color: tone.ink }}><p className="font-display text-2xl leading-tight">{book.publisher}{book.year ? <><br />{book.year < 0 ? `${-book.year} TCN` : book.year}</> : null}</p></div>,
    <div key="ten" className="flex h-full flex-col items-center justify-center p-[10%] text-center"><p className="font-display text-5xl leading-[0.95] text-balance">{book.title}</p><p className="mt-3 text-lg">{book.author}</p>{book.pages && <p className="mt-10 text-stone-600">{book.pages} trang, đọc chừng {readingHours(book.pages).toLocaleString('vi')} giờ</p>}</div>,
    ...split(book.about || book.description).map((page, index) => text(index ? '' : 'Cuốn này viết gì', page, `ve-${index}`)),
    ...samples.map((page, index) => text(index ? '' : 'Đọc thử', page, `thu-${index}`)),
    ...(book.fit ? [text('Hợp với ai', `${book.fit}${book.tags.length ? `\n\n${book.tags.map(tagLabel).join(', ')}.` : ''}`, 'hop')] : []),
    ...(book.profile?.bio ? split(book.profile.bio).map((page, index) => text(index ? '' : book.author, page, `tac-gia-${index}`)) : []),
    <div key="het" className="grid h-full place-items-center p-[10%] text-center" style={{ background: tone.ground, color: tone.ink }}><div><p className="font-display text-4xl leading-none">Hết phần xem thử</p><p className="mt-3">Phần còn lại nằm trong sách.</p></div></div>,
  ];
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); dialog.current?.showModal(); }} className="flex items-center gap-2 rounded-full border-2 border-stone-300 bg-white px-5 py-2 font-display text-xl leading-none hover:border-brand"><Icon name="book" />{samples.length ? 'Lật đọc thử' : 'Lật xem bên trong'}</button>
      <dialog ref={dialog} aria-label={`Lật xem ${book.title}`} onClose={() => setOpen(false)} onClick={(event) => event.target === dialog.current && dialog.current.close()} className="m-auto w-[min(96vw,980px)] overflow-visible outline-none bg-transparent p-0 text-white backdrop:bg-brand-dark/90">
        {open && (
          <>
            <button type="button" aria-label="Đóng" onClick={() => dialog.current?.close()} className="absolute -top-3 right-0 z-10 grid size-11 -translate-y-full place-items-center rounded-full bg-white text-ink hover:bg-hoe"><Icon name="close" /></button>
            <FlipBook pages={pages} label={`Sách ${book.title}, kéo mép giấy để lật`} />
            <p className="mt-3 text-center text-stone-200">Kéo mép giấy để lật, hoặc dùng phím mũi tên.</p>
          </>
        )}
      </dialog>
    </>
  );
}
