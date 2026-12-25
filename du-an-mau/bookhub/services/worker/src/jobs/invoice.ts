import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { formatAddress, formatVnd } from '@bookhub/shared';
import puppeteer, { type Browser } from 'puppeteer';
import { api } from '../api';

export interface InvoiceOrder {
  id: string;
  code: string;
  createdAt: string;
  payment: string;
  subtotal: number;
  discount: number;
  pointsDiscount: number;
  shipping: number;
  total: number;
  address: { recipient: string; phone: string; province: string; ward: string; street: string };
  lines: { title: string; quantity: number; price: number }[];
  user: { name: string; email: string };
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]!);

export function invoiceHtml(order: InvoiceOrder) {
  const rows = order.lines
    .map((line) => `<tr><td>${escape(line.title)}</td><td class="n">${line.quantity}</td><td class="n">${formatVnd(line.price)}</td><td class="n">${formatVnd(line.price * line.quantity)}</td></tr>`)
    .join('');
  const gross = order.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const sums = [
    ['Tiền sách', gross],
    ['Giảm mua nhiều', order.subtotal - gross],
    ['Giảm giá', -order.discount],
    ['Đổi điểm', -order.pointsDiscount],
    ['Phí giao hàng', order.shipping],
  ]
    .filter(([, value]) => value !== 0)
    .map(([label, value]) => `<tr><td colspan="3">${label}</td><td class="n">${formatVnd(value as number)}</td></tr>`)
    .join('');
  return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><style>
  body { font: 12px Vollkorn, 'DejaVu Sans', sans-serif; color: #1c1917; margin: 0; }
  header { display: flex; justify-content: space-between; border-bottom: 2px solid #9a3412; padding-bottom: 12px; }
  h1 { font-family: 'Yanone Kaffeesatz'; font-size: 28px; margin: 0; color: #9a3412; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { text-align: left; padding: 7px 4px; border-bottom: 1px solid #e7e5e4; }
  .n { text-align: right; white-space: nowrap; }
  tfoot td { border: 0; padding: 4px; } tfoot tr:last-child td { font-weight: 700; font-size: 14px; border-top: 2px solid #1c1917; }
</style></head><body>
  <header><h1>BookHub</h1><div class="n"><strong>Hóa đơn ${escape(order.code)}</strong><br>${new Date(order.createdAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</div></header>
  <p><strong>${escape(order.address.recipient)}</strong> · ${escape(order.address.phone)}<br>${escape(formatAddress(order.address))}</p>
  <p>Thanh toán: ${({ card: 'Thẻ', cod: 'Tiền mặt khi nhận hàng', counter: 'Tại quầy' } as Record<string, string>)[order.payment]}</p>
  <table><thead><tr><th>Sách</th><th class="n">SL</th><th class="n">Đơn giá</th><th class="n">Thành tiền</th></tr></thead>
  <tbody>${rows}</tbody><tfoot>${sums}<tr><td colspan="3">Tổng cộng</td><td class="n">${formatVnd(order.total)}</td></tr></tfoot></table>
</body></html>`;
}

let browser: Promise<Browser> | undefined;
const getBrowser = () => (browser ??= puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] }));

export async function closeBrowser() {
  await (await browser)?.close();
  browser = undefined;
}

export async function renderInvoice(orderId: string, storage: string) {
  const order = await api<InvoiceOrder>(`/orders/${encodeURIComponent(orderId)}`);
  const page = await (await getBrowser()).newPage();
  try {
    await page.setJavaScriptEnabled(false);
    await page.setContent(invoiceHtml(order), { waitUntil: 'domcontentloaded' });
    const pdf = await page.pdf({ format: 'A5', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
    await mkdir(join(storage, 'invoices'), { recursive: true });
    await writeFile(join(storage, 'invoices', `${order.id}.pdf`), pdf);
  } finally {
    await page.close();
  }
  await api(`/orders/${encodeURIComponent(orderId)}/invoice-ready`, {});
  return order.code;
}
