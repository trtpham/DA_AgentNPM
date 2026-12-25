import { stripAccents } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Form, Input, Modal, Table, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { useSave } from '../lib/hooks';
import type { AuthorRow } from '../lib/types';

const plain = (text: string) => stripAccents(text).toLowerCase();

/** Hồ sơ tác giả hiện ở trang sách và trang tác giả. */
export function Authors() {
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<AuthorRow>();
  const [form] = Form.useForm<Pick<AuthorRow, 'country' | 'life' | 'bio'>>();
  const { data, isLoading } = useQuery({ queryKey: ['authors'], queryFn: () => get<AuthorRow[]>('/admin/books/authors') });
  const save = useSave((input: Pick<AuthorRow, 'country' | 'life' | 'bio'>) => send('put', `/admin/books/authors/${encodeURIComponent(editing!.name)}`, input), { success: 'Đã lưu hồ sơ', refresh: ['authors'], onDone: () => setEditing(undefined) });
  useEffect(() => {
    if (editing) form.setFieldsValue(editing);
  }, [editing, form]);
  return (
    <>
      <PageTitle title="Tác giả"><Input.Search allowClear placeholder="Tên tác giả" onChange={(event) => setQ(event.target.value)} style={{ width: 240 }} /></PageTitle>
      <Table
        rowKey="name"
        loading={isLoading}
        dataSource={data?.filter((author) => plain(author.name).includes(plain(q.trim())))}
        pagination={{ pageSize: 12, showSizeChanger: false }}
        columns={[
          { title: 'Tác giả', render: (_, author) => <><Typography.Text strong>{author.name}</Typography.Text><br /><Typography.Text type="secondary">{[author.country, author.life].filter(Boolean).join(', ')}</Typography.Text></> },
          { title: 'Giới thiệu', width: '45%', render: (_, author) => (author.bio ? <Typography.Paragraph ellipsis={{ rows: 2 }} style={{ margin: 0 }}>{author.bio}</Typography.Paragraph> : <Tag color="orange">Chưa có</Tag>) },
          { title: 'Số sách', dataIndex: 'books', align: 'right', sorter: (a, b) => a.books - b.books },
          { title: 'Đã bán', dataIndex: 'sold', align: 'right', sorter: (a, b) => a.sold - b.sold },
          { title: 'Theo dõi', dataIndex: 'followers', align: 'right', sorter: (a, b) => a.followers - b.followers },
          { title: '', render: (_, author) => <Button size="small" onClick={() => setEditing(author)}>Sửa</Button> },
        ]}
      />
      <Modal open={Boolean(editing)} title={editing?.name} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={() => setEditing(undefined)} onOk={form.submit} forceRender>
        <Form form={form} layout="vertical" onFinish={save.mutate}>
          <Form.Item label="Quê hoặc quốc gia" name="country"><Input maxLength={60} /></Form.Item>
          <Form.Item label="Năm sinh, năm mất" name="life"><Input maxLength={60} placeholder="1920 – 2014" /></Form.Item>
          <Form.Item label="Giới thiệu" name="bio"><Input.TextArea rows={5} maxLength={1_500} showCount /></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
