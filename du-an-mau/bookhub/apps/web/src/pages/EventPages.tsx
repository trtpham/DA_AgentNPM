import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LoadError } from '../components/ErrorScene';
import { Cover } from '../components/Cover';
import { EventTicket, WEEKDAYS, eventTime } from '../components/EventTicket';
import { Icon } from '../components/Icon';
import { PageHead } from '../components/PageHead';
import { eventPhoto } from '../lib/photos';
import { Button, Empty, Notice } from '../components/ui';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { useToasts } from '../lib/toast';
import type { EventDetail } from '../lib/types';
import { useTitle } from '../lib/useTitle';

export function EventsPage() {
  useTitle('Sự kiện');
  const [kind, setKind] = useState('');
  const { data, error } = useQuery({ queryKey: ['events'], queryFn: api.events });
  const kinds = [...new Set(data?.upcoming.map((event) => event.kind))];
  const upcoming = data?.upcoming.filter((event) => !kind || event.kind === kind) ?? [];
  return (
    <>
      <PageHead wide shot="tiem-sach" title="Sự kiện ở nhà sách" lead="Đọc chung, in tranh, đổi sách cũ. Tất cả đều miễn phí, chỉ cần giữ chỗ trước." />
      {error && <Notice tone="error">{error.message}</Notice>}
      {kinds.length > 1 && <div role="group" aria-label="Loại sự kiện" className="mb-6 flex flex-wrap gap-2">{['', ...kinds].map((value) => <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)} className="rounded-full border-2 border-ink px-4 py-1 font-display text-xl leading-none hover:bg-white aria-pressed:bg-ink aria-pressed:text-white">{value || 'Tất cả'}</button>)}</div>}
      {data?.upcoming.length === 0 && <Empty title="Chưa có sự kiện mới" />}
      <div className="space-y-5">{upcoming.map((event) => <EventTicket key={event.id} event={event} />)}</div>
      {Boolean(data?.past.length) && (
        <section className="mt-16">
          <h2 className="font-display text-4xl">Đã diễn ra</h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">{data!.past.map((event) => <EventTicket key={event.id} event={event} narrow />)}</div>
        </section>
      )}
    </>
  );
}

/** Tệp lịch .ics để khách thêm vào lịch điện thoại. */
function saveCalendar(event: EventDetail) {
  const stamp = (date: dayjs.Dayjs) => date.toDate().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const start = dayjs(event.startsAt);
  const clean = (text: string) => text.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BookHub//VI', 'BEGIN:VEVENT', `UID:${event.id}@bookhub.example`, `DTSTAMP:${stamp(dayjs())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start.add(event.minutes, 'minute'))}`, `SUMMARY:${clean(event.title)}`, `LOCATION:${clean(event.place)}`, 'END:VEVENT', 'END:VCALENDAR'];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  Object.assign(document.createElement('a'), { href: url, download: `${event.slug}.ics` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function EventPage() {
  const { slug = '' } = useParams();
  const { data: event, error, refetch } = useQuery({ queryKey: ['event', slug], queryFn: () => api.event(slug) });
  useTitle(event?.title);
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!event) return <div aria-busy className="full h-[230px] bg-stone-200" />;
  const at = dayjs(event.startsAt);
  return (
    <>
      <PageHead wide shot={eventPhoto(event.kind)?.key} title={event.title} lead={event.excerpt} crumbs={[['/su-kien', 'Sự kiện']]} />
      <div className="grid gap-x-14 gap-y-8 md:grid-cols-[1fr_340px]">
        <div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3"><Icon name="calendar" className="mt-0.5 size-7 shrink-0 text-son" /><div><dt className="sr-only">Thời gian</dt><dd><strong>{WEEKDAYS[at.day()]}, {at.format('DD/MM/YYYY')}</strong><br />{eventTime(event)}</dd></div></div>
            <div className="flex gap-3"><Icon name="pin" className="mt-0.5 size-7 shrink-0 text-son" /><div><dt className="sr-only">Địa điểm</dt><dd><strong>{event.place}</strong><br />{event.kind}</dd></div></div>
          </dl>
          <div className="book-text mt-8 max-w-prose text-xl leading-relaxed">{event.body.split(/\n{2,}/).map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}</div>
          {event.book && (
            <Link to={`/sach/${event.book.slug}`} state={{ book: event.book }} className="group mt-8 flex items-center gap-5 rounded-lg bg-white p-4 shadow-sm">
              <Cover src={event.book.cover} title={event.book.title} className="w-20" />
              <span><span className="text-stone-700">Cuốn sách của buổi này</span><br /><span className="font-display text-3xl leading-none group-hover:underline">{event.book.title}</span><br />{event.book.author}</span>
            </Link>
          )}
        </div>
        <Seat event={event} />
      </div>
      {event.others.length > 0 && <section className="mt-16"><h2 className="font-display text-4xl">Buổi khác</h2><div className="mt-6 grid gap-5 lg:grid-cols-3">{event.others.map((other) => <EventTicket key={other.id} event={other} narrow />)}</div></section>}
    </>
  );
}

function Seat({ event }: { event: EventDetail }) {
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const show = useToasts((state) => state.show);
  const mine = useQuery({ queryKey: ['seats'], queryFn: api.mySeats, enabled: Boolean(user) });
  const held = mine.data?.find((item) => item.id === event.id)?.guests ?? 0;
  const [guests, setGuests] = useState(1);
  useEffect(() => {
    if (held) setGuests(held);
  }, [held]);
  const refresh = () => Promise.all(['event', 'events', 'seats', 'home'].map((key) => client.invalidateQueries({ queryKey: [key] })));
  const take = useMutation({ mutationFn: () => api.takeSeat(event.id, guests), onSuccess: () => { show('Đã giữ chỗ. Hẹn gặp bạn!'); return refresh(); } });
  const leave = useMutation({ mutationFn: () => api.leaveSeat(event.id), onSuccess: () => { show('Đã trả lại chỗ'); return refresh(); } });
  const over = dayjs(event.startsAt).isBefore(dayjs());
  const limit = Math.min(4, event.left + held);
  return (
    <aside className="self-start rounded-lg bg-white p-6 shadow-sm md:sticky md:top-[calc(var(--header)+1.5rem)]">
      <p className="font-display text-4xl leading-none">{over ? 'Buổi này đã xong' : event.left > 0 ? `Còn ${event.left} chỗ` : 'Đã kín chỗ'}</p>
      <div role="img" aria-label={`${event.taken} trên ${event.seats} chỗ đã được giữ`} className="mt-4 flex flex-wrap gap-1">{Array.from({ length: Math.min(event.seats, 100) }, (_, index) => <span key={index} className={`size-3 rounded-t-full ${index < event.taken ? (index >= event.taken - held ? 'bg-son' : 'bg-brand') : 'bg-stone-200'}`} />)}</div>
      {!over && (
        <div className="mt-5">
          {held > 0 && <p className="mb-3 font-semibold text-la">Bạn đang giữ {held} chỗ.</p>}
          {!user ? <p><Link to="/dang-nhap" state={{ from: `/su-kien/${event.slug}` }} className="text-brand underline">Đăng nhập</Link> để giữ chỗ.</p> : limit > 0 && (
            <>
              <label className="flex items-center justify-between gap-3">Số người đi<select value={guests} onChange={(change) => setGuests(Number(change.target.value))} className="rounded border border-stone-300 bg-white px-3 py-1.5">{Array.from({ length: limit }, (_, index) => <option key={index} value={index + 1}>{index + 1}</option>)}</select></label>
              <Button className="mt-4 w-full" disabled={take.isPending || guests === held} onClick={() => take.mutate()}>{held ? 'Đổi số người' : 'Giữ chỗ miễn phí'}</Button>
            </>
          )}
          {held > 0 && <div className="mt-2 flex flex-wrap justify-between"><Button variant="quiet" className="!px-0" onClick={() => saveCalendar(event)}>Thêm vào lịch</Button><Button variant="quiet" className="!px-0" disabled={leave.isPending} onClick={() => leave.mutate()}>Trả lại chỗ</Button></div>}
          {(take.error ?? leave.error) && <div className="mt-3"><Notice tone="error">{(take.error ?? leave.error)!.message}</Notice></div>}
        </div>
      )}
    </aside>
  );
}
