import { LENGTHS, MOODS, READERS, formatVnd, tagLabel } from '@bookhub/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type FormEvent, type ReactNode, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookCard, BookCardSkeleton } from '../components/BookCard';
import { Cover } from '../components/Cover';
import { PageHead } from '../components/PageHead';
import { Price } from '../components/Price';
import { SpineRows } from '../components/Spine';
import { Button, Empty, Notice, Pagination, Stars } from '../components/ui';
import { api } from '../lib/api';
import type { Book } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';

const SORTS = [
  ['popular', 'Bán chạy'],
  ['newest', 'Mới nhất'],
  ['rating', 'Điểm cao'],
  ['price-asc', 'Giá thấp đến cao'],
  ['price-desc', 'Giá cao đến thấp'],
  ['title', 'Tên A–Z'],
] as const;

const VIEWS = [['bia', 'Bìa'], ['gay', 'Gáy'], ['dong', 'Danh sách']] as const;

const INTROS: Record<string, string> = {
  'van-hoc-viet-nam': 'Từ Truyện Kiều tới những truyện ngắn miền Tây.',
  'van-hoc-nuoc-ngoai': 'Bản dịch đầy đủ, không rút gọn.',
  'thieu-nhi': 'Tranh, phiêu lưu và chuyện kể trước giờ ngủ.',
  'ky-nang': 'Đọc một chương, thử ngay trong ngày.',
  'lich-su': 'Sử nước mình và chuyện chung của loài người.',
  'khoa-hoc': 'Vũ trụ, sự sống và cách khoa học đổi hướng.',
  'tin-hoc': 'Những cuốn lập trình viên chuyền tay nhau.',
  'kinh-te': 'Tiền, thị trường và rủi ro.',
  'triet-hoc': 'Những câu hỏi không có đáp án cuối sách.',
};

export function Catalog() {
  const [params, setParams] = useSearchParams();
  const [filtering, setFiltering] = useState(false);
  const view = params.get('xem') ?? 'bia';
  const filter = {
    q: params.get('q') || undefined,
    category: params.get('the-loai') || undefined,
    sort: params.get('sap-xep') || 'popular',
    inStock: params.get('con-hang') ? 'true' : undefined,
    onSale: params.get('giam-gia') ? 'true' : undefined,
    minPrice: params.get('gia-tu') || undefined,
    maxPrice: params.get('gia-den') || undefined,
    length: params.get('do-day') || undefined,
    minRating: params.get('sao') || undefined,
    tag: params.get('hop') || undefined,
    page: Number(params.get('trang')) || 1,
  };
  const size = view === 'gay' ? 60 : 12;
  const books = useQuery({ queryKey: ['books', filter, size], queryFn: () => api.books(filter, size), placeholderData: keepPreviousData });
  const categories = useQuery({ queryKey: ['categories'], queryFn: api.categories, staleTime: Infinity });

  const change = (changes: Record<string, string | null>) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value);
        else next.delete(name);
      }
      if (!('trang' in changes)) next.delete('trang');
      return next;
    });

  const applyPrice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const digits = (name: string) => String(form.get(name) ?? '').replace(/\D/g, '') || null;
    change({ 'gia-tu': digits('gia-tu'), 'gia-den': digits('gia-den') });
  };

  const chosen = categories.data?.find((category) => category.slug === filter.category);
  const heading = filter.q ? `Kết quả cho "${filter.q}"` : (chosen?.name ?? (filter.onSale ? 'Sách đang giảm giá' : filter.tag ? tagLabel(filter.tag) : 'Tất cả sách'));
  useTitle(filter.q ? `Tìm "${filter.q}"` : heading);

  const length = LENGTHS.find((item) => item.value === filter.length);
  const chips = [
    filter.q && ['q', `Từ khóa: ${filter.q}`],
    chosen && ['the-loai', chosen.name],
    filter.tag && ['hop', tagLabel(filter.tag)],
    length && ['do-day', `Dày ${length.hint}`],
    filter.minRating && ['sao', `Từ ${filter.minRating} sao`],
    filter.minPrice && ['gia-tu', `Từ ${formatVnd(Number(filter.minPrice))}`],
    filter.maxPrice && ['gia-den', `Tới ${formatVnd(Number(filter.maxPrice))}`],
    filter.inStock && ['con-hang', 'Còn hàng'],
    filter.onSale && ['giam-gia', 'Đang giảm giá'],
  ].filter((chip): chip is [string, string] => Boolean(chip));

  return (
    <>
      <PageHead title={heading} art={filter.category ?? (filter.onSale ? 'canh-hoa' : 'pho')} books={books.data?.items} lead={(filter.category && INTROS[filter.category]) || (books.data && `${books.data.total} cuốn. Bấm vào tên sách để xem, hoặc rê chuột lên bìa để xem nhanh.`)} />
      <div className="grid gap-x-12 gap-y-6 md:grid-cols-[210px_1fr]">
        <aside>
          <Button variant="secondary" className="w-full md:hidden" aria-expanded={filtering} onClick={() => setFiltering(!filtering)}>{filtering ? 'Ẩn bộ lọc' : `Lọc sách${chips.length ? ` (${chips.length})` : ''}`}</Button>
          <div className={`${filtering ? 'mt-5' : 'hidden'} space-y-7 md:mt-0 md:block`}>
            <Group title="Thể loại">
              <Choice active={!filter.category} onClick={() => change({ 'the-loai': null })}>Tất cả</Choice>
              {categories.data?.map((category) => <Choice key={category.id} active={category.slug === filter.category} onClick={() => change({ 'the-loai': category.slug })} count={category.count}>{category.name}</Choice>)}
            </Group>
            <Group title="Hợp với">
              {[...MOODS, ...READERS].map((tag) => <Choice key={tag.value} active={filter.tag === tag.value} onClick={() => change({ hop: filter.tag === tag.value ? null : tag.value })}>{tag.label}</Choice>)}
            </Group>
            <Group title="Độ dày">
              {LENGTHS.map((item) => <Choice key={item.value} active={filter.length === item.value} onClick={() => change({ 'do-day': filter.length === item.value ? null : item.value })}>{item.hint[0]!.toUpperCase() + item.hint.slice(1)}</Choice>)}
            </Group>
            <Group title="Đánh giá">
              {['4.5', '4'].map((value) => <Choice key={value} active={filter.minRating === value} onClick={() => change({ sao: filter.minRating === value ? null : value })}>Từ {value.replace('.', ',')} sao</Choice>)}
            </Group>
            <form key={`${filter.minPrice}-${filter.maxPrice}`} onSubmit={applyPrice}>
              <h2 className="font-display text-2xl leading-none">Khoảng giá (đ)</h2>
              <div className="mt-2 flex items-center gap-2">
                <input name="gia-tu" inputMode="numeric" defaultValue={filter.minPrice} placeholder="Từ" aria-label="Giá từ" className="w-full min-w-0 rounded border border-stone-300 bg-white px-2 py-1.5" />
                <input name="gia-den" inputMode="numeric" defaultValue={filter.maxPrice} placeholder="Đến" aria-label="Giá đến" className="w-full min-w-0 rounded border border-stone-300 bg-white px-2 py-1.5" />
              </div>
              <Button type="submit" variant="secondary" className="mt-2 w-full !py-1.5">Lọc giá</Button>
            </form>
            <div className="space-y-1">
              <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(filter.inStock)} onChange={(event) => change({ 'con-hang': event.target.checked ? '1' : null })} /> Chỉ sách còn hàng</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(filter.onSale)} onChange={(event) => change({ 'giam-gia': event.target.checked ? '1' : null })} /> Đang giảm giá</label>
            </div>
          </div>
        </aside>
        <section aria-busy={books.isFetching}>
          <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-b-2 border-ink pb-3">
            <p>{books.data ? `${books.data.total} cuốn` : ' '}</p>
            <div role="group" aria-label="Kiểu xem" className="flex font-display text-xl leading-none">
              {VIEWS.map(([value, label]) => <button key={value} type="button" aria-pressed={view === value} onClick={() => change({ xem: value === 'bia' ? null : value })} className="border-2 border-r-0 border-ink px-3.5 py-1.5 first:rounded-l-full last:rounded-r-full last:border-r-2 hover:bg-white aria-pressed:bg-ink aria-pressed:text-white">{label}</button>)}
            </div>
            <label className="ml-auto flex items-center gap-2">Sắp xếp
              <select value={filter.sort} onChange={(event) => change({ 'sap-xep': event.target.value })} className="rounded border border-stone-300 bg-white px-2 py-1.5">{SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
            </label>
          </div>
          {chips.length > 0 && (
            <ul aria-label="Đang lọc" className="mb-6 flex flex-wrap gap-2">
              {chips.map(([name, label]) => <li key={name}><button type="button" onClick={() => change({ [name]: null })} className="flex items-center gap-2 rounded-full bg-brand py-1 pr-3 pl-4 text-white hover:bg-brand-dark">{label} <span aria-hidden>×</span><span className="sr-only">, bỏ lọc</span></button></li>)}
              {chips.length > 1 && <li><button type="button" onClick={() => setParams(view === 'bia' ? {} : { xem: view })} className="px-2 py-1 text-brand underline">Bỏ hết</button></li>}
            </ul>
          )}
          {books.error && <Notice tone="error">{books.error.message}</Notice>}
          {books.data?.items.length === 0 && (
            <Empty title="Không tìm thấy sách nào">
              <p>Thử từ khóa ngắn hơn hoặc bỏ bớt bộ lọc.</p>
              <Button variant="quiet" onClick={() => setParams({})}>Xem tất cả sách</Button>
            </Empty>
          )}
          {view === 'gay' && books.data && books.data.items.length > 0 && <SpineRows books={books.data.items} />}
          {view === 'dong' && books.data && <ul className="divide-y divide-stone-200">{books.data.items.map((book) => <Row key={book.id} book={book} />)}</ul>}
          {view === 'bia' && (
            <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {books.isPending && Array.from({ length: 8 }, (_, index) => <BookCardSkeleton key={index} />)}
              {books.data?.items.map((book) => <BookCard key={book.id} book={book} />)}
            </div>
          )}
          {books.data && <Pagination page={books.data.page} pages={books.data.pages} onChange={(page) => change({ trang: String(page) })} />}
        </section>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <div role="group" aria-label={title}><h2 className="font-display text-2xl leading-none">{title}</h2><div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 md:block">{children}</div></div>;
}

function Choice({ active, count, onClick, children }: { active: boolean; count?: number; onClick(): void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className="flex items-baseline gap-2 py-0.5 text-left hover:text-brand aria-pressed:font-semibold aria-pressed:text-brand md:w-full">
      <span className={active ? 'underline decoration-hoe decoration-3 underline-offset-4' : ''}>{children}</span>{count !== undefined && <span className="text-sm text-stone-500 tabular-nums">{count}</span>}
    </button>
  );
}

function Row({ book }: { book: Book }) {
  const addToCart = useAddToCart();
  return (
    <li className="flex flex-wrap items-center gap-5 py-4">
      <Link to={`/sach/${book.slug}`} state={{ book }} tabIndex={-1} aria-hidden><Cover src={book.cover} title="" className="w-16" /></Link>
      <div className="min-w-0 flex-1 basis-52">
        <Link to={`/sach/${book.slug}`} state={{ book }} className="text-lg font-semibold hover:text-brand hover:underline">{book.title}</Link>
        <p className="text-stone-700">{book.author}. {book.category.name}{book.pages && `, ${book.pages} trang`}</p>
        {book.rating.average !== null && <p><Stars value={book.rating.average} /> <span className="text-stone-600">{book.rating.count} đánh giá</span></p>}
      </div>
      <Price book={book} />
      <Button variant="secondary" disabled={!book.stock} onClick={(event) => addToCart(book, 1, event.currentTarget.closest('li'))}>{book.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</Button>
    </li>
  );
}
