import { STATUS_LABELS, formatVnd } from '@bookhub/shared';
import nodemailer from 'nodemailer';

const transport = nodemailer.createTransport(process.env.SMTP_URL ?? 'smtp://mail:1025');

type Data = Record<string, string | number>;

const TEMPLATES: Record<string, (data: Data) => { subject: string; text: string }> = {
  'order-created': ({ name, code, total }) => ({
    subject: `Đã nhận đơn ${code}`,
    text: `Chào ${name},\n\nBookHub đã nhận đơn ${code}, tổng tiền ${formatVnd(Number(total))}. Chúng tôi sẽ báo khi đơn được giao đi.\n\nBookHub`,
  }),
  'order-status': ({ name, code, status }) => ({
    subject: `Đơn ${code}: ${(STATUS_LABELS as Record<string, string>)[String(status)] ?? status}`,
    text: `Chào ${name},\n\nĐơn ${code} vừa chuyển sang trạng thái "${(STATUS_LABELS as Record<string, string>)[String(status)] ?? status}".\n\nBookHub`,
  }),
  'return-approved': ({ name, code, amount }) => ({
    subject: `Đã duyệt trả hàng ${code}`,
    text: `Chào ${name},\n\nYêu cầu trả hàng của đơn ${code} đã được duyệt. Số tiền hoàn: ${formatVnd(Number(amount))}.\n\nBookHub`,
  }),
  'verify-email': ({ name, link }) => ({
    subject: 'Xác minh email của bạn',
    text: `Chào ${name},\n\nMở liên kết sau trong vòng 3 ngày để xác minh email:\n${link}\n\nBookHub`,
  }),
  'reset-password': ({ name, link }) => ({
    subject: 'Đặt lại mật khẩu BookHub',
    text: `Chào ${name},\n\nMở liên kết sau trong vòng 1 giờ để đặt mật khẩu mới:\n${link}\n\nNếu bạn không yêu cầu, hãy bỏ qua thư này. Mật khẩu hiện tại vẫn giữ nguyên.\n\nBookHub`,
  }),
  newsletter: ({ link }) => ({
    subject: 'Đã đăng ký bản tin BookHub',
    text: `Cảm ơn bạn đã đăng ký. Mỗi tháng chúng tôi gửi một thư về sách mới và khuyến mãi.\n\nHủy đăng ký bất cứ lúc nào: ${link}\n\nBookHub`,
  }),
  'back-in-stock': ({ name, title, slug }) => ({
    subject: `"${title}" đã có hàng`,
    text: `Chào ${name},\n\nCuốn "${title}" bạn chờ đã có hàng trở lại:\n${process.env.PUBLIC_URL ?? 'http://localhost:8080'}/sach/${slug}\n\nBookHub`,
  }),
  'price-drop': ({ name, title, slug, price, saved }) => ({
    subject: `"${title}" vừa giảm giá`,
    text: `Chào ${name},\n\nCuốn "${title}" bạn lưu đang bán ${formatVnd(Number(price))}, thấp hơn lúc bạn lưu ${formatVnd(Number(saved) - Number(price))}:\n${process.env.PUBLIC_URL ?? 'http://localhost:8080'}/sach/${slug}\n\nBookHub`,
  }),
  'contact-reply': ({ name, topic, reply }) => ({
    subject: `Trả lời thư của bạn về "${topic}"`,
    text: `Chào ${name},\n\n${reply}\n\nBookHub`,
  }),
  'return-rejected': ({ name, code }) => ({
    subject: `Yêu cầu trả hàng ${code} chưa được duyệt`,
    text: `Chào ${name},\n\nYêu cầu trả hàng của đơn ${code} không đủ điều kiện. Trả lời email này nếu bạn cần giải thích thêm.\n\nBookHub`,
  }),
};

export async function sendMail({ template, to, data }: { template: string; to: string; data: Data }) {
  const render = TEMPLATES[template];
  if (!render) throw new Error(`Không có mẫu thư ${template}`);
  await transport.sendMail({ from: '"BookHub" <no-reply@bookhub.example>', to, ...render(data) });
}
