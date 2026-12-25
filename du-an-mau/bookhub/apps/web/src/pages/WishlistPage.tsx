import { formatVnd } from '@bookhub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { BookCard } from '../components/BookCard';
import { PageHead } from '../components/PageHead';
import { Button, Empty } from '../components/ui';
import { api } from '../lib/api';
import { useToasts } from '../lib/toast';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';

export function WishlistPage() {
  const { data } = useQuery({ queryKey: ['wishlist'], queryFn: api.wishlist });
  const addToCart = useAddToCart();
  const ready = data?.filter((book) => book.stock > 0) ?? [];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-5xl leading-none">Sách yêu thích</h1>
        {ready.length > 1 && <Button variant="secondary" onClick={() => ready.forEach((book) => addToCart(book))}>Thêm cả {ready.length} cuốn vào giỏ</Button>}
      </div>
      <p className="mt-2 text-stone-700">Sách giảm giá thấp hơn lúc bạn lưu, chúng tôi gửi thông báo và email.</p>
      {data?.length === 0 && <div className="mt-6"><Empty title="Chưa có cuốn nào"><Link to="/sach" className="text-brand underline">Chọn sách</Link></Empty></div>}
      {Boolean(data?.length) && <Share />}
      <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {data?.map((book) => (
          <div key={book.id} className="flex flex-col">
            <BookCard book={book} />
            {book.savedPrice > book.price && <p className="mt-2 text-son">Rẻ hơn lúc lưu {formatVnd(book.savedPrice - book.price)}</p>}
          </div>
        ))}
      </div>
    </>
  );
}

function Share() {
  const client = useQueryClient();
  const show = useToasts((state) => state.show);
  const { data } = useQuery({ queryKey: ['share'], queryFn: api.shareCode });
  const toggle = useMutation({ mutationFn: (on: boolean) => api.share(on), onSuccess: (next) => client.setQueryData(['share'], next) });
  const link = data?.code ? `${window.location.origin}/yeu-thich/${data.code}` : '';
  const copy = () => navigator.clipboard.writeText(link).then(() => show('Đã chép liên kết'), () => show('Trình duyệt không cho chép liên kết'));
  return (
    <div className="mt-6 rounded-lg bg-white p-5 shadow-sm">
      <label className="flex items-start gap-3"><input type="checkbox" checked={Boolean(link)} disabled={toggle.isPending} onChange={(event) => toggle.mutate(event.target.checked)} className="mt-1.5" /><span><strong>Chia sẻ danh sách này</strong><br />Ai có liên kết cũng xem được tên bạn và các cuốn bên dưới. Tắt đi thì liên kết cũ hết dùng.</span></label>
      {link && <div className="mt-3 flex flex-wrap gap-2"><input readOnly aria-label="Liên kết chia sẻ" value={link} onFocus={(event) => event.target.select()} className="min-w-0 flex-1 basis-64 rounded border border-stone-300 bg-stone-50 px-3 py-1.5" /><Button variant="secondary" className="!py-1.5" onClick={copy}>Chép</Button></div>}
    </div>
  );
}

/** Danh sách người khác chia sẻ, xem không cần đăng nhập. */
export function SharedWishesPage() {
  const { code = '' } = useParams();
  const { data, error, refetch } = useQuery({ queryKey: ['shared', code], queryFn: () => api.sharedWishes(code), retry: false });
  useTitle(data && `Sách ${data.name} thích`);
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  return (
    <>
      <PageHead title={data ? `${data.name} đang thích những cuốn này` : ''} art="kinh-te" lead="Muốn tặng quà? Chọn một cuốn, đánh dấu gói quà lúc thanh toán." />
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">{data?.books.map((book) => <BookCard key={book.id} book={book} />)}</div>
    </>
  );
}
