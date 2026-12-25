import { readingHours, tagLabel } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api';
import { useQuick } from '../lib/quick';
import { useAddToCart } from '../lib/useAddToCart';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { Price } from './Price';
import { WishButton } from './WishButton';
import { Button, Stars } from './ui';

/** Xem nhanh một cuốn mà không rời danh sách đang duyệt. */
export function QuickView() {
  const { book, close } = useQuick();
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const addToCart = useAddToCart();
  const { data } = useQuery({ queryKey: ['book', book?.slug], queryFn: () => api.book(book!.slug), enabled: Boolean(book) });
  useEffect(() => {
    if (book) dialog.current?.showModal();
    else dialog.current?.close();
  }, [book]);
  useEffect(close, [pathname, close]);
  return (
    <dialog ref={dialog} onClose={close} onClick={(event) => event.target === dialog.current && close()} aria-label={book ? `Xem nhanh ${book.title}` : undefined} className="m-auto w-[min(94vw,820px)] rounded-lg bg-white p-0 shadow-2xl backdrop:bg-brand-dark/70">
      {book && (
        <div className="relative grid gap-8 p-6 sm:grid-cols-[230px_1fr] sm:p-9">
          <button type="button" aria-label={t('Đóng')} onClick={close} className="absolute top-3 right-3 p-1.5 text-stone-600 hover:text-son"><Icon name="close" /></button>
          <div ref={cover}><div className="book3d mx-auto max-w-[170px] sm:max-w-none"><Cover src={book.cover?.replace('/320.', '/640.') ?? null} title={book.title} className="w-full" /></div></div>
          <div className="flex min-w-0 flex-col">
            <h2 className="pr-8 font-display text-5xl leading-none">{book.title}</h2>
            <p className="mt-1 text-lg">{book.author}</p>
            {book.rating.average !== null && <p className="mt-1.5"><Stars value={book.rating.average} /> {book.rating.average.toFixed(1)} từ {book.rating.count} đánh giá</p>}
            <p className="mt-4 min-h-24 leading-relaxed">{data?.about.split('\n')[0] || data?.description}</p>
            <p className="mt-3 text-stone-700">{[book.pages && `${book.pages} trang, đọc chừng ${readingHours(book.pages).toLocaleString('vi')} giờ`, ...(data?.tags.slice(0, 2).map((tag) => tagLabel(tag).toLowerCase()) ?? [])].filter(Boolean).join('. ')}</p>
            <div className="mt-5"><Price book={book} large /></div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button disabled={!book.stock} onClick={() => { addToCart(book, 1, cover.current); close(); }}>{t(book.stock ? 'Thêm vào giỏ' : 'Hết hàng')}</Button>
              <Link to={`/sach/${book.slug}`} state={{ book }} className="px-2 font-display text-xl leading-none text-brand underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son">{t('Xem chi tiết')}</Link>
              <WishButton book={book} className="ml-auto p-1" size="size-7" />
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
