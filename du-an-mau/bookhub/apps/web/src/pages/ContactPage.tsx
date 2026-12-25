import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useSettings } from '../components/Layout';
import { PageHead } from '../components/PageHead';
import { Button, Field, Notice } from '../components/ui';
import { api } from '../lib/api';
import { useSession } from '../lib/session';

export function ContactPage() {
  const user = useSession((state) => state.user);
  const { data: shop } = useSettings();
  const { register, handleSubmit, formState, reset } = useForm({ defaultValues: { name: user?.name ?? '', email: user?.email ?? '', topic: 'Đơn hàng', body: '' } });
  const submit = useMutation({ mutationFn: api.contact, onSuccess: () => reset() });
  const { errors } = formState;
  return (
    <>
    <PageHead shot="tiem-sach" art="van-hoc-viet-nam" title="Liên hệ" lead="Thư được trả lời trong một ngày làm việc. Cần nhanh hơn thì bấm Hỏi nhà sách ở góc màn hình." />
    <div className="grid gap-12 md:grid-cols-[1fr_300px]">
      <div>
        <form noValidate onSubmit={handleSubmit((input) => submit.mutate(input))} className="grid gap-4 sm:grid-cols-2">
          <Field label="Họ tên" autoComplete="name" error={errors.name?.message} {...register('name', { required: 'Nhập họ tên' })} />
          <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email', { required: 'Nhập email' })} />
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-medium">Chủ đề</span>
            <select className="w-full rounded border border-stone-300 bg-white px-3 py-2" {...register('topic')}>{['Đơn hàng', 'Sản phẩm', 'Trả hàng', 'Góp ý', 'Khác'].map((topic) => <option key={topic}>{topic}</option>)}</select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-medium">Nội dung</span>
            <textarea rows={6} aria-invalid={Boolean(errors.body)} className="w-full rounded border border-stone-300 bg-white px-3 py-2" {...register('body', { required: 'Nhập nội dung', minLength: { value: 10, message: 'Viết ít nhất 10 ký tự' } })} />
            {errors.body && <span className="text-sm text-red-700">{errors.body.message}</span>}
          </label>
          {submit.error && <div className="sm:col-span-2"><Notice tone="error">{submit.error.message}</Notice></div>}
          {submit.data && <div className="sm:col-span-2"><Notice tone="success">{submit.data.message}</Notice></div>}
          <div><Button type="submit" disabled={submit.isPending}>Gửi thư</Button></div>
        </form>
      </div>
      <aside className="self-start rounded-lg bg-white p-6 shadow-sm">
        <h2 className="font-display text-3xl leading-none">Cửa hàng</h2>
        <address className="mt-3 space-y-2 not-italic"><p>{shop?.address}</p><p>Tổng đài {shop?.hotline}</p><p>{shop?.email}</p><p>{shop?.hours}</p></address>
      </aside>
    </div>
    </>
  );
}
