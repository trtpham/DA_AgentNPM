import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Form, Input, InputNumber, Modal, Progress, Radio, Switch, Table } from 'antd';
import { useEffect, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatVnd } from '../lib/format';
import { useSave } from '../lib/hooks';
import type { Coupon } from '../lib/types';

type Inputs = Omit<Coupon, 'used' | 'expiresAt'> & { expiresAt?: string };
const isExpired = (coupon: Coupon) => coupon.expiresAt !== null && new Date(coupon.expiresAt) < new Date();

export function Coupons() {
  const [editing, setEditing] = useState<Coupon | 'new'>();
  const { data, isLoading } = useQuery({ queryKey: ['coupons'], queryFn: () => get<Coupon[]>('/admin/coupons') });
  const toggle = useSave(({ used: _used, ...coupon }: Coupon) => send('put', `/admin/coupons/${coupon.code}`, { ...coupon, active: !coupon.active }), { success: 'Đã cập nhật mã giảm giá', refresh: ['coupons'] });
  return (
    <>
      <PageTitle title="Mã giảm giá"><Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>Tạo mã</Button></PageTitle>
      <Table
        rowKey="code"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        columns={[
          { title: 'Mã', dataIndex: 'code', render: (code: string) => <strong>{code}</strong> },
          { title: 'Giảm', render: (_, coupon) => (coupon.type === 'percent' ? `${coupon.value}%${coupon.cap ? `, tối đa ${formatVnd(coupon.cap)}` : ''}` : formatVnd(coupon.value)) },
          { title: 'Đơn từ', dataIndex: 'minimum', render: formatVnd },
          { title: 'Đã dùng', width: 200, render: (_, coupon) => (coupon.usageLimit ? <Progress size="small" percent={Math.round((coupon.used / coupon.usageLimit) * 100)} format={() => `${coupon.used}/${coupon.usageLimit}`} /> : `${coupon.used} lượt`) },
          { title: 'Hết hạn', render: (_, coupon) => (coupon.expiresAt ? `${new Date(coupon.expiresAt).toLocaleDateString('vi-VN')}${isExpired(coupon) ? ' (đã hết hạn)' : ''}` : 'Không hết hạn') },
          { title: 'Đang bật', render: (_, coupon) => <Switch checked={coupon.active} loading={toggle.isPending} onChange={() => toggle.mutate(coupon)} aria-label={`Bật mã ${coupon.code}`} /> },
          { title: '', align: 'right', render: (_, coupon) => <Button size="small" onClick={() => setEditing(coupon)}>Sửa</Button> },
        ]}
      />
      <CouponForm coupon={editing} onClose={() => setEditing(undefined)} />
    </>
  );
}

function CouponForm({ coupon, onClose }: { coupon?: Coupon | 'new'; onClose(): void }) {
  const [form] = Form.useForm<Inputs>();
  const type = Form.useWatch('type', form);
  const current = coupon === 'new' ? undefined : coupon;
  const save = useSave(({ expiresAt, ...input }: Inputs) => send('put', `/admin/coupons/${encodeURIComponent(input.code.trim().toUpperCase())}`, { ...input, expiresAt: expiresAt ? `${expiresAt}T23:59:59+07:00` : null }), { success: 'Đã lưu mã giảm giá', refresh: ['coupons'], onDone: onClose });
  useEffect(() => {
    if (!coupon) return;
    form.resetFields();
    if (current) form.setFieldsValue({ ...current, expiresAt: current.expiresAt?.slice(0, 10) });
  }, [coupon, current, form]);
  return (
    <Modal open={Boolean(coupon)} title={current ? `Sửa mã ${current.code}` : 'Tạo mã giảm giá'} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit} forceRender>
      <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ type: 'percent', minimum: 0, active: true }}>
        <Form.Item label="Mã" name="code" rules={[{ required: true, pattern: /^[A-Za-z0-9]{3,20}$/, message: 'Mã gồm 3–20 chữ hoặc số' }]}><Input disabled={Boolean(current)} /></Form.Item>
        <Form.Item label="Kiểu giảm" name="type"><Radio.Group options={[{ value: 'percent', label: 'Phần trăm' }, { value: 'fixed', label: 'Số tiền' }]} /></Form.Item>
        <Form.Item label={type === 'fixed' ? 'Số tiền giảm' : 'Phần trăm giảm'} name="value" rules={[{ required: true, message: 'Nhập mức giảm' }]}><InputNumber min={1} max={type === 'fixed' ? undefined : 100} addonAfter={type === 'fixed' ? 'đ' : '%'} style={{ width: '100%' }} /></Form.Item>
        {type !== 'fixed' && <Form.Item label="Giảm tối đa" name="cap"><InputNumber min={1} addonAfter="đ" style={{ width: '100%' }} /></Form.Item>}
        <Form.Item label="Giá trị đơn tối thiểu" name="minimum"><InputNumber min={0} addonAfter="đ" style={{ width: '100%' }} /></Form.Item>
        <Form.Item label="Số lượt dùng" name="usageLimit" extra="Để trống nếu không giới hạn"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
        <Form.Item label="Ngày hết hạn" name="expiresAt"><Input type="date" /></Form.Item>
        <Form.Item label="Bật mã" name="active" valuePropName="checked"><Switch /></Form.Item>
      </Form>
    </Modal>
  );
}
