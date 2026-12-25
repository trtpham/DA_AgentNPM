import { READING_STATUS, goalPace, readingSessions } from '@bookhub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { Cover } from '../components/Cover';
import { SpineRows } from '../components/Spine';
import { Button, Empty } from '../components/ui';
import { api } from '../lib/api';
import { groupBy } from '../lib/group';
import { useToasts } from '../lib/toast';
import type { Book, ReadingItem, ReadingShelf, ReadingStatus } from '../lib/types';
import { useTitle } from '../lib/useTitle';

const useShelfChange = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; status?: ReadingStatus | 'none'; page?: number; note?: string }) => (input.status === 'none' ? api.takeOffShelf(id) : api.putOnShelf(id, input as { status?: ReadingStatus; page?: number; note?: string })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['shelf'] }),
  });
};

/** Tủ sách cá nhân: mục tiêu năm, lịch đọc, sách đang đọc, muốn đọc và đã đọc. */
export function MyShelfPage() {
  useTitle('Tủ sách của tôi');
  const { data, error, refetch } = useQuery({ queryKey: ['shelf'], queryFn: api.shelf });
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <p>Đang mở tủ sách…</p>;
  const by = (status: ReadingStatus) => data.items.filter((item) => item.status === status);
  const done = by('done').sort((a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? ''));
  const years = [...groupBy(done, (item) => (item.finishedAt ? dayjs(item.finishedAt).year() : 0))];
  return (
    <div className="space-y-12">
      <h1 className="font-display text-5xl leading-none">Tủ sách của tôi</h1>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)]"><Goal shelf={data} /><Calendar shelf={data} /></div>
      {data.items.length === 0 && data.bought.length === 0 && <Empty title="Tủ còn trống"><p>Mở một cuốn sách, chọn "Xếp vào tủ sách".</p><Link to="/sach" className="text-brand underline">Tìm sách</Link></Empty>}
      {by('reading').length > 0 && <section><h2 className="font-display text-4xl leading-none">Đang đọc</h2><ul className="mt-5 grid gap-5 lg:grid-cols-2">{by('reading').map((item) => <Current key={item.book.id} item={item} />)}</ul></section>}
      {by('want').length > 0 && <Wanted title="Muốn đọc" books={by('want').map((item) => item.book)} />}
      {data.bought.length > 0 && <Wanted title="Đã mua, chưa xếp vào tủ" books={data.bought} />}
      {years.map(([year, items]) => <section key={year}><h2 className="font-display text-4xl leading-none">Đã đọc {year ? `năm ${year}` : 'trước đây'} <span className="text-stone-600">{items.length} cuốn</span></h2><div className="mt-5"><SpineRows books={items.map((item) => ({ ...item.book, pages: item.pages }))} full={200} /></div></section>)}
    </div>
  );
}

function Goal({ shelf }: { shelf: ReadingShelf }) {
  const client = useQueryClient();
  const show = useToasts((state) => state.show);
  const [editing, setEditing] = useState(false);
  const save = useMutation({ mutationFn: api.setGoal, onSuccess: () => { setEditing(false); show('Đã đặt mục tiêu'); return client.invalidateQueries({ queryKey: ['shelf'] }); } });
  const pace = goalPace(shelf.doneThisYear, shelf.goal, shelf.today);
  const round = 2 * Math.PI * 52;
  return (
    <section className="flex flex-col items-center rounded-lg bg-brand p-6 text-center text-white">
      <svg viewBox="0 0 130 130" className="w-44" role="img" aria-label={shelf.goal ? `${shelf.doneThisYear} trên ${shelf.goal} cuốn` : `${shelf.doneThisYear} cuốn trong năm nay`}>
        <circle cx={65} cy={65} r={52} fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth={13} />
        <circle cx={65} cy={65} r={52} fill="none" stroke="#dca541" strokeWidth={13} strokeDasharray={`${(round * (pace?.percent ?? 0)) / 100} ${round}`} transform="rotate(-90 65 65)" className="transition-[stroke-dasharray] duration-700" />
        <text x={65} y={74} textAnchor="middle" className="font-display" fontSize={44} fill="#fff">{shelf.doneThisYear}</text>
        <text x={65} y={90} textAnchor="middle" fontSize={12} fill="#dce3df">{shelf.goal ? `trên ${shelf.goal} cuốn` : 'cuốn năm nay'}</text>
      </svg>
      <p className="mt-3">{!pace ? 'Đặt một mục tiêu để có đà đọc.' : shelf.doneThisYear >= shelf.goal ? 'Đã đạt mục tiêu năm nay!' : pace.ahead >= 0 ? `Đang đúng nhịp, còn ${shelf.goal - shelf.doneThisYear} cuốn.` : `Chậm hơn nhịp ${-pace.ahead} cuốn.`}</p>
      {editing ? (
        <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); save.mutate(Number(new FormData(event.currentTarget).get('goal'))); }}><input name="goal" type="number" min={0} max={365} defaultValue={shelf.goal || 12} aria-label="Số cuốn trong năm" className="w-20 rounded bg-white px-2 py-1 text-center text-ink" /><button type="submit" className="rounded-full bg-hoe px-4 font-display text-xl text-ink">Lưu</button></form>
      ) : <button type="button" onClick={() => setEditing(true)} className="mt-3 underline underline-offset-4">{shelf.goal ? 'Đổi mục tiêu' : 'Đặt mục tiêu'}</button>}
    </section>
  );
}

const SHADES = ['#e1e7e3', '#b9d3c8', '#82ad9d', '#457a6c', '#1f4f4a'];
const shade = (pages: number) => SHADES[pages === 0 ? 0 : pages < 15 ? 1 : pages < 30 ? 2 : pages < 45 ? 3 : 4];

/** Lịch đọc 26 tuần: mỗi ô một ngày, đậm dần theo số trang. */
function Calendar({ shelf }: { shelf: ReadingShelf }) {
  const pages = new Map(shelf.log.map((row) => [row.day, row.pages]));
  const today = dayjs(shelf.today);
  const start = today.subtract(25, 'week').startOf('week');
  const days = Array.from({ length: today.diff(start, 'day') + 1 }, (_, index) => start.add(index, 'day'));
  const months = days.filter((day) => day.date() <= 7 && day.day() === 0);
  const read = days.filter((day) => pages.get(day.format('YYYY-MM-DD'))).length;
  return (
    <section className="rounded-lg bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-baseline gap-x-10 gap-y-2">
        <p><span className="font-display text-5xl leading-none text-son">{shelf.streak}</span> ngày đọc liền nhau</p>
        <p><span className="font-display text-5xl leading-none text-brand">{shelf.pagesThisYear.toLocaleString('vi')}</span> trang năm nay</p>
      </div>
      <div className="mt-5 overflow-x-auto pb-1">
        <svg viewBox="0 0 440 128" className="min-w-[420px]" role="img" aria-label={`Lịch đọc 26 tuần gần nhất: ${read} ngày có đọc`}>
          {months.map((day) => <text key={day.format()} x={22 + Math.floor(day.diff(start, 'day') / 7) * 16} y={9} fontSize={9.500} fill="#505c56">Th{day.month() + 1}</text>)}
          {[['T2', 1], ['T4', 3], ['T6', 5]].map(([label, index]) => <text key={label} x={0} y={25 + Number(index) * 16} fontSize={9.500} fill="#505c56">{label}</text>)}
          {days.map((day, index) => {
            const count = pages.get(day.format('YYYY-MM-DD')) ?? 0;
            return <rect key={index} x={22 + Math.floor(index / 7) * 16} y={15 + (index % 7) * 16} width={13} height={13} rx={2} fill={shade(count)}><title>{`${day.format('DD/MM')}: ${count ? `${count} trang` : 'không đọc'}`}</title></rect>;
          })}
        </svg>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-600">Ít {SHADES.map((color) => <span key={color} className="size-3 rounded-xs" style={{ background: color }} />)} Nhiều trang</p>
    </section>
  );
}

function Current({ item }: { item: ReadingItem }) {
  const change = useShelfChange();
  const [page, setPage] = useState(item.page);
  const [note, setNote] = useState(item.note);
  const total = item.pages ?? 1;
  const left = total - page;
  return (
    <li className="flex gap-5 rounded-lg bg-white p-5 shadow-sm">
      <Link to={`/sach/${item.book.slug}`} className="w-24 shrink-0"><span className="book3d"><Cover src={item.book.cover} title={item.book.title} className="w-full" /></span></Link>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-3xl leading-none"><Link to={`/sach/${item.book.slug}`} className="hover:underline">{item.book.title}</Link></h3>
        <p className="text-stone-700">{item.book.author}</p>
        <label className="mt-3 block">Tới trang <input type="number" min={0} max={total} value={page} onChange={(event) => setPage(Math.max(0, Math.min(total, Number(event.target.value) || 0)))} className="w-20 rounded border border-stone-300 px-2 py-0.5 text-center" /> trên {total}
          <input type="range" aria-label={`Trang đang đọc của ${item.book.title}`} min={0} max={total} value={page} onChange={(event) => setPage(Number(event.target.value))} className="mt-2 block w-full accent-(--color-brand)" />
        </label>
        <p className="mt-1 text-stone-700">{left ? `Còn ${left} trang, chừng ${readingSessions(left)} buổi tối.` : 'Đã tới trang cuối.'}</p>
        <input aria-label="Ghi chú" placeholder="Ghi chú cho mình" value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} className="mt-2 w-full border-b border-stone-300 bg-transparent py-1 italic focus:border-brand focus:outline-none" />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button className="!py-1.5" disabled={change.isPending || (page === item.page && note === item.note)} onClick={() => change.mutate({ id: item.book.id, ...(page !== item.page && { page }), note })}>Lưu</Button>
          <Button variant="quiet" className="!px-1" onClick={() => change.mutate({ id: item.book.id, page: total })}>Đọc xong rồi</Button>
        </div>
        {change.error && <p role="alert" className="mt-2 text-son">{change.error.message}</p>}
      </div>
    </li>
  );
}

function Wanted({ title, books }: { title: string; books: Book[] }) {
  const change = useShelfChange();
  return (
    <section>
      <h2 className="font-display text-4xl leading-none">{title}</h2>
      <ul className="mt-5 grid grid-cols-3 gap-x-5 gap-y-7 sm:grid-cols-4 lg:grid-cols-6">
        {books.map((book) => (
          <li key={book.id}>
            <Link to={`/sach/${book.slug}`} title={book.title}><span className="book3d"><Cover src={book.cover} title={book.title} className="w-full" /></span></Link>
            <select aria-label={`Xếp ${book.title}`} value={title === 'Muốn đọc' ? 'want' : ''} disabled={change.isPending} onChange={(event) => change.mutate({ id: book.id, status: event.target.value as ReadingStatus | 'none' })} className="mt-3 w-full rounded border border-stone-300 bg-white px-1 py-1">
              {title !== 'Muốn đọc' && <option value="" disabled>Xếp vào…</option>}
              {Object.entries(READING_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              {title === 'Muốn đọc' && <option value="none">Bỏ khỏi tủ</option>}
            </select>
          </li>
        ))}
      </ul>
    </section>
  );
}
