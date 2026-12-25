import { coverTone, formatVnd, tagLabel } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { Book3D } from '../components/Book3D';
import { Cover } from '../components/Cover';
import { FollowButton } from '../components/FollowButton';
import { Icon } from '../components/Icon';
import { Motif } from '../components/Motif';
import { Shelf } from '../components/Shelf';
import { Purchase } from '../components/book/Purchase';
import { Questions } from '../components/book/Questions';
import { ReadingPlan, SizeDrawing } from '../components/book/ReadingPlan';
import { Reviews } from '../components/book/Reviews';
import { Button, Stars } from '../components/ui';
import { api } from '../lib/api';
import { useRecent } from '../lib/recent';
import type { Book, BookDetail } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';

export function BookPage() {
  const { t } = useTranslation();
  const { slug = '' } = useParams();
  const { state, hash } = useLocation() as { state: { book?: Book } | null; hash: string };
  const { data, error, refetch } = useQuery({ queryKey: ['book', slug], queryFn: () => api.book(slug) });
  const see = useRecent((store) => store.see);
  const recent = useRecent((store) => store.books).filter((item) => item.slug !== slug).slice(0, 5);
  useEffect(() => {
    if (data) see(data);
  }, [data, see]);
  useEffect(() => {
    // mở từ thông báo có #hoi-dap hoặc #danh-gia: chờ dữ liệu xong mới có chỗ để cuộn tới
    if (data && hash) document.querySelector(hash)?.scrollIntoView();
  }, [data, hash]);
  // thẻ sách gửi kèm dữ liệu của nó, nên bìa và tên hiện ngay trong lúc chờ phần còn lại
  const book = data ?? (state?.book?.slug === slug ? state.book : undefined);
  useTitle(book?.title);
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!book) return <div aria-busy className="grid animate-pulse gap-12 pt-10 md:grid-cols-[320px_1fr]"><div className="aspect-[2/3] bg-stone-200" /><div className="h-16 w-2/3 bg-stone-200" /></div>;
  const tone = coverTone(book.title);
  return (
    <>
      <div className="full" style={{ background: `linear-gradient(color-mix(in oklab, ${tone.ground} 34%, white), color-mix(in oklab, ${tone.ground} 14%, var(--color-paper)))` }}>
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-12">
          <nav aria-label="Đường dẫn" className="text-base">
            <Link to="/sach" className="hover:underline">{t('Tất cả sách')}</Link> / <Link to={`/sach?the-loai=${book.category.slug}`} className="hover:underline">{book.category.name}</Link>
          </nav>
          <div className="mt-4 grid gap-x-14 gap-y-8 md:grid-cols-[minmax(0,380px)_1fr]">
            <div className="self-start" style={{ viewTransitionName: 'cover' }}>
              {data ? <Book3D key={data.id} book={data} /> : <div className="mx-auto max-w-[300px]"><Cover src={book.cover} title={book.title} className="w-full" /></div>}
            </div>
            <div>
              <h1 className="font-display text-6xl leading-[0.92] text-balance md:text-7xl">{book.title}</h1>
              <p className="mt-2 text-xl"><Link to={`/tac-gia/${encodeURIComponent(book.author)}`} className="underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son">{book.author}</Link></p>
              <p className="mt-2 flex flex-wrap items-center gap-x-4">
                {book.rating.average !== null && <a href="#danh-gia" className="hover:underline"><Stars value={book.rating.average} /> {book.rating.average.toFixed(1)} từ {book.rating.count} đánh giá</a>}
                <span>Đã bán {book.sold} cuốn</span>
              </p>
              {data && <p className="mt-4 max-w-prose text-xl leading-relaxed">{data.description}</p>}
              {data && data.tags.length > 0 && <ul aria-label="Nhãn" className="mt-4 flex flex-wrap gap-2">{data.tags.map((tag) => <li key={tag}><Link to={`/sach?hop=${tag}`} className="inline-block rounded-full border border-current/40 px-3 py-0.5 hover:border-ink hover:bg-white">{tagLabel(tag)}</Link></li>)}</ul>}
              {data && <Purchase key={data.id} book={data} />}
              {data?.events.map((event) => (
                <Link key={event.slug} to={`/su-kien/${event.slug}`} className="mt-3 flex items-center gap-3 rounded-lg bg-ink px-5 py-3 text-white hover:bg-brand-dark"><Icon name="calendar" className="size-6 shrink-0 text-hoe" /><span>{dayjs(event.startsAt).format('HH:mm DD/MM')}: <span className="underline underline-offset-4">{event.title}</span></span></Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      {data && <Story book={data} />}
      {data && <Bundle book={data} />}
      {data && <Questions book={data} />}
      {data && <Reviews key={data.id} book={data} />}
      {data && <Shelf title={t('Cùng thể loại')} books={data.related} more={{ to: `/sach?the-loai=${data.category.slug}`, label: t('Xem tất cả') }} />}
      <Shelf title={t('Bạn vừa xem')} books={recent} />
    </>
  );
}

function Story({ book }: { book: BookDetail }) {
  const { t } = useTranslation();
  const facts = [
    ['Nhà xuất bản', book.publisher],
    ['Năm in đầu', book.year && book.year < 0 ? `${-book.year} TCN` : book.year],
    ['Số trang', book.pages],
    ['Nặng', `${book.grams} g`],
    ['ISBN', book.isbn],
  ].filter(([, value]) => value);
  return (
    <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_320px]">
      <div>
        {book.about && (
          <section>
            <h2 className="font-display text-4xl leading-none">{t('Về cuốn sách')}</h2>
            <div className="book-text mt-4 max-w-prose text-xl leading-relaxed">{book.about.split(/\n{2,}/).map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}</div>
            {book.fit && <p className="mt-6 max-w-prose border-l-4 border-la pl-4 text-lg"><span className="block font-display text-2xl leading-none text-la">{t('Hợp với ai')}</span><span className="mt-1.5 block">{book.fit}</span></p>}
          </section>
        )}
        {book.profile?.bio && (
          <section className="mt-12 flex flex-wrap items-start gap-6 rounded-lg bg-white p-6 shadow-sm">
            <Motif category={book.category.slug} seed={book.author} className="size-28 rounded-full" />
            <div className="min-w-0 flex-1 basis-72">
              <h2 className="font-display text-3xl leading-none">{book.author}</h2>
              <p className="mt-1 text-stone-700">{[book.profile.country, book.profile.life].filter(Boolean).join(', ')}</p>
              <p className="mt-3 max-w-prose leading-relaxed">{book.profile.bio}</p>
              <p className="mt-4 flex flex-wrap items-center gap-3"><Link to={`/tac-gia/${encodeURIComponent(book.author)}`} className="font-display text-xl leading-none text-brand underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son">Mọi sách của tác giả</Link><FollowButton name={book.author} /></p>
            </div>
          </section>
        )}
      </div>
      <aside className="space-y-6">
        {book.pages && <ReadingPlan pages={book.pages} />}
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-display text-3xl leading-none">Thông số</h2>
          <dl className="mt-3 space-y-1.5">{facts.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-stone-200 pb-1.5"><dt className="text-stone-600">{label}</dt><dd className="tabular-nums">{value}</dd></div>)}</dl>
          <div className="mt-4"><SizeDrawing book={book} /></div>
        </section>
        {book.collections.length > 0 && (
          <section>
            <h2 className="font-display text-2xl leading-none">Có trong tủ sách</h2>
            <ul className="mt-3 space-y-2">{book.collections.map((item) => <li key={item.slug}><Link to={`/tu-sach/${item.slug}`} className="group flex items-center gap-3"><Motif category={item.art} tone className="size-12 rounded-full" /><span className="font-display text-xl leading-tight group-hover:underline">{item.title}</span></Link></li>)}</ul>
          </section>
        )}
      </aside>
    </div>
  );
}

/** Cuốn đang xem cùng hai cuốn hay được mua chung; bỏ chọn cuốn nào thì tổng tiền đổi theo. */
function Bundle({ book }: { book: BookDetail }) {
  const { t } = useTranslation();
  const addToCart = useAddToCart();
  const books = [book, ...book.alsoBought.filter((item) => item.stock > 0).slice(0, 2)];
  if (books.length < 2 || !book.stock) return null;
  const total = books.reduce((sum, item) => sum + item.price, 0);
  return (
    <section className="mt-16 rounded-lg bg-white p-6 shadow-sm md:p-8">
      <h2 className="font-display text-4xl leading-none">{t('Hay được mua cùng')}</h2>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-6">
        {books.map((item, index) => (
          <div key={item.id} className="flex items-center gap-5">
            {index > 0 && <span aria-hidden className="font-display text-4xl text-stone-400">+</span>}
            <Link to={`/sach/${item.slug}`} state={{ book: item }} className="group flex w-56 items-center gap-3"><Cover src={item.cover} title={item.title} className="w-20" /><span><span className="line-clamp-3 leading-snug font-semibold group-hover:underline">{item.title}</span><span className="tabular-nums">{formatVnd(item.price)}</span></span></Link>
          </div>
        ))}
        <div className="ml-auto text-right">
          <p className="font-display text-4xl leading-none">{formatVnd(total)}</p>
          <Button className="mt-3" onClick={() => books.forEach((item) => addToCart(item))}>Thêm cả {books.length} cuốn</Button>
        </div>
      </div>
    </section>
  );
}
