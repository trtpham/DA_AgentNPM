import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Flex, Form, Input, InputNumber, Modal, Popconfirm, Segmented, Select, Table, Tag } from 'antd';
import { useState } from 'react';
import { BookPicker } from '../components/BookPicker';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime, formatVnd } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import type { Paged, Purchase, ReorderRow } from '../lib/types';
import { useSuppliers } from './Suppliers';

const STATUS = { ordered: ['gold', 'Chờ hàng về'], received: ['green', 'Đã nhập kho'], cancelled: ['default', 'Đã hủy'] } as const;
const REFRESH = ['purchases', 'reorder', 'books', 'moves', 'dashboard', 'suppliers'];
const worth = (lines: { quantity: number; cost: number }[]) => lines.reduce((sum, line) => sum + line.quantity * line.cost, 0);

export function Purchases() {
  const [status, setStatus] = useState('');
  const [creating, setCreating] = useState(false);
  const paging = usePage();
  const { data, isLoading } = useQuery({ queryKey: ['purchases', status, paging.page], queryFn: () => get<Paged<Purchase>>('/admin/purchases', { status: status || undefined, page: paging.page, size: paging.size }) });
  const act = useSave(({ id, action }: { id: string; action: 'receive' | 'cancel' }) => send('post', `/admin/purchases/${id}/${action}`), { success: 'Đã cập nhật phiếu nhập', refresh: REFRESH });
  return (
    <>
      <PageTitle title="Phiếu nhập">
        <Segmented value={status} onChange={(value) => { setStatus(value); paging.reset(); }} options={[{ value: '', label: 'Tất cả' }, ...Object.entries(STATUS).map(([value, [, label]]) => ({ value, label }))]} />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>Lập phiếu</Button>
      </PageTitle>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items}
        pagination={paging.pagination(data?.total)}
        expandable={{
          expandedRowRender: (row) => (
            <Table
              size="small"
              rowKey="id"
              pagination={false}
              dataSource={row.lines}
              columns={[
                { title: 'Sách', dataIndex: ['book', 'title'] },
                { title: 'ISBN', dataIndex: ['book', 'isbn'] },
                { title: 'Số lượng', dataIndex: 'quantity', align: 'right' },
                { title: 'Giá nhập', dataIndex: 'cost', align: 'right', render: formatVnd },
                { title: 'Tồn hiện tại', dataIndex: ['book', 'stock'], align: 'right' },
              ]}
            />
          ),
        }}
        columns={[
          { title: 'Mã phiếu', dataIndex: 'code' },
          { title: 'Nhà cung cấp', dataIndex: ['supplier', 'name'] },
          { title: 'Lập lúc', dataIndex: 'createdAt', render: formatTime },
          { title: 'Số đầu sách', align: 'right', render: (_, row) => row.lines.length },
          { title: 'Giá trị', align: 'right', render: (_, row) => formatVnd(worth(row.lines)) },
          { title: 'Trạng thái', dataIndex: 'status', render: (value: Purchase['status']) => <Tag color={STATUS[value][0]}>{STATUS[value][1]}</Tag> },
          {
            title: '',
            render: (_, row) =>
              row.status === 'ordered' && (
                <Flex gap="small">
                  <Popconfirm title="Đã kiểm đủ hàng và cộng vào kho?" okText="Nhập kho" cancelText="Chưa" onConfirm={() => act.mutateAsync({ id: row.id, action: 'receive' })}><Button size="small" type="primary">Nhập kho</Button></Popconfirm>
                  <Popconfirm title="Hủy phiếu này?" okText="Hủy phiếu" cancelText="Giữ lại" onConfirm={() => act.mutateAsync({ id: row.id, action: 'cancel' })}><Button size="small">Hủy</Button></Popconfirm>
                </Flex>
              ),
          },
        ]}
      />
      {creating && <PurchaseForm onClose={() => setCreating(false)} />}
    </>
  );
}

interface Draft {
  bookId: string;
  title: string;
  quantity: number;
  cost: number;
}

function PurchaseForm({ onClose }: { onClose(): void }) {
  const [form] = Form.useForm<{ supplierId: string; note: string }>();
  const [lines, setLines] = useState<Draft[]>([]);
  const suppliers = useSuppliers();
  const reorder = useQuery({ queryKey: ['reorder'], queryFn: () => get<{ rows: ReorderRow[] }>('/admin/inventory/reorder') });
  const save = useSave((input: { supplierId: string; note?: string }) => send('post', '/admin/purchases', { ...input, note: input.note ?? '', lines: lines.map(({ bookId, quantity, cost }) => ({ bookId, quantity, cost })) }), { success: 'Đã lập phiếu nhập', refresh: REFRESH, onDone: onClose });
  const add = (draft: Draft) => setLines((current) => (current.some((line) => line.bookId === draft.bookId) ? current : [...current, draft]));
  const edit = (bookId: string, change: Partial<Draft>) => setLines((current) => current.map((line) => (line.bookId === bookId ? { ...line, ...change } : line)));
  return (
    <Modal open title="Lập phiếu nhập" width={820} okText={`Lập phiếu ${formatVnd(worth(lines))}`} cancelText="Hủy" okButtonProps={{ disabled: !lines.length }} confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit}>
      <Form form={form} layout="vertical" onFinish={save.mutate}>
        <Form.Item label="Nhà cung cấp" name="supplierId" rules={[{ required: true, message: 'Chọn nhà cung cấp' }]}><Select options={suppliers.data?.filter((item) => item.active).map((item) => ({ value: item.id, label: item.name }))} /></Form.Item>
        <Flex gap="small" style={{ marginBottom: 12 }}>
          <BookPicker onPick={(book) => add({ bookId: book.id, title: book.title, quantity: book.packSize, cost: book.cost })} placeholder="Thêm sách" />
          <Button disabled={!reorder.data?.rows.length} onClick={() => reorder.data!.rows.forEach((row) => add({ bookId: row.id, title: row.title, quantity: row.quantity, cost: row.cost }))}>Thêm {reorder.data?.rows.length ?? 0} cuốn cần nhập</Button>
        </Flex>
        <Table
          size="small"
          rowKey="bookId"
          dataSource={lines}
          pagination={false}
          scroll={{ y: 280 }}
          locale={{ emptyText: 'Chưa có sách trong phiếu' }}
          columns={[
            { title: 'Sách', dataIndex: 'title' },
            { title: 'Số lượng', width: 120, render: (_, line) => <InputNumber size="small" min={1} value={line.quantity} onChange={(value) => edit(line.bookId, { quantity: value ?? 1 })} aria-label={`Số lượng ${line.title}`} /> },
            { title: 'Giá nhập', width: 160, render: (_, line) => <InputNumber size="small" min={0} step={1_000} value={line.cost} onChange={(value) => edit(line.bookId, { cost: value ?? 0 })} aria-label={`Giá nhập ${line.title}`} /> },
            { title: '', width: 48, render: (_, line) => <Button size="small" type="text" icon={<DeleteOutlined />} aria-label={`Bỏ ${line.title}`} onClick={() => setLines((current) => current.filter((item) => item.bookId !== line.bookId))} /> },
          ]}
        />
        <Form.Item label="Ghi chú" name="note" style={{ marginTop: 16 }}><Input maxLength={300} /></Form.Item>
      </Form>
    </Modal>
  );
}
