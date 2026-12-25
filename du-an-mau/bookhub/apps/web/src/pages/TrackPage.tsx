import { STATUS_LABELS } from '@bookhub/shared';
import { useMutation } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';
import { OrderProgress } from '../components/OrderProgress';
import { PageHead } from '../components/PageHead';
import { Button, Field, Notice, StatusBadge } from '../components/ui';
import { api } from '../lib/api';

export function TrackPage() {
  const { register, handleSubmit, formState } = useForm({ defaultValues: { code: '', phone: '' } });
  const track = useMutation({ mutationFn: api.track });
  return (
    <>
    <PageHead plain title="Đơn của bạn tới đâu rồi?" lead="Nhập mã đơn trong thư xác nhận và số điện thoại người nhận. Không cần đăng nhập." />
    <div className="mx-auto w-full max-w-2xl">
      <form onSubmit={handleSubmit((input) => track.mutate(input))} noValidate className="grid items-start gap-4 sm:grid-cols-2">
        <Field label="Mã đơn" placeholder="BH2612241234" error={formState.errors.code?.message} {...register('code', { required: 'Nhập mã đơn' })} />
        <Field label="Số điện thoại người nhận" type="tel" error={formState.errors.phone?.message} {...register('phone', { required: 'Nhập số điện thoại' })} />
        <Button type="submit" disabled={track.isPending}>Tra cứu</Button>
      </form>
      {track.error && <div className="mt-6"><Notice tone="error">{track.error.message}</Notice></div>}
      {track.data && (
        <section className="mt-8 rounded bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-3"><h2 className="font-display text-3xl leading-none">Đơn {track.data.code}</h2><StatusBadge status={track.data.status} /></div>
          <p className="mt-1 text-stone-600">{track.data.items} đầu sách, đặt ngày {dayjs(track.data.createdAt).format('DD/MM/YYYY')}</p>
          <OrderProgress status={track.data.status} />
          {track.data.trackingCode && <p className="mt-4">{track.data.carrier || 'Mã vận đơn'}: <strong>{track.data.trackingCode}</strong></p>}
          <ol className="mt-6 space-y-2">
            {track.data.events.map((event) => <li key={event.id} className="flex justify-between gap-4 border-t border-stone-200 pt-2"><span>{(STATUS_LABELS as Record<string, string>)[event.status]}</span><span className="text-stone-600 tabular-nums">{dayjs(event.createdAt).format('HH:mm DD/MM/YYYY')}</span></li>)}
          </ol>
        </section>
      )}
    </div>
    </>
  );
}
