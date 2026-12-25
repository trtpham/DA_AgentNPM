import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { AnimatePresence, motion } from 'framer-motion';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { Icon } from './Icon';

/** Khung trò chuyện với nhân viên, cập nhật tức thì qua Socket.IO. */
export function ChatBox() {
  const { t } = useTranslation();
  const signedIn = useSession((state) => Boolean(state.token));
  const [open, setOpen] = useState(false);
  const { data } = useQuery({ queryKey: ['chat'], queryFn: api.chat, enabled: signedIn });
  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.section key="chat" aria-label="Trò chuyện với BookHub" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.18 }} style={{ transformOrigin: 'bottom right' }} className="flex h-[min(70vh,460px)] w-[min(92vw,350px)] flex-col overflow-hidden rounded-lg bg-white shadow-2xl">
            <header className="bg-brand px-5 py-3 text-white"><p className="font-display text-2xl leading-none">Hỏi nhà sách</p><p className="mt-1 text-base text-stone-200">Nhân viên trả lời trong giờ mở cửa</p></header>
            {signedIn ? <Conversation /> : <p className="p-5"><Link to="/dang-nhap" onClick={() => setOpen(false)} className="text-brand underline">Đăng nhập</Link> để trò chuyện và xem lại các tin nhắn cũ.</p>}
          </motion.section>
        )}
      </AnimatePresence>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="relative flex items-center gap-2 rounded-full bg-brand p-4 font-display text-xl leading-none text-white shadow-lg sm:px-5 sm:py-3 hover:bg-brand-dark">
        <Icon name={open ? 'close' : 'chat'} /><span className="sr-only sm:not-sr-only">{t(open ? 'Đóng' : 'Hỏi nhà sách')}</span>
        {!open && Boolean(data?.unread) && <span key={data!.unread} className="bump absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-son text-base">{data!.unread}</span>}
      </button>
    </div>
  );
}

function Conversation() {
  const client = useQueryClient();
  const end = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState('');
  const { data } = useQuery({ queryKey: ['chat'], queryFn: api.chat });
  const refresh = () => client.invalidateQueries({ queryKey: ['chat'] });
  const say = useMutation({ mutationFn: () => api.say(body), onSuccess: () => { setBody(''); void refresh(); } });
  const { mutate: markSeen } = useMutation({ mutationFn: api.seeChat, onSuccess: refresh });
  const unread = data?.unread ?? 0;
  const count = data?.lines.length ?? 0;
  useEffect(() => {
    if (unread) markSeen();
  }, [unread, markSeen]);
  useEffect(() => {
    // Chrome mới trả về Promise ở đây; nếu trả tiếp cho useEffect thì React coi là hàm dọn dẹp
    void end.current?.scrollIntoView({ block: 'end' });
  }, [count]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (body.trim()) say.mutate();
  };
  return (
    <>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {count === 0 && <p className="text-stone-600">Bạn cần tìm sách hay hỏi về đơn hàng? Nhắn cho chúng tôi.</p>}
        {data?.lines.map((line) => (
          <div key={line.id} className={`flex flex-col ${line.mine ? 'items-end' : 'items-start'}`}>
            <p className={`max-w-[85%] rounded-2xl px-4 py-2 break-words whitespace-pre-wrap ${line.mine ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-stone-100'}`}>{line.body}</p>
            <span className="text-sm text-stone-500 tabular-nums">{dayjs(line.createdAt).format('HH:mm DD/MM')}</span>
          </div>
        ))}
        <div ref={end} />
      </div>
      {say.error && <p role="alert" className="px-4 text-base text-son">{say.error.message}</p>}
      <form onSubmit={submit} className="flex gap-2 border-t border-stone-200 p-3">
        <input value={body} onChange={(event) => setBody(event.target.value)} maxLength={1_000} aria-label="Tin nhắn" placeholder="Nhắn cho nhà sách" className="min-w-0 flex-1 rounded-full border border-stone-300 px-4 py-1.5" />
        <button type="submit" disabled={!body.trim() || say.isPending} className="rounded-full bg-hoe px-4 font-display text-xl disabled:bg-stone-200 disabled:text-stone-500">Gửi</button>
      </form>
    </>
  );
}
