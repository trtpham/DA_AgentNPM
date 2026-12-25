import { categoryTone } from '@bookhub/shared';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { eventPhoto } from '../lib/photos';
import type { EventCard } from '../lib/types';
import { Shot } from './Shot';

export const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
export const eventTime = (event: Pick<EventCard, 'startsAt' | 'minutes'>) => `${dayjs(event.startsAt).format('HH:mm')}–${dayjs(event.startsAt).add(event.minutes, 'minute').format('HH:mm')}`;

/** Vé sự kiện: cuống vé ghi ngày, thân vé ghi nội dung và số chỗ còn lại. */
export function EventTicket({ event, narrow = false, note }: { event: EventCard; narrow?: boolean; note?: string }) {
  const tone = categoryTone(event.art);
  const at = dayjs(event.startsAt);
  const over = at.isBefore(dayjs());
  return (
    <Link to={`/su-kien/${event.slug}`} className="group block transition-transform hover:-translate-y-1">
      <article className={`ticket flex h-full min-h-[172px] ${over ? 'grayscale' : ''}`} style={{ background: tone.ground, color: tone.ink }}>
        <div className="ticket-stub flex shrink-0 flex-col items-center justify-center px-2 text-center font-display leading-none">
          <span className="text-lg">{WEEKDAYS[at.day()]}</span>
          <span className="my-1 text-7xl">{at.format('DD')}</span>
          <span className="text-lg">tháng {at.format('M')}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-5">
          <p>{event.kind}, {eventTime(event)}</p>
          <h3 className={`mt-1 font-display leading-[1.02] group-hover:underline ${narrow ? 'text-2xl' : 'text-4xl'}`}>{event.title}</h3>
          {!narrow && <p className="mt-2 max-w-prose leading-snug">{event.excerpt}</p>}
          <p className="mt-auto pt-3">{note ?? (over ? `${event.taken} người đã tới` : event.left > 0 ? `Còn ${event.left} trên ${event.seats} chỗ` : 'Đã kín chỗ')}{!narrow && `. ${event.place}`}</p>
        </div>
        {!narrow && <Shot picture={eventPhoto(event.kind)} className="hidden w-64 shrink-0 md:block" />}
      </article>
    </Link>
  );
}
