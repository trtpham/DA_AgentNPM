import { formatVnd, stripAccents } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { type KeyboardEvent, type ReactNode, useDeferredValue, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useSearches } from '../lib/searches';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { Motif } from './Motif';

interface Hint {
  key: string;
  to: string;
  label: string;
  view: ReactNode;
}

const plain = (text: string) => stripAccents(text).toLowerCase();
const row = (picture: ReactNode, title: string, note: string, end?: string) => (
  <>
    {picture}
    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{title}</span><span className="block truncate text-sm text-stone-600">{note}</span></span>
    {end && <span className="text-sm tabular-nums">{end}</span>}
  </>
);

/** Ô tìm kiếm gợi ý sách, tác giả, thể loại và tủ sách; dùng được hoàn toàn bằng bàn phím. Ctrl K để mở từ bất cứ đâu. */
export function SearchBox() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const { terms, keep, forget } = useSearches();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = useDeferredValue(text.trim());
  const typed = query.length >= 2;
  const books = useQuery({ queryKey: ['suggest', query], queryFn: () => api.suggest(query), enabled: open && typed, staleTime: 60_000 });
  const authors = useQuery({ queryKey: ['authors'], queryFn: api.authors, enabled: open, staleTime: 5 * 60_000 });
  const categories = useQuery({ queryKey: ['categories'], queryFn: api.categories, enabled: open, staleTime: Infinity });
  const collections = useQuery({ queryKey: ['collections'], queryFn: api.collections, enabled: open, staleTime: 5 * 60_000 });
  const popular = useQuery({ queryKey: ['books', 'popular'], queryFn: () => api.books({ sort: 'popular' }, 5), enabled: open && !typed, staleTime: 5 * 60_000 });

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const hits = (name: string) => plain(query).split(/\s+/).every((word) => plain(name).includes(word));
  const bookHints = ((typed ? books.data : popular.data?.items) ?? []).map((book): Hint => ({ key: book.id, to: `/sach/${book.slug}`, label: book.title, view: row(<Cover src={book.cover} title="" className="w-9" />, book.title, book.author, formatVnd(book.price)) }));
  const groups: { title: string; hints: Hint[] }[] = typed
    ? [
        { title: 'Sách', hints: bookHints },
        { title: 'Tác giả', hints: (authors.data ?? []).filter((author) => hits(author.name)).slice(0, 3).map((author) => ({ key: author.name, to: `/tac-gia/${encodeURIComponent(author.name)}`, label: author.name, view: row(<Icon name="user" className="mx-1.5 size-6 text-stone-500" />, author.name, `${author.books} cuốn`) })) },
        { title: 'Thể loại', hints: (categories.data ?? []).filter((item) => hits(item.name)).slice(0, 2).map((item) => ({ key: item.id, to: `/sach?the-loai=${item.slug}`, label: item.name, view: row(<Motif category={item.slug} className="size-9 rounded-full" />, item.name, `${item.count} cuốn`) })) },
        { title: 'Tủ sách', hints: (collections.data ?? []).filter((item) => hits(item.title)).slice(0, 2).map((item) => ({ key: item.id, to: `/tu-sach/${item.slug}`, label: item.title, view: row(<Motif category={item.art} seed={item.title} className="size-9 rounded-full" />, item.title, `${item.count} cuốn`) })) },
      ]
    : [
        { title: 'Tìm gần đây', hints: terms.map((term) => ({ key: `t-${term}`, to: `/sach?q=${encodeURIComponent(term)}`, label: term, view: <><Icon name="search" className="mx-1.5 size-5 text-stone-500" /><span className="flex-1 truncate">{term}</span></> })) },
        { title: 'Đang được mua nhiều', hints: bookHints },
      ];
  const shown = groups.filter((group) => group.hints.length);
  const flat = shown.flatMap((group) => group.hints);
  const visible = open && flat.length > 0;
  const missing = open && typed && !books.isFetching && flat.length === 0;

  const go = (path: string) => {
    if (typed) keep(text.trim());
    setOpen(false);
    setActive(-1);
    input.current?.blur();
    navigate(path);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && visible) {
      event.preventDefault();
      setActive((index) => (index + step + flat.length + (index < 0 && step < 0 ? 1 : 0)) % flat.length);
    } else if (event.key === 'Escape') setOpen(false);
    else if (event.key === 'Enter') go((visible && flat[active]?.to) || `/sach?q=${encodeURIComponent(text.trim())}`);
  };

  return (
    <div className="relative w-full max-w-xl" onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-stone-500" />
      <input
        ref={input}
        type="search"
        role="combobox"
        aria-label={t('Tìm tên sách, tác giả hoặc ISBN')}
        aria-expanded={visible}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        placeholder={t('Tìm tên sách, tác giả hoặc ISBN')}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="w-full rounded-full border-2 border-stone-300 bg-white py-2 pr-20 pl-10 focus:border-brand focus:outline-none"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-stone-300 px-1.5 font-sans text-sm text-stone-600 lg:block">Ctrl K</kbd>
      {(visible || missing) && (
        <div id={listId} role="listbox" aria-label="Gợi ý" className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-[70vh] overflow-y-auto rounded-lg border border-stone-200 bg-white py-2 shadow-xl">
          {missing && <p className="px-4 py-3">Không thấy "{query}". Thử gõ ngắn hơn, hoặc gõ không dấu.</p>}
          {shown.map((group) => (
            <div key={group.title} role="group" aria-label={group.title}>
              <p className="flex justify-between px-4 pt-2 pb-1 text-sm text-stone-600">{t(group.title)}{group.title === 'Tìm gần đây' && <button type="button" tabIndex={-1} onMouseDown={(event) => event.preventDefault()} onClick={forget} className="underline">Xóa</button>}</p>
              {group.hints.map((hint) => {
                const index = flat.indexOf(hint);
                return (
                  <button key={hint.key} id={`${listId}-${index}`} role="option" aria-selected={index === active} type="button" tabIndex={-1} onMouseDown={(event) => event.preventDefault()} onClick={() => go(hint.to)} className={`flex w-full items-center gap-3 px-4 py-1.5 text-left ${index === active ? 'bg-hoe/25' : 'hover:bg-stone-100'}`}>
                    {hint.view}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
