import { categoryTone, formatVnd } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { CollectionTile } from '../components/CollectionTile';
import { Cover } from '../components/Cover';
import { PageHead } from '../components/PageHead';
import { Price } from '../components/Price';
import { SpineRows } from '../components/Spine';
import { WishButton } from '../components/WishButton';
import { Button, Notice } from '../components/ui';
import { api } from '../lib/api';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';

export function CollectionsPage() {
  useTitle('Tủ sách theo chủ đề');
  const { data, error } = useQuery({ queryKey: ['collections'], queryFn: api.collections, staleTime: 5 * 60_000 });
  return (
    <>
      <PageHead shot="chong-sach" art="van-hoc-viet-nam" title="Tủ sách theo chủ đề" lead="Mỗi tủ do một người trong nhà sách chọn, có ghi vì sao từng cuốn nằm ở đó." />
      {error && <Notice tone="error">{error.message}</Notice>}
      <div className="grid gap-5 md:grid-cols-2">{data?.map((collection) => <CollectionTile key={collection.id} collection={collection} large />)}</div>
    </>
  );
}

export function CollectionPage() {
  const { slug = '' } = useParams();
  const { data, error, refetch } = useQuery({ queryKey: ['collection', slug], queryFn: () => api.collection(slug) });
  const addToCart = useAddToCart();
  useTitle(data?.title);
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <div aria-busy className="full h-[230px] bg-stone-200" />;
  const ready = data.books.filter((book) => book.stock > 0);
  const total = ready.reduce((sum, book) => sum + book.price, 0);
  return (
    <>
      <PageHead title={data.title} art={data.art} lead={data.intro} crumbs={[['/tu-sach', 'Tủ sách theo chủ đề']]}>
        <Button className="!bg-ink !text-white" disabled={!ready.length} onClick={() => ready.forEach((book) => addToCart(book))}>Lấy cả tủ, {formatVnd(total)}</Button>
      </PageHead>
      <SpineRows books={data.books} full={190} />
      <ol className="mt-8">
        {data.books.map((book) => (
          <li key={book.id} className="grid grid-cols-[96px_1fr] gap-x-6 gap-y-3 border-b border-stone-200 py-7 sm:grid-cols-[130px_1fr_auto] sm:gap-x-9">
            <Link to={`/sach/${book.slug}`} state={{ book }} className="group"><span className="book3d"><Cover src={book.cover} title={book.title} className="w-full" /></span></Link>
            <div>
              <h2 className="font-display text-4xl leading-none"><Link to={`/sach/${book.slug}`} state={{ book }} className="hover:underline">{book.title}</Link></h2>
              <p className="mt-1 text-stone-700">{book.author}{book.pages && `, ${book.pages} trang`}</p>
              {book.note && <p className="mt-3 max-w-prose text-xl italic">{book.note}</p>}
              <p className="mt-2 max-w-prose">{book.description}</p>
            </div>
            <div className="col-start-2 flex flex-wrap items-center gap-3 sm:col-start-3 sm:flex-col sm:items-end">
              <Price book={book} />
              <Button variant="secondary" disabled={!book.stock} onClick={(event) => addToCart(book, 1, event.currentTarget.closest('li'))}>{book.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</Button>
              <WishButton book={book} className="p-1" />
            </div>
          </li>
        ))}
      </ol>
      {data.others.length > 0 && (
        <section className="mt-16" style={{ color: categoryTone('tin-hoc').ink }}>
          <h2 className="font-display text-4xl">Tủ khác</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">{data.others.map((collection) => <CollectionTile key={collection.id} collection={collection} />)}</div>
        </section>
      )}
    </>
  );
}
