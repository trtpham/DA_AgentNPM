import { join } from 'node:path';
import { type Kind, KINDS, endDate, formatDay, formatVnd } from '@didau/rules';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import type { Booking, Departure, Tour } from '../db/types';

const FONT = join(__dirname, '../../fonts');
const RED = '#d9352b';
const INK = '#23292f';

/** Vé điện tử khổ A5, mỗi khách một dòng. Mã QR chỉ chứa mã đặt chỗ, không chứa thông tin cá nhân. */
export async function ticketPdf(booking: Booking, tour: Tour, departure: Omit<Departure, 'guide'> & { guide: { name: string; phone: string } | null }): Promise<Buffer> {
  const qr = await QRCode.toBuffer(`didau:${booking.code}`, { width: 260, margin: 1 });
  const doc = new PDFDocument({ size: 'A5', margin: 34, info: { Title: `Vé ${booking.code}` } });
  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));
  doc.registerFont('thuong', `${FONT}/Lato-Regular.ttf`).registerFont('dam', `${FONT}/RobotoCondensed-Bold.ttf`);
  const width = doc.page.width;

  // đầu vé vẽ như cột cây số: mũ đỏ, thân trắng
  doc.roundedRect(0, -40, width, 130, 40).fill(RED);
  doc.fill('#fff').font('dam').fontSize(26).text('Đi Đâu', 34, 26);
  doc.font('thuong').fontSize(11).text(`Vé điện tử ${booking.code}`, 34, 58);

  doc.fill(INK).font('dam').fontSize(17).text(tour.title, 34, 112, { width: width - 190 });
  const rows = [
    ['Khởi hành', formatDay(booking.startDate)],
    ['Kết thúc', formatDay(endDate(booking.startDate, booking.days))],
    ['Điểm đón', departure.pickup],
    ['Hướng dẫn viên', departure.guide ? `${departure.guide.name}, ${departure.guide.phone}` : 'Báo trước ngày đi 3 ngày'],
    ['Đã trả', formatVnd(booking.paid)],
  ];
  doc.y = Math.max(doc.y + 10, 160);
  for (const [label, value] of rows) {
    const y = doc.y;
    doc.font('thuong').fontSize(10).fill('#66707a').text(label!, 34, y, { width: 90 });
    doc.fill(INK).text(value!, 126, y, { width: width - 290 });
    doc.y = Math.max(doc.y, y + 14) + 3;
  }
  doc.image(qr, width - 150, 108, { width: 116 });

  doc.y = Math.max(doc.y + 14, 270);
  doc.font('dam').fontSize(12).text('Danh sách khách', 34, doc.y);
  doc.moveDown(0.4);
  booking.passengers.forEach((person, index) => {
    const y = doc.y;
    doc.font('thuong').fontSize(10).fill(INK).text(`${index + 1}. ${person.name}`, 34, y, { width: 200 });
    doc.fill('#66707a').text(KINDS[person.kind as Kind], 240, y);
    doc.y = y + 17;
  });
  doc.fontSize(9).fill('#66707a').text('Mang theo căn cước bản gốc. Có mặt ở điểm đón trước giờ khởi hành 30 phút.', 34, doc.y + 12, { width: width - 68 });
  doc.end();
  return done;
}
