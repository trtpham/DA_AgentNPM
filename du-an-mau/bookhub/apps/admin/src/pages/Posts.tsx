import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Flex, Form, Input, Modal, Popconfirm, Switch, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime } from '../lib/format';
import { useSave } from '../lib/hooks';
import type { PostRow } from '../lib/types';

interface Inputs {
  title: string;
  excerpt: string;
  body: string;
  published: boolean;
}

export function Posts() {
  const [editing, setEditing] = useState<PostRow | 'new'>();
  const [form] = Form.useForm<Inputs>();
  const current = editing === 'new' ? undefined : editing;
  const { data, isLoading } = useQuery({ queryKey: ['posts'], queryFn: () => get<PostRow[]>('/admin/site/posts') });
  const save = useSave((input: Inputs) => (current ? send('patch', `/admin/site/posts/${current.id}`, input) : send('post', '/admin/site/posts', input)), { success: 'Đã lưu bài viết', refresh: ['posts'], onDone: () => setEditing(undefined) });
  const remove = useSave((id: string) => send('delete', `/admin/site/posts/${id}`), { success: 'Đã xóa bài viết', refresh: ['posts'] });
  useEffect(() => {
    if (!editing) return;
    form.resetFields();
    if (current) form.setFieldsValue({ ...current, published: Boolean(current.publishedAt) });
  }, [editing, current, form]);
  return (
    <>
      <PageTitle title="Tin tức"><Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>Viết bài</Button></PageTitle>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        columns={[
          { title: 'Tiêu đề', dataIndex: 'title' },
          { title: 'Người viết', dataIndex: 'author' },
          { title: 'Tạo lúc', dataIndex: 'createdAt', render: formatTime },
          { title: 'Trạng thái', dataIndex: 'publishedAt', render: (value: string | null) => <Tag color={value ? 'green' : 'default'}>{value ? 'Đang hiện' : 'Bản nháp'}</Tag> },
          {
            title: '',
            render: (_, post) => (
              <Flex gap="small" justify="end">
                {post.publishedAt && <Button size="small" href={`/tin-tuc/${post.slug}`} target="_blank">Xem</Button>}
                <Button size="small" onClick={() => setEditing(post)}>Sửa</Button>
                <Popconfirm title="Xóa hẳn bài viết này?" okText="Xóa" cancelText="Hủy" onConfirm={() => remove.mutateAsync(post.id)}><Button size="small" danger>Xóa</Button></Popconfirm>
              </Flex>
            ),
          },
        ]}
      />
      <Modal open={Boolean(editing)} title={current ? 'Sửa bài viết' : 'Viết bài'} width={760} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={() => setEditing(undefined)} onOk={form.submit} forceRender>
        <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ published: true }}>
          <Form.Item label="Tiêu đề" name="title" rules={[{ required: true, min: 5, message: 'Tiêu đề cần ít nhất 5 ký tự' }]}><Input maxLength={140} /></Form.Item>
          <Form.Item label="Tóm tắt" name="excerpt" rules={[{ required: true, min: 10, message: 'Tóm tắt cần ít nhất 10 ký tự' }]}><Input.TextArea rows={2} maxLength={300} showCount /></Form.Item>
          <Form.Item label="Nội dung" name="body" extra="Để một dòng trống giữa hai đoạn" rules={[{ required: true, min: 20, message: 'Nội dung cần ít nhất 20 ký tự' }]}><Input.TextArea rows={12} /></Form.Item>
          <Form.Item label="Hiện trên trang web" name="published" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
