import { useQuery } from '@tanstack/react-query';
import { Button, Flex, Form, Input, Popconfirm, Table, Typography } from 'antd';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { useSave } from '../lib/hooks';
import type { Category } from '../lib/types';

export function Categories() {
  const [form] = Form.useForm<{ name: string }>();
  const { data, isLoading } = useQuery({ queryKey: ['categories'], queryFn: () => get<Category[]>('/books/categories') });
  const refresh = ['categories', 'books'];
  const create = useSave((input: { name: string }) => send('post', '/admin/books/categories', input), { success: 'Đã thêm thể loại', refresh, onDone: () => form.resetFields() });
  const rename = useSave(({ id, name }: { id: string; name: string }) => send('patch', `/admin/books/categories/${id}`, { name }), { success: 'Đã đổi tên', refresh });
  const remove = useSave((id: string) => send('delete', `/admin/books/categories/${id}`), { success: 'Đã xóa thể loại', refresh });
  return (
    <>
      <PageTitle title="Thể loại" />
      <Form form={form} layout="inline" onFinish={create.mutate} style={{ marginBottom: 20 }}>
        <Form.Item name="name" rules={[{ required: true, min: 2, message: 'Nhập tên thể loại' }]}><Input placeholder="Tên thể loại mới" maxLength={60} style={{ width: 260 }} /></Form.Item>
        <Button type="primary" htmlType="submit" loading={create.isPending}>Thêm</Button>
      </Form>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        columns={[
          { title: 'Tên', render: (_, row) => <Typography.Text editable={{ tooltip: 'Đổi tên', maxLength: 60, onChange: (name) => name.trim() !== row.name && rename.mutate({ id: row.id, name }) }}>{row.name}</Typography.Text> },
          { title: 'Đường dẫn', dataIndex: 'slug' },
          { title: 'Số sách đang bán', dataIndex: 'count', align: 'right' },
          { title: '', align: 'right', render: (_, row) => <Flex justify="end"><Popconfirm title={`Xóa thể loại "${row.name}"?`} okText="Xóa" cancelText="Hủy" onConfirm={() => remove.mutateAsync(row.id)}><Button size="small" disabled={row.count > 0}>Xóa</Button></Popconfirm></Flex> },
        ]}
      />
    </>
  );
}
