import { useQuery } from '@tanstack/react-query';
import { Select } from 'antd';
import { useState } from 'react';
import { get } from '../lib/api';
import type { BookRow, Paged } from '../lib/types';

/** Ô tìm sách theo tên hoặc ISBN; chọn xong thì tự xóa để tìm cuốn tiếp theo. */
export function BookPicker({ onPick, placeholder = 'Tìm tên sách hoặc quét ISBN', autoFocus }: { onPick(book: BookRow): void; placeholder?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const { data, isFetching } = useQuery({ queryKey: ['books', 'picker', q], queryFn: () => get<Paged<BookRow>>('/admin/books', { q, size: 8, active: 'true' }), enabled: q.length >= 2 });
  return (
    <Select
      showSearch
      autoFocus={autoFocus}
      filterOption={false}
      value={null}
      searchValue={q}
      loading={isFetching}
      placeholder={placeholder}
      onSearch={setQ}
      onChange={(id: string) => {
        const book = data?.items.find((item) => item.id === id);
        if (book) onPick(book);
        setQ('');
      }}
      options={data?.items.map((book) => ({ value: book.id, label: `${book.title} · ${book.author} (còn ${book.stock})` }))}
      notFoundContent={q.length < 2 ? 'Gõ ít nhất 2 chữ' : 'Không thấy sách'}
      style={{ width: '100%' }}
    />
  );
}
