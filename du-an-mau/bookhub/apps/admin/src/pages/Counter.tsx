import { DeleteOutlined } from '@ant-design/icons';
import { formatVnd, priceCart, priceNow } from '@bookhub/shared';
import { Button, Card, Col, Descriptions, Empty, Input, InputNumber, Result, Row, Table } from 'antd';
import { useState } from 'react';
import { BookPicker } from '../components/BookPicker';
import { PageTitle } from '../components/PageTitle';
import { send } from '../lib/api';
import { useSave } from '../lib/hooks';
import type { BookRow } from '../lib/types';

interface Line {
  book: BookRow;
  quantity: number;
}

interface Receipt {
  code: string;
  total: number;
  member: string | null;
}

/** Bán tại quầy: quét sách, nhập tiền khách đưa, thu tiền. */
export function Counter() {
  const [lines, setLines] = useState<Line[]>([]);
  const [phone, setPhone] = useState('');
  const [cash, setCash] = useState<number | null>(null);
  const [receipt, setReceipt] = useState<Receipt>();
  const { subtotal } = priceCart(lines.map(({ book, quantity }) => ({ price: priceNow(book).price, quantity })));
  const sell = useSave(() => send<Receipt>('post', '/admin/orders/counter', { lines: lines.map(({ book, quantity }) => ({ isbn: book.isbn, quantity })), phone: phone || undefined }), {
    success: 'Đã thu tiền',
    refresh: ['orders', 'books', 'dashboard'],
    onDone: (output) => setReceipt(output),
  });
  const pick = (book: BookRow) =>
    setLines((current) => {
      const existing = current.find((line) => line.book.id === book.id);
      return existing ? current.map((line) => (line === existing ? { ...line, quantity: Math.min(line.quantity + 1, book.stock) } : line)) : [...current, { book, quantity: 1 }];
    });
  const setQuantity = (id: string, quantity: number) => setLines((current) => current.map((line) => (line.book.id === id ? { ...line, quantity } : line)));
  const restart = () => {
    setLines([]);
    setPhone('');
    setCash(null);
    setReceipt(undefined);
  };
  if (receipt)
    return (
      <Result
        status="success"
        title={`Đơn ${receipt.code}: ${formatVnd(receipt.total)}`}
        subTitle={[cash !== null && cash >= receipt.total && `Trả lại khách ${formatVnd(cash - receipt.total)}.`, receipt.member && `Đã cộng điểm cho ${receipt.member}.`].filter(Boolean).join(' ')}
        extra={<Button type="primary" autoFocus onClick={restart}>Bán đơn mới</Button>}
      />
    );
  return (
    <>
      <PageTitle title="Bán tại quầy" />
      <Row gutter={24}>
        <Col xs={24} xl={16}>
          <BookPicker onPick={pick} autoFocus />
          <Table
            style={{ marginTop: 16 }}
            rowKey={({ book }) => book.id}
            dataSource={lines}
            pagination={false}
            locale={{ emptyText: <Empty description="Chưa có sách nào" /> }}
            columns={[
              { title: 'Sách', render: (_, { book }) => book.title },
              { title: 'Giá', align: 'right', render: (_, { book }) => formatVnd(priceNow(book).price) },
              { title: 'Số lượng', render: (_, { book, quantity }) => <InputNumber min={1} max={book.stock} value={quantity} onChange={(value) => setQuantity(book.id, value ?? 1)} aria-label={`Số lượng ${book.title}`} /> },
              { title: 'Thành tiền', align: 'right', render: (_, { book, quantity }) => formatVnd(priceNow(book).price * quantity) },
              { title: '', render: (_, { book }) => <Button type="text" icon={<DeleteOutlined />} aria-label={`Bỏ ${book.title}`} onClick={() => setLines((current) => current.filter((line) => line.book.id !== book.id))} /> },
            ]}
          />
        </Col>
        <Col xs={24} xl={8}>
          <Card>
            <Descriptions column={1}>
              <Descriptions.Item label="Tổng tiền"><strong style={{ fontSize: 24 }}>{formatVnd(subtotal)}</strong></Descriptions.Item>
            </Descriptions>
            <label>Số điện thoại thành viên (nếu có)<Input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" style={{ margin: '4px 0 16px' }} /></label>
            <label>Tiền khách đưa<InputNumber<number> value={cash} onChange={setCash} min={0} step={10_000} addonAfter="đ" style={{ width: '100%', margin: '4px 0 8px' }} /></label>
            <p>{cash !== null && cash >= subtotal && subtotal > 0 ? `Trả lại ${formatVnd(cash - subtotal)}` : '\u00a0'}</p>
            <Button type="primary" size="large" block disabled={!lines.length || (cash !== null && cash < subtotal)} loading={sell.isPending} onClick={() => sell.mutate(undefined)}>Thu tiền</Button>
          </Card>
        </Col>
      </Row>
    </>
  );
}
