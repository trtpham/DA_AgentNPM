import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import type { BookDetail, Review } from '../../lib/types';
import { Button, Notice, Pagination, Stars } from '../ui';

const SORTS = [['helpful', 'Hữu ích nhất'], ['newest', 'Mới nhất'], ['high', 'Điểm cao'], ['low', 'Điểm thấp']] as const;

export function Reviews({ book }: { book: BookDetail }) {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const [sort, setSort] = useState('helpful');
  const [rating, setRating] = useState<number>();
  const [page, setPage] = useState(1);
  const { data } = useQuery({ queryKey: ['reviews', book.id, sort, rating, page], queryFn: () => api.reviews(book.id, { page, sort, rating }), placeholderData: (before) => before });
  const votes = useQuery({ queryKey: ['votes'], queryFn: api.votes, enabled: Boolean(user) });
  const most = Math.max(1, ...(data?.histogram.map((row) => row.count) ?? []));
  return (
    <section id="danh-gia" className="mt-16 grid gap-x-12 gap-y-8 md:grid-cols-[260px_1fr]">
      <div className="self-start md:sticky md:top-[calc(var(--header)+1.5rem)]">
        <h2 className="font-display text-4xl leading-none">{t('Đánh giá')}</h2>
        {book.rating.average !== null && (
          <>
            <p className="mt-4 flex items-end gap-3"><span className="font-display text-7xl leading-[0.8]">{book.rating.average.toFixed(1)}</span><span className="text-lg"><Stars value={book.rating.average} /><br /><span className="text-base text-stone-600">{book.rating.count} người đã đọc</span></span></p>
            <ul className="mt-5 space-y-1">
              {data?.histogram.map((row) => (
                <li key={row.rating}>
                  <button type="button" aria-pressed={rating === row.rating} disabled={!row.count} onClick={() => { setRating(rating === row.rating ? undefined : row.rating); setPage(1); }} className="flex w-full items-center gap-2 rounded px-1.5 py-0.5 text-base tabular-nums hover:bg-white disabled:text-stone-400 aria-pressed:bg-hoe/35">
                    <span className="w-11 text-left">{row.rating} sao</span>
                    <span className="h-2.5 flex-1 bg-stone-200"><span className="block h-full bg-hoe" style={{ width: `${(row.count / most) * 100}%` }} /></span>
                    <span className="w-6 text-right">{row.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div>
        {Boolean(data?.total) && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3">
            <span>{rating ? <>Chỉ xem {rating} sao. <button type="button" onClick={() => setRating(undefined)} className="text-brand underline">Xem hết</button></> : `${data!.total} đánh giá`}</span>
            <label>Xếp theo <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="ml-1 rounded border border-stone-300 bg-white px-2 py-1">{SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          </div>
        )}
        {data?.items.map((review) => <Item key={review.id} review={review} voted={votes.data?.includes(review.id) ?? false} signedIn={Boolean(user)} />)}
        {data?.total === 0 && <p className="text-stone-700">Chưa có đánh giá nào cho cuốn này. Người đầu tiên viết có thể là bạn.</p>}
        {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
        <div className="mt-8">{user ? <ReviewForm bookId={book.id} /> : <p><Link to="/dang-nhap" state={{ from: `/sach/${book.slug}` }} className="text-brand underline">Đăng nhập</Link> để viết đánh giá.</p>}</div>
      </div>
    </section>
  );
}

function Item({ review, voted, signedIn }: { review: Review; voted: boolean; signedIn: boolean }) {
  const client = useQueryClient();
  const vote = useMutation({ mutationFn: () => api.vote(review.id, !voted), onSuccess: () => Promise.all([client.invalidateQueries({ queryKey: ['reviews'] }), client.invalidateQueries({ queryKey: ['votes'] })]) });
  return (
    <article className="border-b border-stone-200 py-5">
      <p className="flex flex-wrap items-baseline gap-x-3"><Stars value={review.rating} /> <strong>{review.name}</strong> <span className="text-stone-600">{dayjs(review.createdAt).format('DD/MM/YYYY')}</span></p>
      <p className="mt-1.5 max-w-prose text-lg leading-relaxed">{review.comment}</p>
      {review.reply && <div className="mt-3 max-w-prose rounded bg-white px-4 py-3"><p className="font-display text-xl leading-none text-brand">BookHub trả lời</p><p className="mt-1.5">{review.reply}</p></div>}
      <p className="mt-2 text-stone-700">
        {signedIn && <button type="button" aria-pressed={voted} disabled={vote.isPending} onClick={() => vote.mutate()} className="mr-3 rounded-full border border-stone-300 px-3 py-0.5 hover:border-brand aria-pressed:border-la aria-pressed:bg-la aria-pressed:text-white">Hữu ích</button>}
        {review.helpful > 0 && `${review.helpful} người thấy hữu ích`}
      </p>
      {vote.error && <p role="alert" className="mt-1 text-son">{vote.error.message}</p>}
    </article>
  );
}

function ReviewForm({ bookId }: { bookId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const save = useMutation({ mutationFn: () => api.saveReview(bookId, { rating, comment }), onSuccess: () => setComment('') });
  return (
    <form onSubmit={(event) => { event.preventDefault(); save.mutate(); }} className="space-y-3 rounded-lg bg-white p-5 shadow-sm">
      <fieldset className="flex items-center gap-1">
        <legend className="float-left mr-3 font-display text-2xl leading-none">Bạn chấm mấy sao?</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className={`cursor-pointer text-3xl leading-none transition-transform hover:scale-125 ${value <= rating ? 'text-hoe' : 'text-stone-300'}`}>
            <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
            <span aria-hidden>★</span>
            <span className="sr-only">{value} sao</span>
          </label>
        ))}
      </fieldset>
      <textarea aria-label="Nhận xét" placeholder="Đoạn nào làm bạn nhớ nhất?" value={comment} onChange={(event) => setComment(event.target.value)} rows={3} minLength={10} maxLength={1000} required className="w-full rounded border border-stone-300 bg-white px-3 py-2" />
      {save.error && <Notice tone="error">{save.error.message}</Notice>}
      {save.isSuccess && <Notice tone="success">Cảm ơn bạn. Đánh giá sẽ hiện sau khi được duyệt.</Notice>}
      <Button type="submit" variant="secondary" disabled={save.isPending}>Gửi đánh giá</Button>
    </form>
  );
}
