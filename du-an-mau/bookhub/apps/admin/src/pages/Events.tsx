import { DownloadOutlined, PlusOutlined } from '@ant-design/icons';
import { localDay, toCsv } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Col, Drawer, Flex, Form, Input, InputNumber, Modal, Popconfirm, Progress, Row, Select, Switch, Table, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { BookPicker } from '../components/BookPicker';
import { Motif, artOptions } from '../components/Motif';
import { PageTitle } from '../components/PageTitle';
import { get, saveBlob, send } from '../lib/api';
import { formatTime } from '../lib/format';
import { useSave } from '../lib/hooks';
import type { EventRow, GuestRow } from '../lib/types';

const KINDS = ['Đọc chung', 'Trò chuyện', 'Cho bạn nhỏ', 'Câu lạc bộ', 'Đổi sách'];

export function Events() {
  const [editing, setEditing] = useState<EventRow | 'new'>();
  const [opened, setOpened] = useState<EventRow>();
  const { data, isLoading } = useQuery({ queryKey: ['events'], queryFn: () => get<EventRow[]>('/admin/events') });
  const remove = useSave((id: string) => send('delete', `/admin/events/${id}`), { success: 'Đã xóa sự kiện và báo cho người đã giữ chỗ', refresh: ['events'] });
  return (
    <>
      <PageTitle title="Sự kiện"><Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>Tạo sự kiện</Button></PageTitle>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        columns={[
          { title: '', width: 76, render: (_, event) => <Motif art={event.art} style={{ width: 54, height: 46, borderRadius: 6 }} /> },
          { title: 'Sự kiện', render: (_, event) => <><Typography.Text strong>{event.title}</Typography.Text><br /><Typography.Text type="secondary">{event.kind}. {event.place}</Typography.Text></> },
          { title: 'Bắt đầu', dataIndex: 'startsAt', render: (value: string) => <>{formatTime(value)}<br />{new Date(value) < new Date() ? <Tag>Đã xong</Tag> : <Tag color="blue">Sắp tới</Tag>}</> },
          { title: 'Chỗ', width: 190, render: (_, event) => <><Progress percent={Math.round((event.taken / event.seats) * 100)} size="small" strokeColor={event.taken >= event.seats ? '#b5412d' : '#1f4f4a'} showInfo={false} />{event.taken} / {event.seats}</> },
          { title: '', render: (_, event) => (event.published ? null : <Tag>Bản nháp</Tag>) },
          {
            title: '',
            render: (_, event) => (
              <Flex gap="small" justify="end">
                <Button size="small" onClick={() => setOpened(event)}>Người tới</Button>
                <Button size="small" onClick={() => setEditing(event)}>Sửa</Button>
                <Popconfirm title={event.taken && new Date(event.startsAt) > new Date() ? `Xóa và báo hủy cho người giữ ${event.taken} chỗ?` : 'Xóa sự kiện này?'} okText="Xóa" cancelText="Hủy" onConfirm={() => remove.mutateAsync(event.id)}><Button size="small" danger>Xóa</Button></Popconfirm>
              </Flex>
            ),
          },
        ]}
      />
      <Guests event={opened} onClose={() => setOpened(undefined)} />
      <Editor row={editing} onClose={() => setEditing(undefined)} />
    </>
  );
}

function Guests({ event, onClose }: { event?: EventRow; onClose(): void }) {
  const { data = [], isLoading } = useQuery({ queryKey: ['events', event?.id, 'guests'], queryFn: () => get<GuestRow[]>(`/admin/events/${event!.id}/guests`), enabled: Boolean(event) });
  const save = () => saveBlob(new Blob([`\uFEFF${toCsv([['Tên', 'Email', 'Điện thoại', 'Số người', 'Giữ lúc'], ...data.map((row) => [row.name, row.email, row.phone ?? '', row.guests, formatTime(row.createdAt)])])}`], { type: 'text/csv' }), `${event!.slug}.csv`);
  return (
    <Drawer open={Boolean(event)} onClose={onClose} width={620} title={event?.title} extra={<Button icon={<DownloadOutlined />} disabled={!data.length} onClick={save}>Tải danh sách</Button>}>
      <Typography.Paragraph>{data.length} tài khoản giữ {data.reduce((sum, row) => sum + row.guests, 0)} chỗ.</Typography.Paragraph>
      <Table size="small" rowKey="email" loading={isLoading} dataSource={data} pagination={{ pageSize: 12, hideOnSinglePage: true }} locale={{ emptyText: 'Chưa ai giữ chỗ' }} columns={[{ title: 'Tên', dataIndex: 'name' }, { title: 'Email', dataIndex: 'email' }, { title: 'Điện thoại', dataIndex: 'phone' }, { title: 'Số người', dataIndex: 'guests', align: 'right' }]} />
    </Drawer>
  );
}

interface Inputs extends Omit<EventRow, 'id' | 'slug' | 'taken' | 'book' | 'startsAt'> {
  day: string;
  time: string;
}

function Editor({ row, onClose }: { row?: EventRow | 'new'; onClose(): void }) {
  const [form] = Form.useForm<Inputs>();
  const [book, setBook] = useState<{ id: string; title: string } | null>(null);
  const current = row === 'new' ? undefined : row;
  const save = useSave(
    ({ day, time, ...input }: Inputs) => {
      const data = { ...input, bookId: book?.id ?? null, startsAt: `${day}T${time}:00+07:00` };
      return current ? send('put', `/admin/events/${current.id}`, data) : send('post', '/admin/events', data);
    },
    { success: 'Đã lưu sự kiện', refresh: ['events'], onDone: onClose },
  );
  useEffect(() => {
    if (!row) return;
    form.resetFields();
    setBook(current?.book ?? null);
    if (current) {
      const at = new Date(current.startsAt);
      form.setFieldsValue({ ...current, day: localDay(at), time: at.toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }) });
    }
  }, [row, current, form]);
  return (
    <Modal open={Boolean(row)} title={current ? 'Sửa sự kiện' : 'Tạo sự kiện'} width={760} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit} forceRender>
      {Boolean(current?.taken) && <Typography.Paragraph type="secondary">Đổi giờ hoặc địa điểm thì {current!.taken} chỗ đã giữ sẽ được báo tự động.</Typography.Paragraph>}
      <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ kind: KINDS[0], art: 'van-hoc-viet-nam', minutes: 90, seats: 30, time: '19:00', place: 'Tầng 2, nhà sách BookHub', published: true }}>
        <Row gutter={16}>
          <Col span={24}><Form.Item label="Tên sự kiện" name="title" rules={[{ required: true, min: 5, message: 'Nhập tên sự kiện' }]}><Input maxLength={140} /></Form.Item></Col>
          <Col span={8}><Form.Item label="Loại" name="kind"><Select options={KINDS.map((value) => ({ value, label: value }))} /></Form.Item></Col>
          <Col span={16}><Form.Item label="Địa điểm" name="place" rules={[{ required: true, message: 'Nhập địa điểm' }]}><Input maxLength={160} /></Form.Item></Col>
          <Col span={7}><Form.Item label="Ngày" name="day" rules={[{ required: true, message: 'Chọn ngày' }]}><Input type="date" /></Form.Item></Col>
          <Col span={5}><Form.Item label="Giờ" name="time" rules={[{ required: true, message: 'Chọn giờ' }]}><Input type="time" /></Form.Item></Col>
          <Col span={6}><Form.Item label="Kéo dài (phút)" name="minutes"><InputNumber min={15} max={600} step={15} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={6}><Form.Item label="Số chỗ" name="seats"><InputNumber min={1} max={2_000} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={24}><Form.Item label="Tóm tắt" name="excerpt" rules={[{ required: true, min: 10, message: 'Viết ít nhất 10 ký tự' }]}><Input.TextArea rows={2} maxLength={300} showCount /></Form.Item></Col>
          <Col span={24}><Form.Item label="Nội dung" name="body" extra="Để một dòng trống giữa hai đoạn" rules={[{ required: true, min: 20, message: 'Viết ít nhất 20 ký tự' }]}><Input.TextArea rows={6} /></Form.Item></Col>
          <Col span={8}><Form.Item label="Họa tiết" name="art"><Select options={artOptions} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Cuốn sách của buổi">{book ? <Tag closable onClose={() => setBook(null)} style={{ fontSize: 14, padding: '4px 10px' }}>{book.title}</Tag> : <BookPicker onPick={setBook} placeholder="Không bắt buộc" />}</Form.Item></Col>
          <Col span={4}><Form.Item label="Đang hiện" name="published" valuePropName="checked"><Switch /></Form.Item></Col>
        </Row>
      </Form>
    </Modal>
  );
}
