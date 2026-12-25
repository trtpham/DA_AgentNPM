import { addDays } from '@didau/rules';

const safe = (text: string) => text.replace(/([\\;,])/g, '\\$1').replaceAll('\n', '\\n');

/** Tệp lịch .ics: một sự kiện cả ngày, mở được bằng lịch của điện thoại, Google và Outlook. */
export function calendarFile(trip: { code: string; title: string; startDate: string; days: number; pickup: string; first?: string }): string {
  const day = (date: string) => date.replaceAll('-', '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Di Dau//VI', 'BEGIN:VEVENT', `UID:${trip.code}@didau.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;VALUE=DATE:${day(trip.startDate)}`, `DTEND;VALUE=DATE:${day(addDays(trip.startDate, trip.days))}`, `SUMMARY:${safe(trip.title)}`, `LOCATION:${safe(trip.pickup)}`, `DESCRIPTION:${safe(`Mã đặt chỗ ${trip.code}. ${trip.first ?? ''}`)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Mai lên đường', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}

export function saveFile(name: string, text: string, type: string) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Ô bắt đầu bằng = + - @ được chặn để bảng tính không hiểu thành công thức. */
export const csvOf = (rows: unknown[][]) => `\ufeff${rows.map((row) => row.map((value) => `"${String(value ?? '').replace(/^([=+\-@])/, "'$1").replaceAll('"', '""')}"`).join(',')).join('\r\n')}`;
