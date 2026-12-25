import { LENGTHS, MOODS, READERS, categoryTone, formatVnd } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { Cover } from '../components/Cover';
import { Motif } from '../components/Motif';
import { PageHead } from '../components/PageHead';
import { Price } from '../components/Price';
import { WishButton } from '../components/WishButton';
import { Button, Empty, Notice } from '../components/ui';
import { api } from '../lib/api';
import type { Book } from '../lib/types';
import { useAddToCart } from '../lib/useAddToCart';
import { useTitle } from '../lib/useTitle';

const STEPS = [
  { key: 'thich', question: 'Tối nay bạn muốn đọc gì?', options: MOODS.map((item, index) => ({ ...item, hint: '', art: ['sen', 'thieu-nhi', 'thuyen', 'rung', 'triet-hoc', 'khoa-hoc'][index]! })) },
  { key: 'cho', question: 'Sách này cho ai?', options: READERS.map((item, index) => ({ ...item, hint: '', art: ['chim', 'canh-hoa', 'lich-su', 'ky-nang'][index]! })) },
  { key: 'day', question: 'Đọc trong bao lâu?', options: LENGTHS.map((item, index) => ({ value: item.value, label: item.label, hint: item.hint, art: ['nui', 'pho', 'van-hoc-nuoc-ngoai'][index]! })) },
  { key: 'tien', question: 'Khoảng bao nhiêu tiền?', options: [[80_000, 'kinh-te'], [150_000, 'ky-nang'], [300_000, 'van-hoc-nuoc-ngoai'], [0, 'van-hoc-viet-nam']].map(([value, art]) => ({ value: String(value || 'tuy'), label: value ? `Dưới ${formatVnd(value as number)}` : 'Bao nhiêu cũng được', hint: '', art: art as string })) },
];

/** Bốn câu hỏi rồi ra sách. Câu trả lời nằm trên địa chỉ trang nên gửi được cho bạn bè. */
export function PickPage() {
  useTitle('Chọn sách giúp tôi');
  const [params, setParams] = useSearchParams();
  const step = STEPS.findIndex((item) => !params.get(item.key));
  const current = STEPS[step];
  const budget = params.get('tien');
  const answers = { mood: params.get('thich') ?? undefined, reader: params.get('cho') ?? undefined, length: params.get('day') ?? undefined, budget: budget && budget !== 'tuy' ? budget : undefined };
  const picked = useQuery({ queryKey: ['pick', answers], queryFn: () => api.pick(answers), enabled: !current });
  const answer = (key: string, value: string) => setParams((before) => { const next = new URLSearchParams(before); next.set(key, value); return next; });
  const back = (index: number) => setParams((before) => { const next = new URLSearchParams(before); STEPS.slice(index).forEach((item) => next.delete(item.key)); return next; });
  return (
    <>
      <PageHead title="Chọn sách giúp tôi" art="chim" lead="Bốn câu hỏi, chưa tới nửa phút. Nhà sách chấm từng cuốn còn hàng theo câu trả lời của bạn." />
      <ol aria-label="Các câu đã trả lời" className="mb-8 flex flex-wrap gap-x-6 gap-y-2">
        {STEPS.map((item, index) => {
          const chosen = item.options.find((option) => option.value === params.get(item.key));
          return <li key={item.key} aria-current={index === step ? 'step' : undefined} className={index === step ? 'font-semibold' : chosen ? '' : 'text-stone-500'}>{chosen ? <button type="button" onClick={() => back(index)} className="underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son" title="Đổi câu trả lời">{chosen.label}</button> : `Câu ${index + 1}`}</li>;
        })}
      </ol>
      <AnimatePresence mode="wait" initial={false}>
        {current ? (
          <motion.section key={current.key} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.2 }}>
            <h2 className="font-display text-5xl leading-none">{current.question}</h2>
            <div className={`mt-6 grid gap-4 ${current.options.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
              {current.options.map((option) => {
                const tone = categoryTone(option.art);
                return (
                  <button key={option.value} type="button" onClick={() => answer(current.key, option.value)} className="group flex min-h-[210px] flex-col justify-between overflow-hidden rounded-lg text-left transition-transform hover:-translate-y-1.5" style={{ background: tone.ground, color: tone.ink }}>
                    <span className="p-5"><span className="block font-display text-3xl leading-none">{option.label}</span>{option.hint && <span className="mt-1.5 block">{option.hint}</span>}</span>
                    <Motif category={option.art} tone className="h-28 w-full transition-transform duration-500 group-hover:scale-110" />
                  </button>
                );
              })}
            </div>
          </motion.section>
        ) : (
          <motion.section key="ket-qua" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            {picked.error && <Notice tone="error">{picked.error.message}</Notice>}
            {picked.data?.length === 0 && <Empty title="Chưa có cuốn nào vừa hết các ý"><Button variant="quiet" onClick={() => back(3)}>Nới số tiền</Button></Empty>}
            {picked.data?.[0] && <Best item={picked.data[0]} />}
            {picked.data && picked.data.length > 1 && (
              <>
                <h2 className="mt-14 font-display text-4xl">Hoặc một trong {picked.data.length - 1} cuốn này</h2>
                <div className="mt-6 grid gap-8 md:grid-cols-3">
                  {picked.data.slice(1).map(({ book, reasons, description }) => (
                    <Link key={book.id} to={`/sach/${book.slug}`} state={{ book }} className="group flex gap-5"><span className="book3d w-28 shrink-0"><Cover src={book.cover} title={book.title} className="w-full" /></span><span><span className="font-display text-3xl leading-none group-hover:underline">{book.title}</span><br />{book.author}<span className="mt-2 block text-stone-700">{description}</span><span className="mt-2 block">Vì {reasons.join(', ')}.</span></span></Link>
                  ))}
                </div>
              </>
            )}
            {picked.data && <p className="mt-10"><Button variant="secondary" onClick={() => setParams({})}>Chọn lại từ đầu</Button></p>}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function Best({ item: { book, reasons, description } }: { item: { book: Book; reasons: string[]; description: string } }) {
  const addToCart = useAddToCart();
  const tone = categoryTone(book.category.slug);
  return (
    <div className="grid items-center gap-8 rounded-lg p-7 md:grid-cols-[260px_1fr] md:p-10" style={{ background: tone.ground, color: tone.ink }}>
      <Link to={`/sach/${book.slug}`} state={{ book }} className="mx-auto w-full max-w-[220px]"><span className="book3d"><Cover src={book.cover?.replace('/320.', '/640.') ?? null} title={book.title} className="w-full" /></span></Link>
      <div>
        <p className="text-lg">Hợp nhất với bạn</p>
        <h2 className="font-display text-6xl leading-[0.95] md:text-7xl">{book.title}</h2>
        <p className="mt-1 text-lg">{book.author}</p>
        <p className="mt-4 max-w-prose text-xl leading-relaxed">{description}</p>
        <p className="mt-3">Vì {reasons.join(', ')}.</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="rounded bg-white px-3 py-1.5 text-ink"><Price book={book} /></span>
          <button type="button" onClick={(event) => addToCart(book, 1, event.currentTarget.closest('.grid'))} className="rounded-full bg-white px-6 py-2.5 font-display text-2xl leading-none text-ink hover:bg-hoe">Thêm vào giỏ</button>
          <Link to={`/sach/${book.slug}`} state={{ book }} className="font-display text-xl underline decoration-2 underline-offset-4">Xem chi tiết</Link>
          <WishButton book={book} className="rounded-full bg-white p-2" />
        </div>
      </div>
    </div>
  );
}
