import { PROVINCES } from '@bookhub/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { api } from '../lib/api';
import type { Address } from '../lib/types';
import { Button, Field, Notice } from './ui';

type Inputs = Omit<Address, 'id'>;

export function AddressForm({ address, onSaved }: { address?: Address; onSaved(address: Address): void }) {
  const client = useQueryClient();
  const { register, handleSubmit, formState, reset } = useForm<Inputs>({ defaultValues: address ?? { province: '', isDefault: false } });
  const save = useMutation({
    mutationFn: ({ recipient, phone, province, ward, street, isDefault }: Inputs) => api.saveAddress({ id: address?.id, recipient, phone, province, ward, street, isDefault }),
    onSuccess: async (saved) => {
      await client.invalidateQueries({ queryKey: ['addresses'] });
      reset();
      onSaved(saved);
    },
  });
  const { errors } = formState;
  return (
    <form noValidate onSubmit={handleSubmit((inputs) => save.mutate(inputs))} className="grid gap-4 sm:grid-cols-2">
      <Field label="Người nhận" autoComplete="name" error={errors.recipient?.message} {...register('recipient', { required: 'Nhập tên người nhận' })} />
      <Field label="Số điện thoại" type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone', { required: 'Nhập số điện thoại' })} />
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Tỉnh, thành</span>
        <select className="w-full rounded border border-stone-300 bg-white px-3 py-2" aria-invalid={Boolean(errors.province)} {...register('province', { required: 'Chọn tỉnh, thành' })}>
          <option value="">Chọn tỉnh, thành</option>
          {PROVINCES.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
        </select>
        {errors.province && <span className="mt-1 block text-sm text-red-700">{errors.province.message}</span>}
      </label>
      <Field label="Phường, xã" error={errors.ward?.message} {...register('ward', { required: 'Nhập phường, xã' })} />
      <Field label="Số nhà, tên đường" className="sm:col-span-2" autoComplete="street-address" error={errors.street?.message} {...register('street', { required: 'Nhập số nhà, tên đường' })} />
      <label className="flex items-center gap-2"><input type="checkbox" {...register('isDefault')} /> Đặt làm địa chỉ mặc định</label>
      <div className="sm:text-right"><Button type="submit" variant="secondary" disabled={save.isPending}>Lưu địa chỉ</Button></div>
      {save.error && <div className="sm:col-span-2"><Notice tone="error">{save.error.message}</Notice></div>}
    </form>
  );
}
