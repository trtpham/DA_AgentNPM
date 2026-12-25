import { RETURN_REASONS, STATUS_LABELS, deliveryWindow, formatAddress, formatVnd } from '@bookhub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { Confetti } from '../components/Confetti';
import { Cover } from '../components/Cover';
import { OrderProgress } from '../components/OrderProgress';
import { Parcel } from '../components/Parcel';
import { Button, Notice, StatusBadge } from '../components/ui';
import { api } from '../lib/api';
import { useCart } from '../lib/cart';
import { useToasts } from '../lib/toast';
import type { OrderDetail } from '../lib/types';

async function saveInvoice(code: string) {
  const url = URL.createObjectURL(await api.invoice(code));
  Object.assign(document.createElement('a'), { href: url, download: `${code}.pdf` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function OrderPage() {
  const { code = '' } = useParams();
  const [params] = useSearchParams();
  const client = useQueryClient();
  const { data: order, error, refetch } = useQuery({ queryKey: ['order', code], queryFn: () => api.order(code) });
  const refresh = () => client.invalidateQueries({ queryKey: ['order', code] });
  const cancel = useMutation({ mutationFn: () => api.cancelOrder(code), onSuccess: refresh });
  const invoice = useMutation({ mutationFn: () => saveInvoice(code) });
  const navigate = useNavigate();
  const add = useCart((state) => state.add);
  const show = useToasts((state) => state.show);
  const again = useMutation({
    mutationFn: () => api.orderAgain(code),
    onSuccess: ({ items, missing }) => {
      for (const { book, quantity } of items) add(book, quantity);
      show(missing.length ? `Đã thêm ${items.length} cuốn. Hết hàng: ${missing.join(', ')}` : 'Đã thêm mọi cuốn vào giỏ');
      if (items.length) navigate('/gio-hang');
    },
  });
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!order) return <p>Đang tải đơn hàng…</p>;
  const problem = cancel.error ?? invoice.error ?? again.error;
  const arrival = ['pending', 'paid', 'packing', 'shipped'].includes(order.status) && order.address.province ? deliveryWindow(new Date(order.createdAt), order.address.province) : null;
  const gross = order.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  return (
    <>
      {params.get('moi') && <Confetti />}
      {params.get('moi') && (
        <div className="full mb-10 bg-[#dfe8e3]">
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 md:grid-cols-2">
            <div role="status" className="py-8"><p className="font-display text-6xl leading-[0.95]">Đã nhận đơn của bạn</p><p className="mt-3 text-lg">Sách đang được gói. Thư xác nhận đã gửi tới email của bạn.</p></div>
            <Parcel code={order.code} covers={order.lines.map((line) => ({ src: line.book.coverVersion ? `/covers/${line.bookId}/320.jpg?v=${line.book.coverVersion}` : null, title: line.title }))} />
          </div>
        </div>
      )}
      <div className={`flex flex-wrap items-center gap-4 ${params.get('moi') ? '' : 'pt-10'}`}>
        <h1 className="font-display text-5xl leading-none">Đơn {order.code}</h1>
        <StatusBadge status={order.status} />
        <div className="ml-auto flex gap-2">
          {order.paymentToken && <Link to={`/thanh-toan/the/${order.code}`} className="rounded bg-brand px-4 py-2 font-medium text-white">Thanh toán</Link>}
          {order.hasInvoice && <Button variant="secondary" disabled={invoice.isPending} onClick={() => invoice.mutate()}>Tải hóa đơn PDF</Button>}
          <Button variant="secondary" disabled={again.isPending} onClick={() => again.mutate()}>Mua lại</Button>
          {order.status === 'pending' && <Button variant="secondary" disabled={cancel.isPending} onClick={() => window.confirm('Hủy đơn hàng này?') && cancel.mutate()}>Hủy đơn</Button>}
        </div>
      </div>
      <OrderProgress status={order.status} />
      {arrival && <p className="mt-5 text-center text-lg">Dự kiến giao từ <strong>{dayjs(arrival.earliest).format('DD/MM')}</strong> đến <strong>{dayjs(arrival.latest).format('DD/MM')}</strong>{order.trackingCode && <>, {order.carrier || 'mã vận đơn'} <strong>{order.trackingCode}</strong></>}</p>}
      {problem && <div className="mt-4"><Notice tone="error">{problem.message}</Notice></div>}
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <ul className="divide-y divide-stone-200 border-y border-stone-200">
            {order.lines.map((line) => (
              <li key={line.id} className="flex items-center gap-4 py-3">
                <Cover src={line.book.coverVersion ? `/covers/${line.bookId}/160.jpg?v=${line.book.coverVersion}` : null} title={line.title} className="w-12" />
                <Link to={`/sach/${line.book.slug}`} className="flex-1 font-semibold hover:text-brand">{line.title}</Link>
                <span className="tabular-nums">{formatVnd(line.price)} × {line.quantity}</span>
                <span className="w-28 text-right font-semibold tabular-nums">{formatVnd(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 ml-auto max-w-xs space-y-1 tabular-nums">
            {([['Tiền sách', gross], ['Giảm mua nhiều', order.subtotal - gross], ['Giảm giá', -order.discount], ['Đổi điểm', -order.pointsDiscount], ['Phí giao hàng', order.shipping]] as const).filter(([, value]) => value).map(([label, value]) => (
              <div key={label} className="flex justify-between"><dt>{label}</dt><dd>{formatVnd(value)}</dd></div>
            ))}
            <div className="flex justify-between border-t border-stone-300 pt-2 text-lg font-semibold"><dt>Tổng cộng</dt><dd>{formatVnd(order.total)}</dd></div>
          </dl>
          {order.canReturn && <ReturnForm order={order} onDone={refresh} />}
          {order.returns[0] && <div className="mt-6"><Notice>Yêu cầu trả hàng: {({ pending: 'đang chờ duyệt', approved: 'đã duyệt', rejected: 'không được duyệt' } as Record<string, string>)[order.returns[0].status]}, số tiền {formatVnd(order.returns[0].amount)}.</Notice></div>}
        </div>
        <aside className="space-y-8">
          <section>
            <h2 className="font-display text-3xl leading-none">Hành trình đơn hàng</h2>
            <ol className="mt-3 border-l-2 border-stone-300 pl-5">
              {order.events.map((event) => (
                <li key={event.id} className="relative pb-4 before:absolute before:top-2 before:-left-[27px] before:size-3 before:rounded-full before:bg-brand">
                  <p className="font-medium">{(STATUS_LABELS as Record<string, string>)[event.status]}</p>
                  <p className="text-sm text-stone-600 tabular-nums">{dayjs(event.createdAt).format('HH:mm DD/MM/YYYY')}</p>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="font-display text-3xl leading-none">Giao tới</h2>
            <p className="mt-2">{order.address.recipient} · {order.address.phone}<br />{formatAddress(order.address)}</p>
            {order.gift && <p className="mt-2">Gói quà{order.giftNote && `: "${order.giftNote}"`}</p>}
            <p className="mt-2 text-stone-600">{{ card: 'Thanh toán bằng thẻ', cod: 'Tiền mặt khi nhận hàng', counter: 'Mua tại quầy' }[order.payment]}</p>
          </section>
        </aside>
      </div>
    </>
  );
}

function ReturnForm({ order, onDone }: { order: OrderDetail; onDone(): void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(RETURN_REASONS[0]!.value);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const items = Object.entries(picked).filter(([, quantity]) => quantity > 0).map(([bookId, quantity]) => ({ bookId, quantity }));
  const submit = useMutation({ mutationFn: () => api.returnOrder(order.code, { reason, items }), onSuccess: onDone });
  if (!open) return <Button variant="quiet" className="mt-6 !px-0" onClick={() => setOpen(true)}>Yêu cầu trả hàng</Button>;
  return (
    <form className="mt-6 space-y-3 rounded bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); submit.mutate(); }}>
      <h2 className="font-display text-3xl leading-none">Trả hàng trong 7 ngày</h2>
      {order.lines.map((line) => (
        <label key={line.id} className="flex items-center justify-between gap-4">
          {line.title}
          <input type="number" min={0} max={line.quantity} value={picked[line.bookId] ?? 0} onChange={(event) => setPicked({ ...picked, [line.bookId]: Math.min(line.quantity, Math.max(0, Number(event.target.value))) })} className="w-20 rounded border border-stone-300 px-2 py-1" />
        </label>
      ))}
      <label className="block">Lý do <select value={reason} onChange={(event) => setReason(event.target.value)} className="ml-2 rounded border border-stone-300 px-2 py-1">{RETURN_REASONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      {submit.error && <Notice tone="error">{submit.error.message}</Notice>}
      <Button type="submit" disabled={!items.length || submit.isPending}>Gửi yêu cầu</Button>
    </form>
  );
}
