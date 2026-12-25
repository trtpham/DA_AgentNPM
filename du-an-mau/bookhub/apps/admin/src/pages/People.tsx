import { PlusOutlined } from '@ant-design/icons';
import { READING_STATUS, formatAddress, tierFor } from '@bookhub/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Button, Descriptions, Drawer, Flex, Form, Input, Modal, Rate, Select, Skeleton, Switch, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { StatusTag } from '../components/StatusTag';
import { get, send, session } from '../lib/api';
import { formatTime, formatVnd } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import { useFind } from '../lib/useFind';
import type { Paged, Person, PersonDetail } from '../lib/types';

const ROLES = [{ value: 'CUSTOMER', label: 'Khách hàng' }, { value: 'STAFF', label: 'Nhân viên' }, { value: 'ADMIN', label: 'Quản trị' }];

export function People() {
  const [role, setRole] = useState<string>();
  const [opened, setOpened] = useState<string>();
  const [creating, setCreating] = useState(false);
  const paging = usePage();
  const { q, field } = useFind(paging.reset);
  const { data, isFetching } = useQuery({ queryKey: ['people', q, role, paging.page], queryFn: () => get<Paged<Person>>('/admin/people', { q: q || undefined, role, page: paging.page, size: paging.size }), placeholderData: keepPreviousData });
  const save = useSave(({ id, ...change }: { id: string; role?: string; disabled?: boolean }) => send('patch', `/admin/people/${id}`, change), { success: 'Đã cập nhật tài khoản', refresh: ['people', 'audit'] });
  const isSelf = (person: Person) => person.id === session.user?.id;
  return (
    <>
      <PageTitle title="Người dùng">
        <Input.Search allowClear placeholder="Tên hoặc email" {...field} style={{ width: 240 }} />
        <Select allowClear placeholder="Mọi vai trò" options={ROLES} value={role} onChange={(value) => { setRole(value); paging.reset(); }} style={{ width: 150 }} />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>Thêm nhân viên</Button>
      </PageTitle>
      <Table
        rowKey="id"
        loading={isFetching && !data}
        dataSource={data?.items}
        pagination={paging.pagination(data?.total)}
        columns={[
          { title: 'Tên', render: (_, person) => <><Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => setOpened(person.id)}>{person.name}</Button><br /><Typography.Text type="secondary">{person.email}</Typography.Text></> },
          { title: 'Tham gia', dataIndex: 'createdAt', render: formatTime },
          { title: 'Số đơn', dataIndex: ['_count', 'orders'], align: 'right' },
          { title: 'Điểm', dataIndex: 'points', align: 'right' },
          { title: 'Vai trò', render: (_, person) => <Select size="small" value={person.role} options={ROLES} disabled={isSelf(person)} onChange={(value) => save.mutate({ id: person.id, role: value })} style={{ width: 130 }} aria-label={`Vai trò của ${person.name}`} /> },
          { title: 'Được đăng nhập', render: (_, person) => <Switch size="small" checked={!person.disabled} disabled={isSelf(person)} onChange={(checked) => save.mutate({ id: person.id, disabled: !checked })} aria-label={`Cho ${person.name} đăng nhập`} /> },
        ]}
      />
      <PersonDrawer id={opened} onClose={() => setOpened(undefined)} />
      <StaffForm open={creating} onClose={() => setCreating(false)} />
    </>
  );
}

function PersonDrawer({ id, onClose }: { id?: string; onClose(): void }) {
  const { data } = useQuery({ queryKey: ['people', id], queryFn: () => get<PersonDetail>(`/admin/people/${id}`), enabled: Boolean(id) });
  return (
    <Drawer open={Boolean(id)} onClose={onClose} width={620} title={data?.name ?? 'Người dùng'}>
      {!data ? <Skeleton active /> : (
        <Flex vertical gap="large">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Email">{data.email} <Tag style={{ marginLeft: 8 }} color={data.verifiedAt ? 'green' : 'default'}>{data.verifiedAt ? 'Đã xác minh' : 'Chưa xác minh'}</Tag></Descriptions.Item>
            <Descriptions.Item label="Điện thoại">{data.phone ?? 'Chưa có'}</Descriptions.Item>
            <Descriptions.Item label="Hạng">{tierFor(data.spent)!.name}, {data.points} điểm</Descriptions.Item>
            <Descriptions.Item label="Đã mua trong 12 tháng">{formatVnd(data.spent)}</Descriptions.Item>
            <Descriptions.Item label="Hoạt động">{data._count.orders} đơn, {data._count.wishlist} sách yêu thích, {data._count.questions} câu hỏi, {data._count.seats} sự kiện</Descriptions.Item>
            {data.follows.length > 0 && <Descriptions.Item label="Theo dõi">{data.follows.map((follow) => follow.author).join(', ')}</Descriptions.Item>}
            {data.addresses.map((address) => <Descriptions.Item key={address.id} label="Địa chỉ">{formatAddress(address)}</Descriptions.Item>)}
          </Descriptions>
          <Table size="small" rowKey="id" pagination={{ pageSize: 8, hideOnSinglePage: true }} dataSource={data.orders} locale={{ emptyText: 'Chưa có đơn hàng' }} columns={[{ title: 'Đơn', dataIndex: 'code' }, { title: 'Ngày', dataIndex: 'createdAt', render: formatTime }, { title: 'Tổng', dataIndex: 'total', align: 'right', render: formatVnd }, { title: 'Trạng thái', dataIndex: 'status', render: (status: string) => <StatusTag status={status} /> }]} />
          {data.readings.length > 0 && <div><strong>Tủ sách</strong><Flex wrap gap="small" style={{ marginTop: 8 }}>{data.readings.map(({ status, book }) => <Tag key={book.id} color={status === 'reading' ? 'gold' : status === 'done' ? 'green' : 'default'}>{book.title}: {READING_STATUS[status].toLowerCase()}</Tag>)}</Flex></div>}
          {data.reviews.map((review) => <div key={review.id}><strong>{review.book.title}</strong> <Rate disabled value={review.rating} style={{ fontSize: 12 }} /><br />{review.comment}</div>)}
        </Flex>
      )}
    </Drawer>
  );
}

function StaffForm({ open, onClose }: { open: boolean; onClose(): void }) {
  const [form] = Form.useForm<{ name: string; email: string; role: string; password: string }>();
  const save = useSave((input: { name: string; email: string; role: string; password: string }) => send('post', '/admin/people', input), { success: 'Đã tạo tài khoản', refresh: ['people'], onDone: () => { form.resetFields(); onClose(); } });
  return (
    <Modal open={open} title="Thêm nhân viên" okText="Tạo tài khoản" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit}>
      <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ role: 'STAFF' }}>
        <Form.Item label="Họ tên" name="name" rules={[{ required: true, min: 2, message: 'Nhập họ tên' }]}><Input /></Form.Item>
        <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ' }]}><Input /></Form.Item>
        <Form.Item label="Vai trò" name="role"><Select options={ROLES.slice(1)} /></Form.Item>
        <Form.Item label="Mật khẩu ban đầu" name="password" extra="Nhân viên đổi lại ở mục Cài đặt" rules={[{ required: true, min: 8, message: 'Cần ít nhất 8 ký tự' }]}><Input.Password autoComplete="new-password" /></Form.Item>
      </Form>
    </Modal>
  );
}
