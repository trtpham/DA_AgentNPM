import { formatVnd } from '@bookhub/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cover } from '../components/Cover';
import { Empty, Notice, Pagination, StatusBadge } from '../components/ui';
import { api } from '../lib/api';

const GROUPS = [['', 'Tất cả'], ['open', 'Đang giao'], ['delivered', 'Đã nhận'], ['cancelled', 'Đã hủy']] as const;

export function OrdersPage() {
  const [group, setGroup] = useState('');
  const [page, setPage] = useState(1);
  const { data, error } = useQuery({ queryKey: ['orders', page, group], queryFn: () => api.orders(page, group || undefined), placeholderData: keepPreviousData });
  return (
    <>
      <h1 className="font-display text-5xl leading-none">Đơn hàng của bạn</h1>
      <div role="group" aria-label="Lọc đơn" className="mt-5 flex flex-wrap gap-2">{GROUPS.map(([value, label]) => <button key={value} type="button" aria-pressed={group === value} onClick={() => { setGroup(value); setPage(1); }} className="rounded-full border-2 border-ink px-4 py-1 font-display text-xl leading-none hover:bg-white aria-pressed:bg-ink aria-pressed:text-white">{label}</button>)}</div>
      {error && <Notice tone="error">{error.message}</Notice>}
      {data?.total === 0 && <div className="mt-6"><Empty title={group ? 'Không có đơn nào ở mục này' : 'Bạn chưa có đơn hàng nào'}><Link to="/sach" className="text-brand underline">Chọn sách</Link></Empty></div>}
      <ul className="mt-6 space-y-4">
        {data?.items.map((order) => (
          <li key={order.id}>
            <Link to={`/don-hang/${order.code}`} className="group flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg bg-white p-5 shadow-sm hover:shadow-md">
              <span className="flex pl-6">{order.lines.slice(0, 4).map((line) => <span key={line.id} className="-ml-6 w-14 shadow-md transition-[margin] group-hover:-ml-3"><Cover src={line.book.coverVersion ? `/covers/${line.bookId}/160.jpg?v=${line.book.coverVersion}` : null} title={line.title} className="w-full !p-1 !text-xs" /></span>)}</span>
              <span className="min-w-0 flex-1 basis-52"><span className="font-display text-2xl leading-none">{order.code}</span> <span className="text-stone-600">{dayjs(order.createdAt).format('DD/MM/YYYY')}</span><span className="block truncate">{order.lines.map((line) => line.title).join(', ')}</span></span>
              <StatusBadge status={order.status} />
              <span className="font-display text-2xl leading-none tabular-nums">{formatVnd(order.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}
