import { formatAddress, formatVnd } from '@bookhub/shared';
import type { OrderDetail } from './types';

/** In phiếu đóng gói trong một khung ẩn. Nội dung đưa vào bằng textContent nên tên khách không thể chèn mã HTML. */
export function printSlip(order: OrderDetail) {
  const frame = Object.assign(document.createElement('iframe'), { style: 'position:fixed;width:0;height:0;border:0' });
  document.body.append(frame);
  const page = frame.contentDocument!;
  const add = (tag: string, text: string, parent: HTMLElement = page.body) => {
    const element = page.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  };
  add('style', 'body{font:14px sans-serif;margin:24px}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{border-bottom:1px solid #999;padding:6px;text-align:left}', page.head);
  add('h1', `Phiếu đóng gói ${order.code}`);
  add('p', `${order.address.recipient} · ${order.address.phone}`);
  add('p', formatAddress(order.address));
  const table = add('table', '');
  const head = add('tr', '', table);
  add('th', 'Sách', head);
  add('th', 'Số lượng', head);
  for (const line of order.lines) {
    const row = add('tr', '', table);
    add('td', line.title, row);
    add('td', String(line.quantity), row);
  }
  add('p', order.payment === 'cod' ? `Thu hộ: ${formatVnd(order.total)}` : 'Đã thanh toán, không thu tiền');
  if (order.gift) add('p', `Gói quà. Lời nhắn: ${order.giftNote || 'không có'}`);
  if (order.note) add('p', `Ghi chú: ${order.note}`);
  frame.contentWindow!.onafterprint = () => frame.remove();
  frame.contentWindow!.print();
}
