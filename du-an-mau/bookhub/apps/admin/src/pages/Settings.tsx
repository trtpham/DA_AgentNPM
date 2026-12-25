import { can } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Col, Form, Input, Row, Skeleton } from 'antd';
import { PageTitle } from '../components/PageTitle';
import { get, send, session } from '../lib/api';
import { useSave } from '../lib/hooks';
import type { ShopSettings } from '../lib/types';

export function Settings() {
  return (
    <>
      <PageTitle title="Cài đặt" />
      <Row gutter={24}>
        {can(session.user!.role, 'shop:configure') && <Col xs={24} xl={14}><Shop /></Col>}
        <Col xs={24} xl={10}><Password /></Col>
      </Row>
    </>
  );
}

function Shop() {
  const { data } = useQuery({ queryKey: ['settings'], queryFn: () => get<ShopSettings>('/site/settings') });
  const save = useSave((input: ShopSettings) => send('put', '/admin/site/settings', input), { success: 'Đã lưu, trang web dùng ngay thông tin mới', refresh: ['settings'] });
  if (!data) return <Skeleton active />;
  return (
    <Card title="Thông tin cửa hàng">
      <Form layout="vertical" initialValues={data} onFinish={save.mutate}>
        <Form.Item label="Dòng thông báo đầu trang" name="announcement" extra="Để trống để ẩn"><Input maxLength={160} /></Form.Item>
        <Form.Item label="Tổng đài" name="hotline"><Input maxLength={30} /></Form.Item>
        <Form.Item label="Email" name="email" rules={[{ type: 'email', message: 'Email không hợp lệ' }]}><Input /></Form.Item>
        <Form.Item label="Địa chỉ" name="address"><Input maxLength={160} /></Form.Item>
        <Form.Item label="Giờ mở cửa" name="hours"><Input maxLength={80} /></Form.Item>
        <Button type="primary" htmlType="submit" loading={save.isPending}>Lưu</Button>
      </Form>
    </Card>
  );
}

function Password() {
  const [form] = Form.useForm<{ current: string; next: string }>();
  const change = useSave((input: { current: string; next: string }) => send<{ token: string }>('post', '/auth/password', input), {
    success: 'Đã đổi mật khẩu, các thiết bị khác đã bị đăng xuất',
    refresh: [],
    onDone: ({ token }) => {
      session.open(token, session.user!);
      form.resetFields();
    },
  });
  return (
    <Card title="Mật khẩu của tôi">
      <Form form={form} layout="vertical" onFinish={({ current, next }) => change.mutate({ current, next })}>
        <Form.Item label="Mật khẩu hiện tại" name="current" rules={[{ required: true, message: 'Nhập mật khẩu hiện tại' }]}><Input.Password autoComplete="current-password" /></Form.Item>
        <Form.Item label="Mật khẩu mới" name="next" rules={[{ required: true, min: 8, message: 'Cần ít nhất 8 ký tự' }]}><Input.Password autoComplete="new-password" /></Form.Item>
        <Form.Item label="Nhập lại" name="again" dependencies={['next']} rules={[({ getFieldValue }) => ({ validator: (_, value) => (value === getFieldValue('next') ? Promise.resolve() : Promise.reject(new Error('Hai mật khẩu chưa giống nhau'))) })]}><Input.Password autoComplete="new-password" /></Form.Item>
        <Button type="primary" htmlType="submit" loading={change.isPending}>Đổi mật khẩu</Button>
      </Form>
    </Card>
  );
}
