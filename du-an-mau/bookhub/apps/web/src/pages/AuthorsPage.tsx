import { stripAccents } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { Cover } from '../components/Cover';
import { FollowButton } from '../components/FollowButton';
import { Motif } from '../components/Motif';
import { PageHead } from '../components/PageHead';
import { SpineRows } from '../components/Spine';
import { Button, Empty, Notice } from '../components/ui';
import { api } from '../lib/api';
import { groupBy } from '../lib/group';
import type { AuthorRow } from '../lib/types';
import { useTitle } from '../lib/useTitle';

const plain = (text: string) => stripAccents(text).toLowerCase();

export function AuthorsPage() {
  useTitle('Tác giả');
  const [query, setQuery] = useState('');
  const { data = [], error } = useQuery({ queryKey: ['authors'], queryFn: api.authors, staleTime: 5 * 60_000 });
  const groups = useMemo(() => {
    const shown = data.filter((author) => plain(`${author.name} ${author.country}`).includes(plain(query.trim())));
    return [...groupBy(shown, (author) => plain(author.name)[0]!.toUpperCase())].sort(([a], [b]) => a.localeCompare(b));
  }, [data, query]);
  const top = [...data].sort((a, b) => b.sold - a.sold).slice(0, 4);
  return (
    <>
      <PageHead title={`${data.length || ''} tác giả`} art="lich-su" lead="Từ Nguyễn Du tới các lập trình viên. Theo dõi một người để được báo khi có sách mới.">
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tên hoặc quốc gia" aria-label="Lọc tác giả theo tên hoặc quốc gia" className="w-72 max-w-full rounded-full bg-white px-5 py-2 text-ink" />
      </PageHead>
      {error && <Notice tone="error">{error.message}</Notice>}
      {!query && <div className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{top.map((author) => <TopAuthor key={author.name} author={author} />)}</div>}
      <nav aria-label="Chữ cái đầu" className="mb-8 flex flex-wrap gap-1 font-display text-2xl leading-none">{groups.map(([letter]) => <a key={letter} href={`#chu-${letter}`} className="grid size-10 place-items-center rounded-full hover:bg-hoe">{letter}</a>)}</nav>
      {data.length > 0 && groups.length === 0 && <Empty title="Không có tác giả nào khớp" />}
      {groups.map(([letter, authors]) => (
        <section key={letter} id={`chu-${letter}`} className="grid gap-x-8 border-t border-stone-300 py-6 sm:grid-cols-[80px_1fr]">
          <h2 className="font-display text-6xl leading-none text-son">{letter}</h2>
          <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {authors.map((author) => (
              <li key={author.name}>
                <Link to={`/tac-gia/${encodeURIComponent(author.name)}`} className="group flex items-center gap-4">
                  <Cover src={author.cover} title={author.title} className="w-11 !text-[0]" />
                  <span className="min-w-0"><span className="block font-display text-2xl leading-tight group-hover:underline">{author.name}</span><span className="text-stone-600">{[author.country, author.life, `${author.books} cuốn`].filter(Boolean).join(', ')}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function TopAuthor({ author }: { author: AuthorRow }) {
  return (
    <Link to={`/tac-gia/${encodeURIComponent(author.name)}`} className="group relative overflow-hidden rounded-lg bg-white p-5 shadow-sm">
      <Motif category={author.category} seed={author.name} className="size-24 rounded-full transition-transform duration-500 group-hover:rotate-12" />
      <p className="mt-4 font-display text-3xl leading-none group-hover:underline">{author.name}</p>
      <p className="mt-1.5 text-stone-700">{author.sold} cuốn đã bán</p>
    </Link>
  );
}

export function AuthorPage() {
  const { name = '' } = useParams();
  useTitle(name);
  const [page, setPage] = useState(1);
  const author = useQuery({ queryKey: ['author', name], queryFn: () => api.author(name) });
  const { data } = useQuery({ queryKey: ['books', { author: name, page }], queryFn: () => api.books({ author: name, page }) });
  const best = data?.items[0];
  if (author.error) return <div className="pt-10"><Empty title={author.error.message}><Link to="/tac-gia" className="text-brand underline">Xem các tác giả</Link></Empty></div>;
  return (
    <>
      <PageHead title={name} art={best?.category.slug} crumbs={[['/tac-gia', 'Tác giả']]} lead={[author.data?.country, author.data?.life].filter(Boolean).join(', ')}><FollowButton name={name} /></PageHead>
      <div className="grid gap-x-14 gap-y-8 md:grid-cols-[1fr_300px]">
        <p className="max-w-prose text-xl leading-relaxed">{author.data?.bio}</p>
        {author.data && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 self-start">
            {([['cuốn ở BookHub', author.data.books], ['cuốn đã bán', author.data.sold], ['trang tổng cộng', author.data.pages.toLocaleString('vi')], ['người theo dõi', author.data.followers]] as const).map(([label, value]) => <div key={label} className="flex flex-col-reverse"><dt className="text-stone-700">{label}</dt><dd className="font-display text-5xl leading-none text-brand">{value}</dd></div>)}
          </dl>
        )}
      </div>
      {data && data.items.length > 2 && <div className="mt-10"><SpineRows books={data.items} full={200} /></div>}
      <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">{data?.items.map((book) => <BookCard key={book.id} book={book} />)}</div>
      {data && data.pages > 1 && <Button variant="secondary" className="mt-8" onClick={() => setPage(page < data.pages ? page + 1 : 1)}>Xem tiếp</Button>}
    </>
  );
}
