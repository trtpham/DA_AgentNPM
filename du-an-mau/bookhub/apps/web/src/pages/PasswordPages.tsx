import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Field, Notice } from '../components/ui';
import { api } from '../lib/api';
import { useSession } from '../lib/session';

export function ForgotPage() {
  const { register, handleSubmit } = useForm({ defaultValues: { email: '' } });
  const forgot = useMutation({ mutationFn: ({ email }: { email: string }) => api.forgot(email) });
  return (
    <div className="mx-auto mt-12 w-full max-w-sm">
      <h1 className="font-display text-5xl leading-none">Quên mật khẩu</h1>
      <p className="mt-2 text-stone-700">Nhập email đã đăng ký. Chúng tôi gửi cho bạn một liên kết để đặt mật khẩu mới.</p>
      <form onSubmit={handleSubmit((input) => forgot.mutate(input))} className="mt-6 space-y-4">
        <Field label="Email" type="email" autoComplete="email" required {...register('email')} />
        {forgot.error && <Notice tone="error">{forgot.error.message}</Notice>}
        {forgot.data && <Notice tone="success">{forgot.data.message}</Notice>}
        <Button type="submit" className="w-full" disabled={forgot.isPending}>Gửi liên kết</Button>
      </form>
    </div>
  );
}

export function ResetPage() {
  const [params] = useSearchParams();
  const { register, handleSubmit, formState, watch } = useForm({ defaultValues: { password: '', again: '' } });
  const reset = useMutation({ mutationFn: ({ password }: { password: string }) => api.reset({ token: params.get('ma') ?? '', password }) });
  return (
    <div className="mx-auto mt-12 w-full max-w-sm">
      <h1 className="font-display text-5xl leading-none">Đặt mật khẩu mới</h1>
      {reset.isSuccess ? (
        <div className="mt-6 space-y-4"><Notice tone="success">Đã đổi mật khẩu.</Notice><Link to="/dang-nhap" className="text-brand underline">Đăng nhập</Link></div>
      ) : (
        <form noValidate onSubmit={handleSubmit((input) => reset.mutate(input))} className="mt-6 space-y-4">
          <Field label="Mật khẩu mới" type="password" autoComplete="new-password" error={formState.errors.password?.message} {...register('password', { minLength: { value: 8, message: 'Mật khẩu cần ít nhất 8 ký tự' }, required: 'Nhập mật khẩu' })} />
          <Field label="Nhập lại mật khẩu" type="password" autoComplete="new-password" error={formState.errors.again?.message} {...register('again', { validate: (value) => value === watch('password') || 'Hai mật khẩu chưa giống nhau' })} />
          {reset.error && <Notice tone="error">{reset.error.message}</Notice>}
          <Button type="submit" className="w-full" disabled={reset.isPending}>Lưu mật khẩu</Button>
        </form>
      )}
    </div>
  );
}

/** Mở từ liên kết trong thư: gọi API một lần rồi báo kết quả. */
function LinkAction({ title, action, done }: { title: string; action(token: string): Promise<void>; done: string }) {
  const [params] = useSearchParams();
  const run = useMutation({ mutationFn: () => action(params.get('ma') ?? '') });
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    run.mutate();
  }, [run]);
  return (
    <div className="mx-auto mt-12 w-full max-w-sm space-y-6">
      <h1 className="font-display text-5xl leading-none">{title}</h1>
      {run.isPending && <p>Đang xử lý…</p>}
      {run.error && <Notice tone="error">{run.error.message}</Notice>}
      {run.isSuccess && <Notice tone="success">{done}</Notice>}
      <Link to="/" className="inline-block text-brand underline">Về trang chủ</Link>
    </div>
  );
}

export function VerifyPage() {
  const { user, update } = useSession();
  const verify = async (token: string) => {
    await api.verify(token);
    if (user) update({ ...user, verified: true });
  };
  return <LinkAction title="Xác minh email" action={verify} done="Email của bạn đã được xác minh." />;
}

export const UnsubscribePage = () => <LinkAction title="Hủy bản tin" action={api.unsubscribe} done="Bạn sẽ không nhận bản tin nữa." />;
