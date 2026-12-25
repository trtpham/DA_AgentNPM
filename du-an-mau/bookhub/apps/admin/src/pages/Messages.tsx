import { useQuery } from '@tanstack/react-query';
import { NotificationOutlined } from '@ant-design/icons';
import { can } from '@bookhub/shared';
import { Button, Card, Empty, Flex, Form, Input, Modal, Pagination, Segmented, Select, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send, session } from '../lib/api';
import { formatTime } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import type { MessageRow, Paged } from '../lib/types';

type View = 'open' | 'done' | 'subscribers';

export function Messages() {
  const [view, setView] = useState<View>('open');
  const [sending, setSending] = useState(false);
  const paging = usePage(10);
  const { data } = useQuery({ queryKey: ['messages', view, paging.page], queryFn: () => get<Paged<MessageRow>>('/admin/site/messages', { open: view === 'open', page: paging.page, size: paging.size }), enabled: view !== 'subscribers' });
  return (
    <>
      <PageTitle title="Hộp thư">
        <Segmented<View> value={view} onChange={(value) => { setView(value); paging.reset(); }} options={[{ value: 'open', label: 'Chờ trả lời' }, { value: 'done', label: 'Đã trả lời' }, { value: 'subscribers', label: 'Người nhận bản tin' }]} />
        {can(session.user!.role, 'shop:configure') && <Button type="primary" icon={<NotificationOutlined />} onClick={() => setSending(true)}>Gửi thông báo</Button>}
      </PageTitle>
      <Broadcast open={sending} onClose={() => setSending(false)} />
      {view === 'subscribers' ? <Subscribers /> : (
        <>
          {data?.total === 0 && <Empty description="Không có thư nào" />}
          <Flex vertical gap="middle">{data?.items.map((message) => <Message key={message.id} message={message} />)}</Flex>
          <Flex justify="end" style={{ marginTop: 16 }}><Pagination {...paging.pagination(data?.total)} hideOnSinglePage /></Flex>
        </>
      )}
    </>
  );
}

function Message({ message }: { message: MessageRow }) {
  const [reply, setReply] = useState('');
  const answer = useSave(() => send('post', `/admin/site/messages/${message.id}/reply`, { reply }), { success: 'Đã gửi câu trả lời qua email', refresh: ['messages'] });
  return (
    <Card size="small" title={<>{message.name} <Typography.Text type="secondary">{message.email}</Typography.Text></>} extra={<Tag>{message.topic}</Tag>}>
      <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>{message.body}</Typography.Paragraph>
      <Typography.Text type="secondary">Gửi lúc {formatTime(message.createdAt)}</Typography.Text>
      {message.reply ? (
        <Typography.Paragraph style={{ margin: '12px 0 0', padding: 12, background: '#eef2f3', whiteSpace: 'pre-wrap' }}>{message.reply}<br /><Typography.Text type="secondary">{message.repliedBy}, {formatTime(message.repliedAt!)}</Typography.Text></Typography.Paragraph>
      ) : (
        <Flex gap="small" align="end" style={{ marginTop: 12 }}>
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 8 }} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Viết câu trả lời" aria-label={`Trả lời ${message.name}`} />
          <Button type="primary" disabled={reply.trim().length < 5} loading={answer.isPending} onClick={() => answer.mutate(undefined)}>Gửi</Button>
        </Flex>
      )}
    </Card>
  );
}

interface Notice {
  title: string;
  body: string;
  link: string;
  to: 'all' | 'buyers' | 'subscribers';
}

/** Một thông báo tới nhiều khách; khách đang mở web thấy ngay. */
function Broadcast({ open, onClose }: { open: boolean; onClose(): void }) {
  const [form] = Form.useForm<Notice>();
  const save = useSave((input: Notice) => send<{ count: number }>('post', '/admin/site/broadcast', input), { success: ({ count }) => `Đã gửi tới ${count} khách`, refresh: ['audit'], onDone: () => { form.resetFields(); onClose(); } });
  return (
    <Modal open={open} title="Gửi thông báo cho khách" okText="Gửi ngay" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit}>
      <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ to: 'all', link: '' }}>
        <Form.Item label="Gửi tới" name="to"><Select options={[{ value: 'all', label: 'Mọi khách có tài khoản' }, { value: 'buyers', label: 'Khách đã nhận ít nhất một đơn' }, { value: 'subscribers', label: 'Khách có tài khoản và nhận bản tin' }]} /></Form.Item>
        <Form.Item label="Tiêu đề" name="title" rules={[{ required: true, min: 5, message: 'Tiêu đề cần ít nhất 5 ký tự' }]}><Input maxLength={120} /></Form.Item>
        <Form.Item label="Nội dung" name="body" rules={[{ required: true, min: 5, message: 'Nội dung cần ít nhất 5 ký tự' }]}><Input.TextArea rows={3} maxLength={500} showCount /></Form.Item>
        <Form.Item label="Mở trang" name="link" extra="Ví dụ /su-kien, để trống nếu không cần"><Input placeholder="/khuyen-mai" /></Form.Item>
      </Form>
    </Modal>
  );
}

function Subscribers() {
  const { data, isLoading } = useQuery({ queryKey: ['subscribers'], queryFn: () => get<{ email: string; createdAt: string }[]>('/admin/site/subscribers') });
  return <Table rowKey="email" loading={isLoading} dataSource={data} pagination={{ pageSize: 15, showSizeChanger: false }} columns={[{ title: 'Email', dataIndex: 'email' }, { title: 'Đăng ký lúc', dataIndex: 'createdAt', render: formatTime }]} />;
}
