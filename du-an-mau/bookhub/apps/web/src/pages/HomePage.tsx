import { MOODS, categoryTone, formatVnd } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { BookCard } from '../components/BookCard';
import { CollectionTile } from '../components/CollectionTile';
import { Countdown } from '../components/Countdown';
import { Cover } from '../components/Cover';
import { EventTicket } from '../components/EventTicket';
import { Motif } from '../components/Motif';
import { Shot } from '../components/Shot';
import { photoFor } from '../lib/photos';
import { Shelf } from '../components/Shelf';
import { SpineShelf } from '../components/SpineShelf';
import { Stars } from '../components/ui';
import { api } from '../lib/api';
import type { Book, HomeData } from '../lib/types';

const MORE = 'font-display text-xl whitespace-nowrap text-brand underline decoration-hoe decoration-3 underline-offset-4 hover:decoration-son';

export function HomePage() {
  const { t } = useTranslation();
  const { data, error, refetch } = useQuery({ queryKey: ['home'], queryFn: api.home });
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <div aria-busy className="h-[640px] bg-[#3d5a51]" />;
  return (
    <>
      {data.shelf.length > 0 && <SpineShelf books={data.shelf} />}
      <div className="mx-auto max-w-6xl px-4"><Categories /></div>
      <Moods />
      {data.onSale.length > 0 && <Sale books={data.onSale} />}
      <div className="mx-auto max-w-6xl px-4"><Ranking books={data.popular} /></div>
      <RoomDoor />
      <div className="mx-auto max-w-6xl px-4"><Playground /></div>
      <div className="mx-auto max-w-6xl px-4">
        {data.collections.length > 0 && (
          <section className="mt-16">
            <Heading title={t('Tủ sách theo chủ đề')} to="/tu-sach" />
            <div className="mt-6 grid gap-4 md:grid-cols-6">{data.collections.map((collection, index) => <CollectionTile key={collection.id} collection={collection} className={index < 2 ? 'md:col-span-3' : 'md:col-span-2'} large={index < 2} />)}</div>
          </section>
        )}
        <Shelf title={t('Mới về')} books={data.newest} more={{ to: '/sach?sap-xep=newest', label: t('Xem tất cả') }} />
      </div>
      {data.author && <AuthorToday author={data.author} />}
      <div className="mx-auto max-w-6xl px-4 pb-20">
        {data.events.length > 0 && (
          <section className="mt-16">
            <Heading title={t('Sắp diễn ra')} to="/su-kien" />
            <div className="mt-6 grid gap-4 lg:grid-cols-3">{data.events.map((event) => <EventTicket key={event.id} event={event} narrow />)}</div>
          </section>
        )}
        {data.reviews.length > 0 && <Voices reviews={data.reviews} />}
        {data.posts.length > 0 && <News posts={data.posts} />}
      </div>
    </>
  );
}

function Heading({ title, to }: { title: string; to: string }) {
  const { t } = useTranslation();
  return <div className="flex items-baseline justify-between gap-4"><h2 className="font-display text-4xl">{title}</h2><Link to={to} className={MORE}>{t('Xem tất cả')}</Link></div>;
}

function Categories() {
  const { data } = useQuery({ queryKey: ['categories'], queryFn: api.categories, staleTime: Infinity });
  return (
    <nav aria-label="Thể loại" className="mt-14 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-5 lg:grid-cols-9">
      {data?.map((category) => (
        <Link key={category.id} to={`/sach?the-loai=${category.slug}`} className="group">
          <span className="block overflow-hidden rounded-t-full"><Motif category={category.slug} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-110" /></span>
          <span className="mt-2 block font-display text-xl leading-tight group-hover:underline">{category.name}</span>
          <span className="text-base text-stone-600">{category.count} cuốn</span>
        </Link>
      ))}
    </nav>
  );
}

const MOOD_ART = ['sen', 'thieu-nhi', 'thuyen', 'rung', 'triet-hoc', 'khoa-hoc'];

/** Cửa vào trang chọn sách: hỏi luôn câu đầu tiên ngay ở trang chủ. */
function Moods() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto mt-16 max-w-6xl px-4">
      <h2 className="font-display text-4xl">{t('Tối nay bạn muốn đọc gì?')}</h2>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-6">
        {MOODS.map((mood, index) => {
          const tone = categoryTone(MOOD_ART[index]!);
          return (
            <Link key={mood.value} to={`/chon-sach?thich=${mood.value}`} className="mood-tile group" style={{ background: tone.ground, color: tone.ink }}>
              <span className="p-4 font-display text-2xl leading-none text-balance">{t(mood.label)}</span>
              <Motif category={MOOD_ART[index]!} seed={undefined} tone className="h-24 w-full transition-transform duration-500 group-hover:scale-110" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Sale({ books }: { books: HomeData['onSale'] }) {
  const { t } = useTranslation();
  const until = books.flatMap((book) => book.saleEndsAt ?? []).sort()[0];
  return (
    <section className="mt-16 bg-white py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <h2 className="flex flex-wrap items-baseline gap-x-4 font-display text-5xl leading-none text-son">{t('Đang giảm giá')} {until && <span className="text-ink"><span className="text-2xl">{t('còn')}</span> <Countdown until={until} /></span>}</h2>
          <Link to="/khuyen-mai" className="rounded-full bg-son px-6 py-2.5 font-display text-xl leading-none text-white hover:brightness-90">{t('Lấy mã giảm giá')}</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-7 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">{books.map((book) => <BookCard key={book.id} book={book} />)}</div>
      </div>
    </section>
  );
}

/** Bảng xếp hạng thật theo số cuốn đã bán: hạng nhất lớn, các hạng sau là danh sách. */
function Ranking({ books }: { books: Book[] }) {
  const { t } = useTranslation();
  const [first, ...rest] = books;
  if (!first) return null;
  const most = first.sold;
  return (
    <section className="mt-16">
      <Heading title={t('Bán chạy nhất')} to="/sach" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[250px_1fr]">
        <Link to={`/sach/${first.slug}`} state={{ book: first }} viewTransition className="group block max-w-[250px]">
          <span className="book3d"><Cover src={first.cover?.replace('/320.', '/640.') ?? null} title={first.title} className="w-full" /></span>
          <p className="mt-4 flex items-baseline gap-3"><span className="font-display text-6xl leading-none text-son">1</span><span><strong className="group-hover:underline">{first.title}</strong><br />{first.sold} cuốn đã bán</span></p>
        </Link>
        <ol start={2} className="grid content-start gap-x-10 sm:grid-cols-2">
          {rest.slice(0, 8).map((book, index) => (
            <li key={book.id} className="border-b border-stone-200">
              <Link to={`/sach/${book.slug}`} state={{ book }} className="group flex items-center gap-4 py-3">
                <span className="w-9 text-right font-display text-4xl leading-none text-brand">{index + 2}</span>
                <Cover src={book.cover?.replace('/320.', '/160.') ?? null} title="" className="w-12" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold group-hover:underline">{book.title}</span>
                  <span className="mt-1.5 block h-1.5 bg-stone-200"><span className="block h-full bg-hoe" style={{ width: `${Math.max(3, (book.sold / most) * 100)}%` }} /></span>
                  <span className="mt-1 flex justify-between text-base text-stone-600"><span>{book.sold} cuốn</span><span>{formatVnd(book.price)}</span></span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Lối vào nhà sách 3D: hành lang kệ sách dựng bằng khối CSS, rê chuột thì cửa mở. */
/** Ba thứ để nghịch: bóc sách giấu mặt, tự vẽ bìa, trả lời bốn câu hỏi. */
function Playground() {
  return (
    <section className="mt-16 grid gap-4 md:grid-cols-[1.25fr_1fr]">
      <Link to="/hen-voi-sach" className="group relative grid min-h-[340px] overflow-hidden rounded-lg bg-[#2f4a3f] p-8 text-white md:row-span-2">
        <span className="z-1 max-w-[15rem]"><span className="block font-display text-5xl leading-[0.92] group-hover:underline">Hẹn với sách giấu mặt</span><span className="mt-3 block text-lg">Ba cuốn gói kín, chỉ có manh mối. Chọn một gói rồi xé giấy.</span></span>
        <span aria-hidden className="blind blind-home" style={{ '--lean': '7deg' } as CSSProperties}><span className="blind-box"><span className="blind-face" data-paper={0} /><span className="blind-edge" /><span className="blind-twine" /></span></span>
      </Link>
      <Link to="/tu-ve-bia" className="group relative flex min-h-[200px] items-start overflow-hidden rounded-lg bg-[#f0a868] p-7 text-[#2f1b3a]">
        <span className="z-1 max-w-[13rem]"><span className="block font-display text-4xl leading-none group-hover:underline">Tự vẽ bìa sách</span><span className="mt-2 block">Đổi cảnh, đổi màu, gõ tên cuốn sách của bạn.</span></span>
        <span aria-hidden className="fan absolute -right-2 -bottom-10 flex" style={{ '--mid': 1 } as CSSProperties}>{['sen', 'thuyen', 'nui'].map((art, index) => <span key={art} className="-ml-10 w-28 shrink-0 shadow-lg" style={{ '--i': index } as CSSProperties}><Motif category={art} seed={`bia ${art}`} className="aspect-[2/3] w-full rounded-sm" /></span>)}</span>
      </Link>
      <Link to="/chon-sach" className="group flex min-h-[200px] flex-col justify-between rounded-lg bg-[#c9d5d8] p-7 text-[#1f2a33]"><span className="block font-display text-4xl leading-none group-hover:underline">Chọn sách giúp tôi</span><span className="flex flex-wrap gap-2">{MOODS.slice(0, 5).map((mood) => <span key={mood.value} className="rounded-full bg-white/80 px-3.5 py-1 font-display text-xl leading-none">{mood.label}</span>)}</span></Link>
    </section>
  );
}

function RoomDoor() {
  const { t } = useTranslation();
  const { data } = useQuery({ queryKey: ['categories'], queryFn: api.categories, staleTime: Infinity });
  return (
    <section className="mt-16 overflow-hidden bg-brand-dark text-white">
      <Link to="/dao-nha-sach" className="door mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-[1fr_1.15fr] md:py-0">
        <span>
          <span className="block font-display text-6xl leading-[0.92] md:text-7xl">{t('Dạo nhà sách 3D')}</span>
          <span className="mt-4 block max-w-md text-lg leading-relaxed">Chín kệ theo thể loại, bàn sách bán chạy ở giữa phòng. Đi lại gần, lấy một cuốn xuống, xoay xem gáy và bìa sau.</span>
          <span className="mt-6 inline-block rounded-full bg-hoe px-6 py-2.5 font-display text-2xl leading-none text-ink">Vào cửa</span>
        </span>
        <span aria-hidden className="door-hall">
          {data?.slice(0, 6).map((category, index) => (
            <span key={category.id} className="door-case" data-side={index % 2 ? 'right' : 'left'} style={{ '--row': Math.floor(index / 2), '--ground': categoryTone(category.slug).ground, color: categoryTone(category.slug).ink } as CSSProperties}>
              <span className="font-display text-xl leading-none">{category.name}</span>
              <Motif category={category.slug} tone className="mt-2 min-h-0 w-full flex-1" />
            </span>
          ))}
          <span className="door-end"><Motif category="lich-su" className="h-full w-full" /></span>
        </span>
      </Link>
    </section>
  );
}

function AuthorToday({ author }: { author: NonNullable<HomeData['author']> }) {
  const { t } = useTranslation();
  return (
    <section className="mt-16 bg-[#dfe8e3] py-12">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <h2 className="text-lg">{t('Tác giả hôm nay')}</h2>
          <p className="mt-1 font-display text-6xl leading-[0.95]">{author.name}</p>
          <p className="mt-2">{[author.country, author.life].filter(Boolean).join(', ')}</p>
          <p className="mt-4 max-w-prose text-lg leading-relaxed">{author.bio}</p>
          <Link to={`/tac-gia/${encodeURIComponent(author.name)}`} className="mt-5 inline-block rounded-full bg-ink px-6 py-2.5 font-display text-xl leading-none text-white hover:bg-brand-dark">Sách của {author.name}</Link>
        </div>
        <div className="fan flex justify-center py-6 pl-8 max-sm:[&_a]:w-24" style={{ '--mid': (author.books.length - 1) / 2 } as CSSProperties}>
          {author.books.map((book, index) => <Link key={book.id} to={`/sach/${book.slug}`} state={{ book }} className="relative -ml-8 w-36 shadow-xl hover:z-10 md:w-44" style={{ '--i': index } as CSSProperties}><Cover src={book.cover} title={book.title} className="w-full" /></Link>)}
        </div>
      </div>
    </section>
  );
}

/** Lời người đọc: cỡ chữ theo độ dài để câu ngắn nổi hơn. */
function Voices({ reviews }: { reviews: HomeData['reviews'] }) {
  const { t } = useTranslation();
  return (
    <section className="mt-16">
      <h2 className="font-display text-4xl">{t('Người đọc viết')}</h2>
      <div className="mt-6 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {reviews.map((review) => (
          <figure key={review.id} className="mb-6 break-inside-avoid border-t-4 border-ink bg-white p-5">
            <blockquote className={review.comment.length < 75 ? 'font-display text-3xl leading-[1.05]' : 'text-lg leading-relaxed'}>{review.comment}</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <Cover src={review.book.cover?.replace('/320.', '/160.') ?? null} title="" className="w-11" />
              <span className="min-w-0"><Stars value={review.rating} /><br /><span className="text-stone-700">{review.name}, về </span><Link to={`/sach/${review.book.slug}`} state={{ book: review.book }} className="underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son">{review.book.title}</Link></span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function News({ posts }: { posts: HomeData['posts'] }) {
  const { t } = useTranslation();
  return (
    <section className="mt-16">
      <Heading title={t('Từ nhà sách')} to="/tin-tuc" />
      <div className="mt-6 grid gap-8 md:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} to={`/tin-tuc/${post.slug}`} className="group">
            <Shot picture={photoFor(post.slug)} className="aspect-[16/10] w-full rounded-lg" />
            <p className="mt-3 text-base text-stone-600">{dayjs(post.publishedAt).format('DD/MM/YYYY')}</p>
            <h3 className="mt-1 font-display text-3xl leading-none group-hover:underline">{post.title}</h3>
            <p className="mt-2 text-stone-700">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
