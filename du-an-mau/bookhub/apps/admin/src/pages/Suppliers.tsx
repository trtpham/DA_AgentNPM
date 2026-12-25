import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Form, Input, Modal, Switch, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { useSave } from '../lib/hooks';
import type { Supplier } from '../lib/types';

type Inputs = Omit<Supplier, 'id' | '_count'>;

export const useSuppliers = () => useQuery({ queryKey: ['suppliers'], queryFn: () => get<Supplier[]>('/admin/suppliers') });

export function Suppliers() {
  const [editing, setEditing] = useState<Supplier | 'new'>();
  const [form] = Form.useForm<Inputs>();
  const { data, isLoading } = useSuppliers();
  const current = editing === 'new' ? undefined : editing;
  const save = useSave((input: Inputs) => (current ? send('patch', `/admin/suppliers/${current.id}`, input) : send('post', '/admin/suppliers', input)), { success: 'Đã lưu nhà cung cấp', refresh: ['suppliers'], onDone: () => setEditing(undefined) });
  useEffect(() => {
    if (!editing) return;
    form.resetFields();
    if (current) form.setFieldsValue(current);
  }, [editing, current, form]);
  return (
    <>
      <PageTitle title="Nhà cung cấp"><Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>Thêm nhà cung cấp</Button></PageTitle>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        columns={[
          { title: 'Tên', dataIndex: 'name' },
          { title: 'Người liên hệ', dataIndex: 'contact' },
          { title: 'Điện thoại', dataIndex: 'phone' },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Số phiếu nhập', dataIndex: ['_count', 'purchases'], align: 'right' },
          { title: '', render: (_, row) => !row.active && <Tag>Ngừng hợp tác</Tag> },
          { title: '', align: 'right', render: (_, row) => <Button size="small" onClick={() => setEditing(row)}>Sửa</Button> },
        ]}
      />
      <Modal open={Boolean(editing)} title={current ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={() => setEditing(undefined)} onOk={form.submit} forceRender>
        <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ active: true, contact: '', phone: '', email: '', address: '' }}>
          <Form.Item label="Tên" name="name" rules={[{ required: true, min: 2, message: 'Nhập tên nhà cung cấp' }]}><Input /></Form.Item>
          <Form.Item label="Người liên hệ" name="contact"><Input /></Form.Item>
          <Form.Item label="Điện thoại" name="phone"><Input /></Form.Item>
          <Form.Item label="Email" name="email" rules={[{ type: 'email', message: 'Email không hợp lệ' }]}><Input /></Form.Item>
          <Form.Item label="Địa chỉ" name="address"><Input /></Form.Item>
          <Form.Item label="Đang hợp tác" name="active" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
