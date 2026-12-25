import { FREE_SHIPPING_FROM, formatVnd, priceCart } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Shelf } from '../components/Shelf';
import { Button, Empty } from '../components/ui';
import { api } from '../lib/api';
import { type CartLine, useCart } from '../lib/cart';
import { useToasts } from '../lib/toast';
import { useTitle } from '../lib/useTitle';

export function CartPage() {
  const { t } = useTranslation();
  useTitle('Giỏ hàng');
  const { lines, later, add, remove, keep, unkeep, setQuantity } = useCart();
  const navigate = useNavigate();
  const show = useToasts((state) => state.show);
  const ids = lines.map((line) => line.book.id);
  const together = useQuery({ queryKey: ['together', ids], queryFn: () => api.together(ids), enabled: ids.length > 0 });
  const popular = useQuery({ queryKey: ['books', 'popular'], queryFn: () => api.books({ sort: 'popular' }, 5), enabled: ids.length === 0, staleTime: 5 * 60_000 });
  const gross = lines.reduce((sum, line) => sum + line.book.price * line.quantity, 0);
  const { subtotal } = priceCart(lines.map((line) => ({ price: line.book.price, quantity: line.quantity })));
  const drop = ({ book, quantity }: CartLine) => {
    remove(book.id);
    show(`Đã bỏ "${book.title}"`, undefined, { label: 'Hoàn tác', run: () => add(book, quantity) });
  };
  return (
    <div className="pt-10">
      {!lines.length ? (
        <Empty title="Giỏ hàng đang trống" art="van-hoc-nuoc-ngoai"><p>Chưa biết mua gì? <Link to="/chon-sach" className="text-brand underline underline-offset-4">Để nhà sách chọn giúp</Link> hoặc <Link to="/dao-nha-sach" className="text-brand underline underline-offset-4">dạo nhà sách 3D</Link>.</p></Empty>
      ) : (
        <>
          <h1 className="font-display text-6xl leading-none">{t('Giỏ hàng')}</h1>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_330px]">
            <ul className="border-t-2 border-ink">
              <AnimatePresence initial={false}>
                {lines.map((line) => (
                  <motion.li key={line.book.id} layout exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.2 }} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-stone-200 py-5">
                    <Link to={`/sach/${line.book.slug}`} tabIndex={-1} aria-hidden className="w-20"><span className="book3d"><Cover src={line.book.cover} title={line.book.title} className="w-full" /></span></Link>
                    <div className="min-w-0 flex-1 basis-44">
                      <Link to={`/sach/${line.book.slug}`} className="text-lg font-semibold hover:text-brand hover:underline">{line.book.title}</Link>
                      <p className="text-stone-700">{line.book.author}</p>
                      <p className="mt-1 flex gap-4 text-stone-600"><button type="button" onClick={() => keep(line.book.id)} className="underline hover:text-brand">Để mua sau</button><button type="button" onClick={() => drop(line)} className="underline hover:text-son">Bỏ khỏi giỏ</button></p>
                    </div>
                    <div role="group" aria-label={`Số lượng ${line.book.title}`} className="flex items-center rounded-full border-2 border-stone-300 bg-white font-display text-xl leading-none">
                      <button type="button" aria-label="Bớt một cuốn" disabled={line.quantity <= 1} onClick={() => setQuantity(line.book.id, line.quantity - 1)} className="px-3 py-1.5 disabled:text-stone-400">−</button>
                      <span className="w-7 text-center tabular-nums">{line.quantity}</span>
                      <button type="button" aria-label="Thêm một cuốn" disabled={line.quantity >= line.book.stock} onClick={() => setQuantity(line.book.id, line.quantity + 1)} className="px-3 py-1.5 disabled:text-stone-400">+</button>
                    </div>
                    <span className="w-28 text-right text-lg font-semibold tabular-nums">{formatVnd(line.book.price * line.quantity)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <aside className="self-start rounded-lg bg-white p-6 shadow-sm lg:sticky lg:top-[calc(var(--header)+1.5rem)]">
              <FreeShipping subtotal={subtotal} />
              {gross > subtotal && <p className="mt-4 flex justify-between text-la"><span>Mua từ 5 cuốn, giảm 5%</span><span className="tabular-nums">{formatVnd(subtotal - gross)}</span></p>}
              <p className="mt-4 flex items-baseline justify-between border-t border-stone-200 pt-4"><span>{t('Tạm tính')}</span><strong className="font-display text-4xl leading-none">{formatVnd(subtotal)}</strong></p>
              <Button className="mt-5 w-full !py-3 !text-2xl" onClick={() => navigate('/thanh-toan')}>{t('Thanh toán')}</Button>
              <p className="mt-3 text-stone-700">Mã giảm giá và điểm thưởng nhập ở bước sau.</p>
            </aside>
          </div>
        </>
      )}
      {later.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-4xl">Để mua sau</h2>
          <ul className="mt-5 flex flex-wrap gap-6">
            {later.map((book) => (
              <li key={book.id} className="flex w-64 items-center gap-4">
                <Cover src={book.cover} title={book.title} className="w-16" />
                <span className="min-w-0"><Link to={`/sach/${book.slug}`} className="line-clamp-2 leading-snug font-semibold hover:underline">{book.title}</Link>{formatVnd(book.price)}<br /><button type="button" onClick={() => add(book)} className="text-brand underline">Cho vào giỏ</button> <button type="button" aria-label={`Bỏ ${book.title}`} onClick={() => unkeep(book.id)} className="ml-2 text-stone-600 underline">Bỏ</button></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Shelf title={ids.length ? 'Người khác mua thêm' : t('Bán chạy nhất')} books={(ids.length ? together.data : popular.data?.items) ?? []} />
    </div>
  );
}

/** Xe chở sách chạy dần tới mốc miễn phí giao. */
function FreeShipping({ subtotal }: { subtotal: number }) {
  const percent = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);
  const free = percent >= 100;
  return (
    <div>
      <p className={free ? 'font-semibold text-la' : ''}>{free ? 'Đơn này được miễn phí giao cơ bản.' : <>Mua thêm <strong>{formatVnd(FREE_SHIPPING_FROM - subtotal)}</strong> để được miễn phí giao.</>}</p>
      <div aria-hidden className="relative mt-7 h-2.5 rounded-full bg-stone-200">
        <div className={`h-full rounded-full transition-[width] duration-500 ${free ? 'bg-la' : 'bg-hoe'}`} style={{ width: `${percent}%` }} />
        <span className={`absolute -top-7 -translate-x-1/2 transition-[left] duration-500 ${free ? 'text-la' : 'text-ink'}`} style={{ left: `${Math.max(6, Math.min(94, percent))}%` }}><Icon name="truck" className="size-7" /></span>
      </div>
    </div>
  );
}
