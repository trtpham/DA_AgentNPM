import { RETURN_REASONS } from '@bookhub/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Flex, Popconfirm, Table, Tag, Typography } from 'antd';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime, formatVnd } from '../lib/format';
import { useSave } from '../lib/hooks';
import type { ReturnRow } from '../lib/types';

const STATUS = { pending: ['gold', 'Chờ duyệt'], approved: ['green', 'Đã duyệt'], rejected: ['red', 'Từ chối'] } as const;
const reason = (value: string) => RETURN_REASONS.find((item) => item.value === value)?.label ?? value;

export function Returns() {
  const { data, isLoading } = useQuery({ queryKey: ['returns'], queryFn: () => get<ReturnRow[]>('/admin/returns'), refetchInterval: 15_000 });
  const decide = useSave(({ id, approve }: { id: string; approve: boolean }) => send('patch', `/admin/returns/${id}`, { approve }), { success: 'Đã xử lý yêu cầu và báo cho khách', refresh: ['returns', 'orders', 'dashboard'] });
  return (
    <>
      <PageTitle title="Trả hàng" />
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        locale={{ emptyText: 'Chưa có yêu cầu trả hàng' }}
        columns={[
          { title: 'Đơn', dataIndex: ['order', 'code'] },
          { title: 'Khách', render: (_, row) => <>{row.user.name}<br /><Typography.Text type="secondary">{row.user.email}</Typography.Text></> },
          { title: 'Sách trả', render: (_, row) => row.items.map((item) => <div key={item.bookId}>{row.order.lines.find((line) => line.bookId === item.bookId)?.title} × {item.quantity}</div>) },
          { title: 'Lý do', dataIndex: 'reason', render: (value: string, row) => <>{reason(value)}<br /><Typography.Text type="secondary">{row.restock ? 'Nhập lại kho' : 'Không nhập lại kho'}</Typography.Text></> },
          { title: 'Hoàn tiền', dataIndex: 'amount', align: 'right', render: formatVnd },
          { title: 'Gửi lúc', dataIndex: 'createdAt', render: formatTime },
          {
            title: 'Xử lý',
            render: (_, row) =>
              row.status !== 'pending' ? <Tag color={STATUS[row.status][0]}>{STATUS[row.status][1]}</Tag> : (
                <Flex gap="small">
                  <Popconfirm title={`Hoàn ${formatVnd(row.amount)} cho khách?`} okText="Duyệt" cancelText="Hủy" onConfirm={() => decide.mutateAsync({ id: row.id, approve: true })}><Button size="small" type="primary">Duyệt</Button></Popconfirm>
                  <Popconfirm title="Từ chối yêu cầu này?" okText="Từ chối" cancelText="Hủy" onConfirm={() => decide.mutateAsync({ id: row.id, approve: false })}><Button size="small">Từ chối</Button></Popconfirm>
                </Flex>
              ),
          },
        ]}
      />
    </>
  );
}
