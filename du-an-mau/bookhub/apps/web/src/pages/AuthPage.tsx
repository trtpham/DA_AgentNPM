import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shot } from '../components/Shot';
import { photo } from '../lib/photos';
import { Button, Field, Notice } from '../components/ui';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { useTitle } from '../lib/useTitle';

interface Inputs {
  name: string;
  email: string;
  password: string;
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { from?: string } | null };
  const signIn = useSession((session) => session.signIn);
  const { register, handleSubmit, formState } = useForm<Inputs>();
  const isLogin = mode === 'login';
  useTitle(isLogin ? 'Đăng nhập' : 'Tạo tài khoản');
  const submit = useMutation({
    mutationFn: ({ name, email, password }: Inputs) => (isLogin ? api.login({ email, password }) : api.register({ name, email, password })),
    onSuccess: ({ token, user }) => {
      signIn(token, user);
      navigate(state?.from ?? '/', { replace: true });
    },
  });
  return (
    <div className="grid items-center gap-14 pt-10 md:grid-cols-[1fr_380px]">
      <Shot picture={photo(isLogin ? 'doc-cua-so' : 'ke-dai')} className="hidden h-[620px] w-full rounded-2xl md:block" />
      <div>
      <h1 className="font-display text-5xl leading-none">{isLogin ? 'Đăng nhập' : 'Tạo tài khoản'}</h1>
      <form noValidate onSubmit={handleSubmit((inputs) => submit.mutate(inputs))} className="mt-6 space-y-4">
        {!isLogin && <Field label="Họ tên" autoComplete="name" error={formState.errors.name?.message} {...register('name', { required: 'Nhập họ tên', minLength: { value: 2, message: 'Họ tên quá ngắn' } })} />}
        <Field label="Email" type="email" autoComplete="email" error={formState.errors.email?.message} {...register('email', { required: 'Nhập email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email không hợp lệ' } })} />
        <Field label="Mật khẩu" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} error={formState.errors.password?.message} {...register('password', { required: 'Nhập mật khẩu', ...(!isLogin && { minLength: { value: 8, message: 'Mật khẩu cần ít nhất 8 ký tự' } }) })} />
        {isLogin && <p className="text-right text-sm"><Link to="/quen-mat-khau" className="text-brand hover:underline">Quên mật khẩu?</Link></p>}
        {submit.error && <Notice tone="error">{submit.error.message}</Notice>}
        <Button type="submit" disabled={submit.isPending} className="w-full">{isLogin ? 'Đăng nhập' : 'Tạo tài khoản'}</Button>
      </form>
      <p className="mt-6 text-center">
        {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
        <Link to={isLogin ? '/dang-ky' : '/dang-nhap'} state={state} className="text-brand underline underline-offset-4">{isLogin ? 'Tạo tài khoản' : 'Đăng nhập'}</Link>
      </p>
      </div>
    </div>
  );
}
