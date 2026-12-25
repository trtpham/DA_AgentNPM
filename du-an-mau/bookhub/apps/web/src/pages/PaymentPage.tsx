import { formatVnd } from '@bookhub/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button, Notice } from '../components/ui';
import { api } from '../lib/api';

/** Trang giả lập cổng thẻ: không hỏi và không nhận số thẻ. */
export function PaymentPage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const { data: order, error } = useQuery({ queryKey: ['order', code], queryFn: () => api.order(code) });
  const pay = useMutation({ mutationFn: (success: boolean) => api.pay(order!.id, order!.paymentToken!, success), onSuccess: ({ status }) => navigate(`/don-hang/${code}${status === 'paid' ? '?moi=1' : ''}`, { replace: true }) });
  if (error) return <Notice tone="error">{error.message}</Notice>;
  if (!order) return <p>Đang mở cổng thanh toán…</p>;
  if (!order.paymentToken) return <Navigate to={`/don-hang/${code}`} replace />;
  return (
    <div className="mx-auto mt-12 w-full max-w-md rounded bg-white p-8 shadow-sm">
      <p className="text-sm text-stone-600">Cổng thanh toán thử nghiệm</p>
      <h1 className="mt-1 font-display text-4xl leading-none">Đơn {order.code}</h1>
      <p className="mt-4 text-4xl font-semibold tabular-nums">{formatVnd(order.total)}</p>
      <p className="mt-4 text-stone-700">Trang này mô phỏng ngân hàng trả kết quả. Không cần nhập số thẻ.</p>
      {pay.error && <div className="mt-4"><Notice tone="error">{pay.error.message}</Notice></div>}
      <div className="mt-6 flex gap-3">
        <Button disabled={pay.isPending} onClick={() => pay.mutate(true)}>Thanh toán thành công</Button>
        <Button variant="secondary" disabled={pay.isPending} onClick={() => pay.mutate(false)}>Từ chối giao dịch</Button>
      </div>
    </div>
  );
}
