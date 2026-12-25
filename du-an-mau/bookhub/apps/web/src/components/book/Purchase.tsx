import { PROVINCES, READING_STATUS, deliveryWindow, formatVnd, shippingFee } from '@bookhub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import { useToasts } from '../../lib/toast';
import type { BookDetail, ReadingStatus } from '../../lib/types';
import { useAddToCart } from '../../lib/useAddToCart';
import { Icon } from '../Icon';
import { Price } from '../Price';
import { SampleReader } from '../SampleReader';
import { WishButton } from '../WishButton';
import { Button } from '../ui';

export function Purchase({ book }: { book: BookDetail }) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const show = useToasts((state) => state.show);
  const set = (value: number) => setQuantity(Math.max(1, Math.min(book.stock, value || 1)));
  const from = () => document.querySelector('.book-front');
  const share = () => navigator.clipboard.writeText(window.location.href).then(() => show('Đã chép liên kết'), () => show('Trình duyệt không cho chép liên kết'));
  return (
    <div className="mt-6 rounded-lg bg-white p-5 shadow-sm md:p-6">
      <Price book={book} large />
      <p className={`mt-2 ${book.stock > 0 && book.stock <= 5 ? 'font-semibold text-son' : 'text-stone-700'}`}>{book.stock === 0 ? 'Tạm hết hàng' : book.stock <= 5 ? `Chỉ còn ${book.stock} cuốn` : `Còn ${book.stock} cuốn trong kho`}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {book.stock > 0 ? (
          <>
            <div role="group" aria-label="Số lượng" className="flex items-center rounded-full border-2 border-stone-300 font-display text-2xl leading-none">
              <button type="button" aria-label="Bớt một cuốn" disabled={quantity <= 1} onClick={() => set(quantity - 1)} className="px-3.5 py-1.5 disabled:text-stone-400">−</button>
              <input aria-label="Số lượng" inputMode="numeric" value={quantity} onChange={(event) => set(Number(event.target.value.replace(/\D/g, '')))} className="w-9 bg-transparent text-center" />
              <button type="button" aria-label="Thêm một cuốn" disabled={quantity >= book.stock} onClick={() => set(quantity + 1)} className="px-3.5 py-1.5 disabled:text-stone-400">+</button>
            </div>
            <Button className="!text-2xl" onClick={() => addToCart(book, quantity, from())}>{t('Thêm vào giỏ')}</Button>
            <Button variant="secondary" className="!text-2xl" onClick={() => { addToCart(book, quantity); navigate('/thanh-toan'); }}>Mua ngay</Button>
          </>
        ) : (
          <RestockAlert bookId={book.id} />
        )}
      </div>
      {quantity >= 5 && <p className="mt-3 text-la">Mua từ 5 cuốn cùng tên, giảm thêm 5% cho dòng này.</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-4">
        <ShelfPicker book={book} />
        <SampleReader book={book} />
        <WishButton book={book} className="p-2" size="size-7" />
        <button type="button" aria-label="Chép liên kết để chia sẻ" title="Chép liên kết" onClick={share} className="p-2 text-stone-600 hover:text-brand"><Icon name="share" className="size-6" /></button>
      </div>
      <Shipping book={book} quantity={quantity} />
    </div>
  );
}

/** Xếp sách vào tủ cá nhân ngay tại trang sách. */
function ShelfPicker({ book }: { book: BookDetail }) {
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const show = useToasts((state) => state.show);
  const navigate = useNavigate();
  const { data } = useQuery({ queryKey: ['shelf'], queryFn: api.shelf, enabled: Boolean(user) });
  const current = data?.items.find((item) => item.book.id === book.id);
  const save = useMutation({
    mutationFn: (status: ReadingStatus | '') => (status ? api.putOnShelf(book.id, { status }) : api.takeOffShelf(book.id)),
    onSuccess: (_, status) => {
      show(status ? `Đã xếp vào "${READING_STATUS[status]}"` : 'Đã bỏ khỏi tủ sách', { to: '/tai-khoan/tu-sach', label: 'Mở tủ sách' });
      return client.invalidateQueries({ queryKey: ['shelf'] });
    },
  });
  return (
    <label className="flex items-center gap-2 rounded-full border-2 border-stone-300 bg-white py-1.5 pr-3 pl-4 font-display text-xl leading-none hover:border-brand">
      <Icon name="book" />
      <span className="sr-only">Tủ sách của tôi</span>
      <select value={current?.status ?? ''} disabled={save.isPending} onChange={(event) => (user ? save.mutate(event.target.value as ReadingStatus | '') : navigate('/dang-nhap', { state: { from: `/sach/${book.slug}` } }))} className="bg-transparent py-0.5 focus:outline-none">
        <option value="">{current ? 'Bỏ khỏi tủ' : 'Xếp vào tủ sách'}</option>
        {Object.entries(READING_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}

/** Phí và ngày giao tính ngay tại đây, cùng công thức với lúc đặt hàng. */
function Shipping({ book, quantity }: { book: BookDetail; quantity: number }) {
  const [province, setProvince] = useState(() => localStorage.getItem('bookhub-province') ?? 'HCM');
  const fee = shippingFee({ province, grams: book.grams * quantity, amount: book.price * quantity });
  const { earliest, latest } = deliveryWindow(new Date(), province);
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-stone-200 pt-4">
      <Icon name="truck" className="size-6 self-center text-brand" />
      <label>Giao tới{' '}
        <select value={province} onChange={(event) => { setProvince(event.target.value); localStorage.setItem('bookhub-province', event.target.value); }} className="border-b-2 border-hoe bg-transparent font-semibold focus:outline-none">
          {PROVINCES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
      </label>
      <span>từ <strong>{dayjs(earliest).format('DD/MM')}</strong> đến <strong>{dayjs(latest).format('DD/MM')}</strong>, phí {fee ? formatVnd(fee) : 'được miễn'}.</span>
    </div>
  );
}

function RestockAlert({ bookId }: { bookId: string }) {
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const alerts = useQuery({ queryKey: ['alerts'], queryFn: api.alerts, enabled: Boolean(user) });
  const waiting = alerts.data?.includes(bookId) ?? false;
  const toggle = useMutation({ mutationFn: () => api.alert(bookId, !waiting), onSuccess: () => client.invalidateQueries({ queryKey: ['alerts'] }) });
  if (!user) return <p><Link to="/dang-nhap" className="text-brand underline">Đăng nhập</Link> để được báo khi có hàng.</p>;
  return (
    <>
      <Button variant={waiting ? 'secondary' : 'primary'} disabled={toggle.isPending} onClick={() => toggle.mutate()}>{waiting ? 'Thôi không chờ nữa' : 'Báo tôi khi có hàng'}</Button>
      {waiting && <span className="text-la">Chúng tôi sẽ gửi email khi sách về.</span>}
    </>
  );
}
