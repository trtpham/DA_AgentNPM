import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { PageHead } from '../components/PageHead';
import { Shot } from '../components/Shot';
import { Shelf } from '../components/Shelf';
import { Empty, Notice, Pagination } from '../components/ui';
import { useTitle } from '../lib/useTitle';
import { photoFor } from '../lib/photos';
import { api } from '../lib/api';

export function NewsPage() {
  const [page, setPage] = useState(1);
  useTitle('Tin tức');
  const { data, error } = useQuery({ queryKey: ['posts', page], queryFn: () => api.posts(page) });
  return (
    <>
      <PageHead plain title="Tin từ nhà sách" lead="Lịch nghỉ, gợi ý đọc và cách giữ sách. Ban biên tập tự viết." />
      {error && <Notice tone="error">{error.message}</Notice>}
      {data?.total === 0 && <div className="mt-6"><Empty title="Chưa có bài viết nào" /></div>}
      <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {data?.items.map((post, index) => (
          <Link key={post.id} to={`/tin-tuc/${post.slug}`} className={`group ${index === 0 && page === 1 ? 'grid gap-x-8 gap-y-4 md:col-span-2 md:grid-cols-2 md:items-center' : ''}`}>
            <span className="block overflow-hidden"><Shot picture={photoFor(post.slug)} className="aspect-[16/10] w-full rounded-lg transition-transform duration-700 group-hover:scale-105" /></span>
            <span className="block">
              <span className="mt-4 block text-stone-600">{dayjs(post.publishedAt).format('DD/MM/YYYY')}, {post.author}</span>
              <span className={`mt-1 block font-display leading-none group-hover:underline ${index === 0 && page === 1 ? 'text-6xl' : 'text-4xl'}`}>{post.title}</span>
              <span className="mt-3 block max-w-prose text-lg leading-relaxed">{post.excerpt}</span>
            </span>
          </Link>
        ))}
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}

export function PostPage() {
  const { slug = '' } = useParams();
  const { data: post, error, refetch } = useQuery({ queryKey: ['post', slug], queryFn: () => api.post(slug) });
  useTitle(post?.title);
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!post) return <div aria-busy className="full h-[230px] bg-stone-200" />;
  const minutes = Math.max(1, Math.round(post.body.split(/\s+/).length / 220));
  return (
    <>
      <PageHead wide shot={photoFor(post.slug)?.key} title={post.title} crumbs={[['/tin-tuc', 'Tin từ nhà sách']]} lead={`${dayjs(post.publishedAt).format('DD/MM/YYYY')}, ${post.author}. Đọc trong ${minutes} phút.`} />
      <article className="mx-auto w-full max-w-2xl space-y-5 text-xl leading-relaxed">{post.body.split(/\n{2,}/).map((paragraph, index) => <p key={index} className={index === 0 ? 'text-2xl leading-relaxed' : ''}>{paragraph}</p>)}</article>
      <Shelf title="Sách nhắc tới trong bài" books={post.books} />
      {post.others.length > 0 && <section className="mt-16"><h2 className="font-display text-4xl">Bài khác</h2><div className="mt-6 grid gap-8 md:grid-cols-3">{post.others.map((other) => <Link key={other.id} to={`/tin-tuc/${other.slug}`} className="group"><Shot picture={photoFor(other.slug)} className="aspect-[16/10] w-full rounded-lg" /><span className="mt-3 block font-display text-3xl leading-none group-hover:underline">{other.title}</span></Link>)}</div></section>}
    </>
  );
}
