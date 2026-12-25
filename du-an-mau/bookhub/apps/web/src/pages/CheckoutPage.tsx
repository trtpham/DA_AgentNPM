import { deliveryWindow, formatAddress, formatVnd, redeem } from '@bookhub/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AddressForm } from '../components/AddressForm';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Button, Notice } from '../components/ui';
import { api } from '../lib/api';
import { useCart } from '../lib/cart';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { lines, clear } = useCart();
  const [addressId, setAddressId] = useState('');
  const [adding, setAdding] = useState(false);
  const [payment, setPayment] = useState<'cod' | 'card'>('cod');
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [note, setNote] = useState('');
  const [gift, setGift] = useState(false);
  const [giftNote, setGiftNote] = useState('');

  const addresses = useQuery({ queryKey: ['addresses'], queryFn: api.addresses });
  const loyalty = useQuery({ queryKey: ['loyalty'], queryFn: api.loyalty });
  const address = addresses.data?.find((item) => item.id === addressId) ?? addresses.data?.[0];
  const items = lines.map((line) => ({ bookId: line.book.id, quantity: line.quantity }));
  const quote = useQuery({ queryKey: ['quote', items, address?.province], queryFn: () => api.quote(items, address!.province), enabled: Boolean(address) && items.length > 0 });

  const subtotal = quote.data?.subtotal ?? 0;
  const points = usePoints && loyalty.data ? redeem(loyalty.data.points, loyalty.data.points, subtotal - (coupon?.discount ?? 0)) : { used: 0, discount: 0 };
  const total = subtotal - (coupon?.discount ?? 0) - points.discount + (quote.data?.shipping ?? 0);

  const arrival = address ? deliveryWindow(new Date(), address.province) : null;

  const applyCoupon = useMutation({ mutationFn: (value: string) => api.checkCoupon(value, subtotal), onSuccess: setCoupon, onError: () => setCoupon(null) });
  const order = useMutation({
    mutationFn: () => api.checkout({ lines: items, addressId: address!.id, payment, coupon: coupon?.code, points: points.used, note, gift, giftNote }),
    onSuccess: (result) => {
      clear();
      navigate(result.paymentToken ? `/thanh-toan/the/${result.code}` : `/don-hang/${result.code}?moi=1`, { replace: true });
    },
  });

  if (!lines.length && order.isIdle) return <Navigate to="/gio-hang" replace />;
  return (
    <div className="pt-10">
      <ol aria-label="Các bước" className="mb-3 flex flex-wrap gap-x-5 text-stone-600"><li><Link to="/gio-hang" className="underline underline-offset-4 hover:text-brand">Giỏ hàng</Link></li><li aria-current="step" className="font-semibold text-ink">Giao hàng và thanh toán</li><li>Xong</li></ol>
      <h1 className="font-display text-6xl leading-none">Thanh toán</h1>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-3xl leading-none">Giao tới</h2>
            <div className="mt-3 space-y-2">
              {addresses.data?.map((item) => (
                <label key={item.id} className="flex cursor-pointer gap-3 rounded-lg border-2 border-stone-300 bg-white p-4 has-checked:border-brand">
                  <input type="radio" name="address" checked={item.id === address?.id} onChange={() => setAddressId(item.id)} />
                  <span><strong>{item.recipient}</strong> · {item.phone}<br />{formatAddress(item)}</span>
                </label>
              ))}
            </div>
            {adding || addresses.data?.length === 0 ? (
              <div className="mt-4 rounded bg-white p-4 shadow-sm"><AddressForm onSaved={(saved) => { setAddressId(saved.id); setAdding(false); }} /></div>
            ) : (
              <Button variant="quiet" className="!px-0" onClick={() => setAdding(true)}>Thêm địa chỉ khác</Button>
            )}
          </section>
          <section>
            <h2 className="font-display text-3xl leading-none">Cách thanh toán</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {([['cod', 'Tiền mặt khi nhận hàng'], ['card', 'Thẻ (cổng thử nghiệm)']] as const).map(([value, label]) => (
                <label key={value} className="flex cursor-pointer gap-3 rounded-lg border-2 border-stone-300 bg-white p-4 has-checked:border-brand">
                  <input type="radio" name="payment" checked={payment === value} onChange={() => setPayment(value)} /> {label}
                </label>
              ))}
            </div>
          </section>
          <section>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-stone-300 bg-white p-4 has-checked:border-brand">
              <input type="checkbox" checked={gift} onChange={(event) => setGift(event.target.checked)} /> <Icon name="gift" className="size-7 text-son" /> Gói quà miễn phí
            </label>
            {gift && <input value={giftNote} onChange={(event) => setGiftNote(event.target.value)} maxLength={200} aria-label="Lời nhắn trên thiệp" placeholder="Lời nhắn trên thiệp" className="mt-2 w-full rounded border border-stone-300 bg-white px-3 py-2" />}
          </section>
          <label className="block">
            <span className="mb-1 block font-medium">Ghi chú cho người giao</span>
            <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={300} rows={2} className="w-full rounded border border-stone-300 bg-white px-3 py-2" />
          </label>
        </div>
        <aside className="self-start rounded-lg bg-white p-6 shadow-sm lg:sticky lg:top-[calc(var(--header)+1.5rem)]">
          <ul className="space-y-3 border-b border-stone-200 pb-4">
            {lines.map((line) => <li key={line.book.id} className="flex items-center gap-3"><Cover src={line.book.cover} title="" className="w-10" /><span className="min-w-0 flex-1 leading-snug">{line.book.title} × {line.quantity}</span><span className="tabular-nums">{formatVnd(line.book.price * line.quantity)}</span></li>)}
          </ul>
          <Vouchers subtotal={subtotal} chosen={coupon?.code} onPick={(picked) => { setCode(picked); applyCoupon.mutate(picked); }} />
          <form className="mt-2 flex gap-2" onSubmit={(event) => { event.preventDefault(); applyCoupon.mutate(code); }}>
            <label className="flex-1"><span className="sr-only">Mã giảm giá</span><input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Mã giảm giá" className="w-full rounded border border-stone-300 px-3 py-2" /></label>
            <Button type="submit" variant="secondary" disabled={!code || !quote.data || applyCoupon.isPending}>Áp dụng</Button>
          </form>
          {applyCoupon.error && <p role="alert" className="mt-2 text-sm text-red-700">{applyCoupon.error.message}</p>}
          {Boolean(loyalty.data?.points) && <label className="mt-3 flex gap-2"><input type="checkbox" checked={usePoints} onChange={(event) => setUsePoints(event.target.checked)} /> Dùng điểm thưởng ({loyalty.data!.points} điểm)</label>}
          <dl className="mt-4 space-y-1 border-t border-stone-200 pt-4 tabular-nums">
            <Row label="Tạm tính" value={subtotal} />
            {coupon && <Row label={`Mã ${coupon.code}`} value={-coupon.discount} />}
            {points.used > 0 && <Row label={`Đổi ${points.used} điểm`} value={-points.discount} />}
            {quote.data && <Row label="Phí giao hàng" value={quote.data.shipping} />}
            <div className="flex items-baseline justify-between pt-3"><dt className="text-lg">Tổng cộng</dt><dd className="font-display text-4xl leading-none">{formatVnd(total)}</dd></div>
          </dl>
          {arrival && <p className="mt-3 text-stone-700">Dự kiến giao từ {dayjs(arrival.earliest).format('DD/MM')} đến {dayjs(arrival.latest).format('DD/MM')}</p>}
          {order.error && <div className="mt-3"><Notice tone="error">{order.error.message}</Notice></div>}
          <Button className="mt-5 w-full" disabled={!address || !quote.data || order.isPending} onClick={() => order.mutate()}>{order.isPending ? 'Đang đặt hàng…' : 'Đặt hàng'}</Button>
        </aside>
      </div>
    </div>
  );
}

/** Mã đang dùng được: bấm là áp dụng, mã chưa đủ điều kiện ghi rõ còn thiếu bao nhiêu. */
function Vouchers({ subtotal, chosen, onPick }: { subtotal: number; chosen?: string; onPick(code: string): void }) {
  const { data } = useQuery({ queryKey: ['vouchers'], queryFn: api.vouchers });
  if (!data?.length) return null;
  return (
    <div role="group" aria-label="Mã giảm giá đang dùng được" className="mt-4 space-y-2">
      {data.map((voucher) => {
        const short = voucher.minimum - subtotal;
        return (
          <button key={voucher.code} type="button" aria-pressed={chosen === voucher.code} disabled={short > 0} onClick={() => onPick(voucher.code)} className="flex w-full items-center justify-between gap-3 rounded border-2 border-dashed border-stone-300 px-3 py-1.5 text-left hover:border-son disabled:text-stone-500 disabled:hover:border-stone-300 aria-pressed:border-solid aria-pressed:border-la">
            <span><strong className="font-display text-xl leading-none">{voucher.code}</strong><span className="block text-sm">{voucher.type === 'percent' ? `Giảm ${voucher.value}%${voucher.cap ? `, tối đa ${formatVnd(voucher.cap)}` : ''}` : `Giảm ${formatVnd(voucher.value)}`}</span></span>
            <span className="text-sm">{short > 0 ? `Thiếu ${formatVnd(short)}` : chosen === voucher.code ? 'Đang dùng' : 'Dùng'}</span>
          </button>
        );
      })}
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return <div className="flex justify-between"><dt>{label}</dt><dd>{formatVnd(value)}</dd></div>;
}
