import { STATUS_LABELS } from '@bookhub/shared';
import { Tag } from 'antd';

const COLORS: Record<string, string> = { pending: 'gold', paid: 'cyan', packing: 'blue', shipped: 'geekblue', delivered: 'green', returned: 'default', refunded: 'default', cancelled: 'red' };

export const statusLabel = (status: string) => (STATUS_LABELS as Record<string, string>)[status] ?? status;

export function StatusTag({ status }: { status: string }) {
  return <Tag color={COLORS[status]}>{statusLabel(status)}</Tag>;
}
