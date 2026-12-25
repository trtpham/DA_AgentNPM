import { useQuery } from '@tanstack/react-query';
import { Button, Drawer, Flex, Form, Input, InputNumber, Modal, Select, Statistic, Table, Tag } from 'antd';
import { useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime, formatVnd } from '../lib/format';
import { useSave } from '../lib/hooks';
import type { BookRow, Paged, ReorderRow, StockMove } from '../lib/types';

type Target = Pick<ReorderRow, 'id' | 'title' | 'stock' | 'cost'> & { quantity?: number };
const REFRESH = ['reorder', 'moves', 'books', 'dashboard'];

export function Inventory() {
  const [receiving, setReceiving] = useState<Target>();
  const [adjusting, setAdjusting] = useState<Target>();
  const [history, setHistory] = useState<Target>();
  const [q, setQ] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['reorder'], queryFn: () => get<{ rows: ReorderRow[]; budget: number }>('/admin/inventory/reorder') });
  const found = useQuery({ queryKey: ['books', 'stock', q], queryFn: () => get<Paged<BookRow>>('/admin/books', { q, size: 8 }), enabled: q.length >= 2 });
  const actions = (row: Target) => (
    <Flex gap="small" justify="end">
      <Button size="small" type="primary" onClick={() => setReceiving(row)}>Nhập hàng</Button>
      <Button size="small" onClick={() => setAdjusting(row)}>Kiểm kê</Button>
      <Button size="small" onClick={() => setHistory(row)}>Lịch sử</Button>
    </Flex>
  );
  return (
    <>
      <PageTitle title="Tồn kho">
        <Select
          showSearch
          filterOption={false}
          value={null}
          placeholder="Tìm sách để kiểm kê"
          onSearch={setQ}
          onChange={(id: string) => setAdjusting(found.data?.items.find((book) => book.id === id))}
          options={found.data?.items.map((book) => ({ value: book.id, label: `${book.title} (còn ${book.stock})` }))}
          notFoundContent={q.length < 2 ? 'Gõ ít nhất 2 chữ' : 'Không thấy sách'}
          style={{ width: 300 }}
        />
      </PageTitle>
      <Flex gap={48} style={{ marginBottom: 20 }}>
        <Statistic title="Đầu sách cần nhập" value={data?.rows.length ?? 0} />
        <Statistic title="Tiền nhập dự kiến" value={formatVnd(data?.budget ?? 0)} />
      </Flex>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.rows}
        locale={{ emptyText: 'Kho đủ hàng, chưa cần nhập thêm' }}
        pagination={{ pageSize: 12, showSizeChanger: false }}
        columns={[
          { title: 'Sách', dataIndex: 'title' },
          { title: 'Tồn', dataIndex: 'stock', align: 'right' },
          { title: 'Bán 30 ngày', dataIndex: 'soldLast30Days', align: 'right' },
          { title: 'Mức đặt lại', dataIndex: 'reorderPoint', align: 'right' },
          { title: 'Còn đủ bán', dataIndex: 'daysLeft', render: (days: number | null) => (days === null ? null : <Tag color={days <= 3 ? 'red' : 'orange'}>{days} ngày</Tag>) },
          { title: 'Nên nhập', dataIndex: 'quantity', align: 'right', render: (value: number) => <strong>{value}</strong> },
          { title: '', render: (_, row) => actions(row) },
        ]}
      />
      <ReceiveForm target={receiving} onClose={() => setReceiving(undefined)} />
      <AdjustForm target={adjusting} onClose={() => setAdjusting(undefined)} />
      <History target={history} onClose={() => setHistory(undefined)} />
    </>
  );
}

function ReceiveForm({ target, onClose }: { target?: Target; onClose(): void }) {
  const [form] = Form.useForm<{ quantity: number; cost: number }>();
  const save = useSave((input: { quantity: number; cost: number }) => send<{ stock: number }>('post', `/admin/inventory/${target!.id}/receive`, input), { success: ({ stock }) => `Đã nhập hàng, tồn kho mới là ${stock}`, refresh: REFRESH, onDone: onClose });
  return (
    <Modal open={Boolean(target)} title={`Nhập hàng: ${target?.title ?? ''}`} okText="Nhập kho" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit} destroyOnClose>
      <Form form={form} layout="vertical" preserve={false} onFinish={save.mutate} initialValues={{ quantity: target?.quantity, cost: target?.cost }}>
        <Form.Item label="Số lượng" name="quantity" rules={[{ required: true, message: 'Nhập số lượng' }]}><InputNumber min={1} precision={0} style={{ width: '100%' }} /></Form.Item>
        <Form.Item label="Giá nhập mỗi cuốn" name="cost" extra="Giá vốn được tính lại theo bình quân gia quyền" rules={[{ required: true, message: 'Nhập giá' }]}><InputNumber min={0} step={1_000} precision={0} addonAfter="đ" style={{ width: '100%' }} /></Form.Item>
      </Form>
    </Modal>
  );
}

function AdjustForm({ target, onClose }: { target?: Target; onClose(): void }) {
  const [form] = Form.useForm<{ counted: number; reason: string }>();
  const save = useSave(({ counted, reason }: { counted: number; reason: string }) => send('post', `/admin/inventory/${target!.id}/adjust`, { quantity: counted - target!.stock, reason }), { success: 'Đã cập nhật tồn kho', refresh: REFRESH, onDone: onClose });
  return (
    <Modal open={Boolean(target)} title={`Kiểm kê: ${target?.title ?? ''}`} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit} destroyOnClose>
      <p>Hệ thống đang ghi {target?.stock} cuốn.</p>
      <Form form={form} layout="vertical" preserve={false} onFinish={save.mutate}>
        <Form.Item label="Số đếm được" name="counted" rules={[{ required: true, message: 'Nhập số đếm được' }, { validator: (_, value: number) => (value === target?.stock ? Promise.reject(new Error('Số này bằng tồn kho hiện tại')) : Promise.resolve()) }]}><InputNumber min={0} precision={0} style={{ width: '100%' }} /></Form.Item>
        <Form.Item label="Lý do chênh lệch" name="reason" rules={[{ required: true, min: 3, message: 'Nhập lý do' }]}><Input maxLength={120} /></Form.Item>
      </Form>
    </Modal>
  );
}

function History({ target, onClose }: { target?: Target; onClose(): void }) {
  const { data } = useQuery({ queryKey: ['moves', target?.id], queryFn: () => get<StockMove[]>(`/admin/inventory/${target!.id}/moves`), enabled: Boolean(target) });
  return (
    <Drawer open={Boolean(target)} onClose={onClose} width={560} title={`Lịch sử kho: ${target?.title ?? ''}`}>
      <Table
        size="small"
        rowKey="id"
        dataSource={data}
        pagination={{ pageSize: 15, showSizeChanger: false }}
        columns={[
          { title: 'Lúc', dataIndex: 'createdAt', render: formatTime },
          { title: 'Thay đổi', dataIndex: 'quantity', align: 'right', render: (value: number) => <Tag color={value > 0 ? 'green' : 'default'}>{value > 0 ? `+${value}` : value}</Tag> },
          { title: 'Lý do', dataIndex: 'reason' },
          { title: 'Người làm', dataIndex: 'actor' },
        ]}
      />
    </Drawer>
  );
}
