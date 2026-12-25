import { formatVnd } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { PageHead } from '../components/PageHead';
import { ScratchCard } from '../components/ScratchCard';
import { Shelf } from '../components/Shelf';
import { Button, Empty } from '../components/ui';
import { api } from '../lib/api';
import { useToasts } from '../lib/toast';
import type { Voucher } from '../lib/types';

const describe = ({ type, value, cap }: Voucher) => (type === 'percent' ? `Giảm ${value}%${cap ? `, tối đa ${formatVnd(cap)}` : ''}` : `Giảm ${formatVnd(value)}`);

/** Mỗi ngày một thẻ: cùng một ngày thì ai cào cũng ra một mã, sang hôm sau đổi mã khác. */
function LuckyCard({ vouchers, onCopy }: { vouchers: Voucher[]; onCopy(code: string): void }) {
  const [open, setOpen] = useState(false);
  const voucher = vouchers[dayjs().diff(dayjs('2026-01-01'), 'day') % vouchers.length]!;
  return (
    <section className="grid items-center gap-8 rounded-lg bg-brand-dark p-7 text-white md:grid-cols-[1fr_420px] md:p-10">
      <div>
        <h2 className="font-display text-5xl leading-none">Thẻ cào hôm nay</h2>
        <p className="mt-3 max-w-md text-lg">{open ? `Trúng rồi. ${describe(voucher)}${voucher.minimum ? ` cho đơn từ ${formatVnd(voucher.minimum)}` : ', đơn nào cũng dùng được'}.` : 'Quét chuột hoặc ngón tay lên lớp bạc. Mỗi ngày một mã.'}</p>
        {open && <Button className="mt-5 !bg-hoe !text-ink" onClick={() => onCopy(voucher.code)}>Chép mã {voucher.code}</Button>}
      </div>
      <ScratchCard onDone={() => setOpen(true)}><div className="grid h-52 place-content-center bg-paper text-center text-ink"><p className="font-display text-6xl leading-none text-son">{voucher.code}</p><p className="mt-2 text-lg">{describe(voucher)}</p></div></ScratchCard>
    </section>
  );
}

export function PromotionsPage() {
  const vouchers = useQuery({ queryKey: ['vouchers'], queryFn: api.vouchers });
  const books = useQuery({ queryKey: ['books', { onSale: 'true' }], queryFn: () => api.books({ onSale: 'true' }) });
  const show = useToasts((state) => state.show);
  const copy = (code: string) => navigator.clipboard.writeText(code).then(() => show(`Đã chép mã ${code}`), () => show(`Mã của bạn: ${code}`));
  return (
    <>
      <PageHead title="Khuyến mãi" art="canh-hoa" lead="Chép mã, dán ở bước thanh toán. Mỗi đơn dùng một mã, cộng được với điểm thưởng." />
      {vouchers.data && vouchers.data.length > 0 && <LuckyCard vouchers={vouchers.data} onCopy={copy} />}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {vouchers.data?.map((voucher) => (
          <li key={voucher.code} className="relative flex flex-col overflow-hidden rounded-lg bg-white p-6 pl-9 shadow-sm">
            <span aria-hidden className="absolute inset-y-0 left-0 w-4 bg-son [mask:radial-gradient(circle_7px_at_0_10px,transparent_98%,#000)_0_0/100%_20px]" />
            <p className="font-display text-3xl leading-none">{describe(voucher)}</p>
            <p className="mt-1 text-stone-700">{voucher.minimum ? `Đơn từ ${formatVnd(voucher.minimum)}` : 'Mọi đơn hàng'}</p>
            <p className="text-sm text-stone-600">{voucher.expiresAt ? `Dùng tới ${dayjs(voucher.expiresAt).format('DD/MM/YYYY')}` : 'Không hết hạn'}</p>
            <div className="mt-4 flex items-center justify-between">
              <code className="font-display text-3xl leading-none text-son">{voucher.code}</code>
              <Button variant="secondary" className="!py-1" onClick={() => copy(voucher.code)}>Chép mã</Button>
            </div>
          </li>
        ))}
      </ul>
      {vouchers.data?.length === 0 && <div className="mt-6"><Empty title="Hiện chưa có mã giảm giá" /></div>}
      <Shelf title="Sách đang giảm giá" books={books.data?.items ?? []} />
    </>
  );
}
