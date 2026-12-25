import { can } from '@bookhub/shared';
import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { Motif } from '../components/Motif';
import { type Staff, send, session } from '../lib/api';

export function Login({ onSignedIn }: { onSignedIn(): void }) {
  const login = useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const { token, user } = await send<{ token: string; user: Staff }>('post', '/auth/login', input);
      if (!can(user.role, 'order:read')) throw new Error('Tài khoản này không có quyền vào trang quản trị');
      session.open(token, user);
    },
    onSuccess: onSignedIn,
  });
  return (
    <div className="gate">
      <div aria-hidden className="gate-art">{['sen', 'pho', 'thuyen', 'khoa-hoc', 'canh-hoa', 'nui', 'rung', 'chim', 'lich-su'].map((art) => <Motif key={art} art={art} style={{ width: '100%', height: '100%', minHeight: 0 }} />)}</div>
      <div className="gate-form">
      <Card style={{ width: 380 }}>
        <Typography.Title level={3}>BookHub quản trị</Typography.Title>
        <Form layout="vertical" onFinish={login.mutate} requiredMark={false}>
          <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ' }]}>
            <Input autoComplete="email" autoFocus />
          </Form.Item>
          <Form.Item label="Mật khẩu" name="password" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          {login.error && <Alert type="error" message={login.error.message} style={{ marginBottom: 16 }} />}
          <Button type="primary" htmlType="submit" block loading={login.isPending}>
            Đăng nhập
          </Button>
        </Form>
      </Card>
      </div>
    </div>
  );
}
