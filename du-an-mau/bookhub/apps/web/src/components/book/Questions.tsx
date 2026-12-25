import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import type { BookDetail } from '../../lib/types';
import { Button, Notice } from '../ui';

/** Hỏi nhà sách về cuốn này; câu đã có lời đáp hiện cho mọi người. */
export function Questions({ book }: { book: BookDetail }) {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const [body, setBody] = useState('');
  const { data = [] } = useQuery({ queryKey: ['questions', book.id], queryFn: () => api.questions(book.id) });
  const ask = useMutation({
    mutationFn: () => api.ask(book.id, body),
    onSuccess: () => {
      setBody('');
      return client.invalidateQueries({ queryKey: ['questions'] });
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask.mutate();
  };
  return (
    <section id="hoi-dap" className="mt-16 grid gap-x-12 gap-y-6 md:grid-cols-[260px_1fr]">
      <div>
        <h2 className="font-display text-4xl leading-none">{t('Hỏi đáp')}</h2>
        <p className="mt-3 text-stone-700">Hỏi về khổ sách, bản dịch, tranh minh họa. Nhân viên trả lời trong giờ mở cửa.</p>
      </div>
      <div>
        <dl className="space-y-6">
          {data.map((question) => (
            <div key={question.id}>
              <dt className="font-display text-2xl leading-tight">{question.body}</dt>
              <dd className="mt-1.5 max-w-prose border-l-4 border-hoe pl-4 text-lg leading-relaxed">{question.answer}<br /><span className="text-base text-stone-600">{question.name} hỏi, BookHub đáp ngày {dayjs(question.answeredAt).format('DD/MM/YYYY')}</span></dd>
            </div>
          ))}
        </dl>
        {user ? (
          <form onSubmit={submit} className={`flex flex-wrap gap-2 ${data.length ? 'mt-8' : ''}`}>
            <input aria-label="Câu hỏi của bạn" placeholder="Bạn muốn hỏi gì về cuốn này?" value={body} onChange={(event) => setBody(event.target.value)} minLength={8} maxLength={500} required className="min-w-0 flex-1 basis-64 rounded-full border-2 border-stone-300 bg-white px-5 py-2 focus:border-brand focus:outline-none" />
            <Button type="submit" disabled={ask.isPending}>Gửi câu hỏi</Button>
          </form>
        ) : (
          <p className={data.length ? 'mt-8' : ''}><Link to="/dang-nhap" state={{ from: `/sach/${book.slug}` }} className="text-brand underline">Đăng nhập</Link> để đặt câu hỏi.</p>
        )}
        <div className="mt-3">{ask.error ? <Notice tone="error">{ask.error.message}</Notice> : ask.data && <Notice tone="success">{ask.data.message}</Notice>}</div>
      </div>
    </section>
  );
}
