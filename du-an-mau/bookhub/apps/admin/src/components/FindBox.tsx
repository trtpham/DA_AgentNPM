import { SearchOutlined } from '@ant-design/icons';
import { stripAccents } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { AutoComplete, Input, type InputRef } from 'antd';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { get } from '../lib/api';
import { formatVnd } from '../lib/format';
import type { Found } from '../lib/types';
import { statusLabel } from './StatusTag';

const plain = (text: string) => stripAccents(text).toLowerCase();

/** Tìm nhanh đơn, sách, khách và mục quản trị. Ctrl K để mở. */
export function FindBox({ pages }: { pages: { path: string; label: string }[] }) {
  const navigate = useNavigate();
  const input = useRef<InputRef>(null);
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim());
  const { data } = useQuery({ queryKey: ['find', q], queryFn: () => get<Found>('/admin/dashboard/find', { q }), enabled: q.length >= 2, staleTime: 10_000 });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current?.focus({ cursor: 'all' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const row = (main: string, note = '') => <span className="find-row"><span>{main}</span><span>{note}</span></span>;
  const groups = q.length < 2 ? [] : [
    { label: 'Mục', options: pages.filter((page) => plain(page.label).includes(plain(q))).slice(0, 4).map((page) => ({ value: page.path, label: row(page.label) })) },
    { label: 'Đơn hàng', options: (data?.orders ?? []).map((order) => ({ value: `/don-hang?tim=${order.code}`, label: row(`${order.code}, ${order.user.name}`, `${statusLabel(order.status)}, ${formatVnd(order.total)}`) })) },
    { label: 'Sách', options: (data?.books ?? []).map((book) => ({ value: `/sach?tim=${encodeURIComponent(book.title)}#${book.id}`, label: row(book.title, `còn ${book.stock}`) })) },
    { label: 'Khách hàng', options: (data?.people ?? []).map((person) => ({ value: `/nguoi-dung?tim=${encodeURIComponent(person.email)}`, label: row(person.name, person.email) })) },
  ].filter((group) => group.options.length);
  return (
    <AutoComplete value={text} options={groups} onSearch={setText} onSelect={(path: string) => { setText(''); input.current?.blur(); navigate(path); }} popupMatchSelectWidth={520} style={{ width: '100%', maxWidth: 460 }} notFoundContent={q.length >= 2 && data ? 'Không thấy gì khớp' : null}>
      <Input ref={input} prefix={<SearchOutlined />} suffix={<kbd>Ctrl K</kbd>} placeholder="Tìm đơn, sách, khách, mục" aria-label="Tìm nhanh" />
    </AutoComplete>
  );
}
