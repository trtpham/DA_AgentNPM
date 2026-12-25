import { formatVnd, priceCart, priceNow } from '../../../node_modules/@bookhub/shared/src/index.js';

const $ = (selector) => document.querySelector(selector);
const lines = new Map();

const total = () => (lines.size ? priceCart([...lines.values()].map(({ book, quantity }) => ({ price: priceNow(book).price, quantity }))).subtotal : 0);

function element(tag, properties = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

function drawTotals() {
  const amount = total();
  const cash = $('#cash').valueAsNumber;
  $('#total').textContent = formatVnd(amount);
  $('#change').textContent = cash >= amount && amount > 0 ? `Trả lại ${formatVnd(cash - amount)}` : '';
  $('#pay').disabled = !lines.size || cash < amount;
}

function draw() {
  $('#lines').replaceChildren(
    ...[...lines.values()].map((line) => {
      const price = priceNow(line.book).price;
      const quantity = element('input', { type: 'number', min: 1, max: 50, value: line.quantity, ariaLabel: `Số lượng ${line.book.title}` });
      const sum = element('td', { textContent: formatVnd(price * line.quantity) });
      quantity.addEventListener('input', () => {
        line.quantity = Math.max(1, Math.min(50, quantity.valueAsNumber || 1));
        sum.textContent = formatVnd(price * line.quantity);
        drawTotals();
      });
      const remove = element('button', { type: 'button', textContent: 'Bỏ' });
      remove.addEventListener('click', () => {
        lines.delete(line.book.isbn);
        draw();
      });
      return element('tr', {}, element('td', { textContent: line.book.title }), element('td', { textContent: formatVnd(price) }), element('td', {}, quantity), sum, element('td', {}, remove));
    }),
  );
  drawTotals();
}

function add(book) {
  const line = lines.get(book.isbn);
  lines.set(book.isbn, { book, quantity: (line?.quantity ?? 0) + 1 });
  $('#search').value = '';
  $('#found').replaceChildren();
  draw();
}

async function search(query, pickSingle) {
  const books = query.trim().length < 2 ? [] : await window.pos.findBooks(query);
  if (pickSingle && books.length === 1) return add(books[0]);
  $('#found').replaceChildren(
    ...books.map((book) => {
      const button = element('button', { type: 'button', textContent: `${book.title} · ${book.author} · ${formatVnd(priceNow(book).price)}` });
      button.addEventListener('click', () => add(book));
      return element('li', {}, button);
    }),
  );
}

$('#login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    $('#cashier').textContent = await window.pos.login(Object.fromEntries(new FormData(form)));
    form.hidden = true;
    $('main').hidden = false;
    $('#search').focus();
  } catch (error) {
    form.querySelector('[role=alert]').textContent = error.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
  }
});
$('#search').addEventListener('input', (event) => search(event.target.value, false));
$('#search').addEventListener('keydown', (event) => event.key === 'Enter' && search(event.target.value, true));
$('#cash').addEventListener('input', drawTotals);
$('#pay').addEventListener('click', async () => {
  await window.pos.saveOrder({ lines: [...lines].map(([isbn, { quantity }]) => ({ isbn, quantity })), phone: $('#phone').value.trim() || undefined });
  lines.clear();
  $('#phone').value = '';
  $('#cash').value = '';
  draw();
  $('#search').focus();
});
window.pos.onBarcode((code) => search(code, true));
window.pos.onStatus(({ online, waiting, rejected }) => {
  $('#status').textContent = [online ? 'Đã nối máy chủ' : 'Mất mạng, đơn được lưu trên máy', waiting && `${waiting} đơn chờ gửi`, rejected && `${rejected} đơn bị từ chối`].filter(Boolean).join(' · ');
});
