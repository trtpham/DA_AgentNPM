import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import { ORDER_STATUSES, formatAddress, nextStatuses } from '@bookhub/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { App, Button, Descriptions, Drawer, Flex, Form, Input, Modal, Select, Skeleton, Table, Timeline, Typography } from 'antd';
import { useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { StatusTag, statusLabel } from '../components/StatusTag';
import { printSlip } from '../lib/print';
import { download, get, saveBlob, send } from '../lib/api';
import { formatTime, formatVnd } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import { useFind } from '../lib/useFind';
import type { OrderDetail, OrderRow, Paged } from '../lib/types';

/** Xuất tối đa 100 đơn khớp bộ lọc ra Excel; thư viện chỉ được tải khi bấm nút. */
async function exportOrders(filter: object) {
  const [{ default: ExcelJS }, { items }] = await Promise.all([import('exceljs'), get<Paged<OrderRow>>('/admin/orders', { ...filter, page: 1, size: 100 })]);
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet('Đơn hàng');
  sheet.columns = [
    { header: 'Mã đơn', key: 'code', width: 16 },
    { header: 'Khách', key: 'name', width: 26 },
    { header: 'Email', key: 'email', width: 32 },
    { header: 'Ngày đặt', key: 'createdAt', width: 20 },
    { header: 'Trạng thái', key: 'status', width: 18 },
    { header: 'Tổng tiền', key: 'total', width: 14, style: { numFmt: '#,##0' } },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.addRows(items.map((order) => ({ code: order.code, name: order.user.name, email: order.user.email, createdAt: formatTime(order.createdAt), status: statusLabel(order.status), total: order.total })));
  saveBlob(new Blob([await book.xlsx.writeBuffer()]), 'don-hang.xlsx');
}

export function Orders() {
  const { message } = App.useApp();
  const [status, setStatus] = useState<string>();
  const [opened, setOpened] = useState<string>();
  const [picked, setPicked] = useState<string[]>([]);
  const paging = usePage();
  const { q, field } = useFind(paging.reset);
  const packAll = useSave(
    async () => {
      const results = await Promise.allSettled(picked.map((id) => send('patch', `/admin/orders/${id}/status`, { status: 'packing' })));
      return results.filter((result) => result.status === 'fulfilled').length;
    },
    { success: (count) => `Đã chuyển ${count}/${picked.length} đơn sang đóng gói`, refresh: ['orders', 'dashboard'], onDone: () => setPicked([]) },
  );
  const filter = { status, q: q || undefined };
  const { data, isFetching } = useQuery({ queryKey: ['orders', filter, paging.page], queryFn: () => get<Paged<OrderRow>>('/admin/orders', { ...filter, page: paging.page, size: paging.size }), placeholderData: keepPreviousData, refetchInterval: 10_000 });
  return (
    <>
      <PageTitle title="Đơn hàng">
        <Input.Search allowClear placeholder="Mã đơn, tên hoặc email" {...field} style={{ width: 260 }} />
        <Select allowClear placeholder="Mọi trạng thái" value={status} onChange={(value) => { setStatus(value); paging.reset(); }} options={ORDER_STATUSES.map((value) => ({ value, label: statusLabel(value) }))} style={{ width: 170 }} />
        {picked.length > 0 && <Button type="primary" loading={packAll.isPending} onClick={() => packAll.mutate(undefined)}>Đóng gói {picked.length} đơn</Button>}
        <Button icon={<DownloadOutlined />} onClick={() => exportOrders(filter).catch((error: Error) => message.error(error.message))}>Xuất Excel</Button>
      </PageTitle>
      <Table
        rowKey="id"
        rowSelection={{ selectedRowKeys: picked, onChange: (keys) => setPicked(keys as string[]), getCheckboxProps: (order) => ({ disabled: !nextStatuses(order.status).includes('packing') }) }}
        loading={isFetching && !data}
        dataSource={data?.items}
        pagination={paging.pagination(data?.total)}
        onRow={(order) => ({ onClick: () => setOpened(order.id), style: { cursor: 'pointer' } })}
        columns={[
          { title: 'Mã đơn', dataIndex: 'code', render: (code: string, order) => <Button type="link" style={{ padding: 0 }} onClick={() => setOpened(order.id)}>{code}</Button> },
          { title: 'Khách', render: (_, order) => (order.payment === 'counter' ? order.address.recipient : <>{order.user.name}<br /><Typography.Text type="secondary">{order.user.email}</Typography.Text></>) },
          { title: 'Ngày đặt', dataIndex: 'createdAt', render: formatTime },
          { title: 'Số đầu sách', dataIndex: ['_count', 'lines'], align: 'right' },
          { title: 'Tổng tiền', dataIndex: 'total', align: 'right', render: formatVnd },
          { title: 'Trạng thái', dataIndex: 'status', render: (value: string) => <StatusTag status={value} /> },
        ]}
      />
      <OrderDrawer id={opened} onClose={() => setOpened(undefined)} />
    </>
  );
}

function OrderDrawer({ id, onClose }: { id?: string; onClose(): void }) {
  const { message, modal } = App.useApp();
  const { data: order } = useQuery({ queryKey: ['order', id], queryFn: () => get<OrderDetail>(`/admin/orders/${id}`), enabled: Boolean(id), refetchInterval: 5_000 });
  const [shipping, setShipping] = useState(false);
  const [form] = Form.useForm<{ carrier: string; trackingCode?: string }>();
  const move = useSave(({ status, ...shipment }: { status: string; carrier?: string; trackingCode?: string }) => send('patch', `/admin/orders/${id}/status`, { status, ...shipment }), { success: 'Đã cập nhật đơn hàng', refresh: ['orders', 'order', 'dashboard'], onDone: () => setShipping(false) });
  const ask = (status: string) => {
    if (status === 'shipped') return setShipping(true);
    if (!['cancelled', 'refunded', 'returned'].includes(status)) return move.mutate({ status });
    modal.confirm({ title: `Chuyển đơn sang "${statusLabel(status)}"?`, content: 'Khách hàng sẽ nhận được thư báo.', okText: 'Chuyển', okButtonProps: { danger: true }, cancelText: 'Để sau', onOk: () => move.mutateAsync({ status }) });
  };
  const gross = order?.lines.reduce((sum, line) => sum + line.price * line.quantity, 0) ?? 0;
  const sums = order ? ([['Tiền sách', gross], ['Giảm mua nhiều', order.subtotal - gross], [`Giảm giá${order.couponCode ? ` (${order.couponCode})` : ''}`, -order.discount], ['Đổi điểm', -order.pointsDiscount], ['Phí giao hàng', order.shipping]] as const).filter(([, value]) => value) : [];
  return (
    <Drawer
      open={Boolean(id)}
      onClose={onClose}
      width={620}
      title={order ? <Flex gap="small" align="center">Đơn {order.code} <StatusTag status={order.status} /></Flex> : 'Đơn hàng'}
      extra={order && (
        <Flex gap="small">
          <Button icon={<PrinterOutlined />} onClick={() => printSlip(order)}>Phiếu đóng gói</Button>
          {order.hasInvoice && <Button icon={<DownloadOutlined />} onClick={() => download(`/admin/orders/${order.id}/invoice.pdf`, `${order.code}.pdf`).catch((error: Error) => message.error(error.message))}>Hóa đơn</Button>}
        </Flex>
      )}
      footer={order && (
        <Flex gap="small" justify="end">
          {nextStatuses(order.status).map((status, index) => (
            <Button key={status} type={index === 0 && status !== 'cancelled' ? 'primary' : 'default'} danger={['cancelled', 'refunded', 'returned'].includes(status)} loading={move.isPending} onClick={() => ask(status)}>
              {statusLabel(status)}
            </Button>
          ))}
        </Flex>
      )}
    >
      {!order ? <Skeleton active /> : (
        <Flex vertical gap="large">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Khách">{order.payment === 'counter' ? order.address.recipient : `${order.user.name} · ${order.user.email}`}</Descriptions.Item>
            <Descriptions.Item label="Người nhận">{order.address.recipient} · {order.address.phone}</Descriptions.Item>
            <Descriptions.Item label="Địa chỉ">{formatAddress(order.address)}</Descriptions.Item>
            <Descriptions.Item label="Thanh toán">{{ card: 'Thẻ', cod: 'Tiền mặt khi nhận hàng', counter: 'Tại quầy' }[order.payment]}</Descriptions.Item>
            {order.trackingCode && <Descriptions.Item label="Vận đơn">{order.carrier} · {order.trackingCode}</Descriptions.Item>}
            {order.gift && <Descriptions.Item label="Gói quà">{order.giftNote || 'Không có lời nhắn'}</Descriptions.Item>}
            {order.note && <Descriptions.Item label="Ghi chú">{order.note}</Descriptions.Item>}
          </Descriptions>
          <Table
            size="small"
            rowKey="id"
            pagination={false}
            dataSource={order.lines}
            columns={[
              { title: 'Sách', dataIndex: 'title' },
              { title: 'SL', dataIndex: 'quantity', align: 'right' },
              { title: 'Thành tiền', align: 'right', render: (_, line) => formatVnd(line.price * line.quantity) },
            ]}
            summary={() => (
              <>
                {sums.map(([label, value]) => <Table.Summary.Row key={label}><Table.Summary.Cell index={0} colSpan={2}>{label}</Table.Summary.Cell><Table.Summary.Cell index={2} align="right">{formatVnd(value)}</Table.Summary.Cell></Table.Summary.Row>)}
                <Table.Summary.Row><Table.Summary.Cell index={0} colSpan={2}><strong>Tổng cộng</strong></Table.Summary.Cell><Table.Summary.Cell index={2} align="right"><strong>{formatVnd(order.total)}</strong></Table.Summary.Cell></Table.Summary.Row>
              </>
            )}
          />
          <Modal open={shipping} title={`Giao đơn ${order.code}`} okText="Bàn giao" cancelText="Hủy" confirmLoading={move.isPending} onCancel={() => setShipping(false)} onOk={form.submit}>
            <Form form={form} layout="vertical" initialValues={{ carrier: 'Giao Hàng Nhanh' }} onFinish={(input) => move.mutate({ status: 'shipped', ...input })}>
              <Form.Item label="Đơn vị vận chuyển" name="carrier"><Select options={['Giao Hàng Nhanh', 'Giao Hàng Tiết Kiệm', 'Viettel Post', 'Cửa hàng tự giao'].map((value) => ({ value, label: value }))} /></Form.Item>
              <Form.Item label="Mã vận đơn" name="trackingCode" extra="Khách thấy mã này trong trang đơn hàng"><Input maxLength={40} /></Form.Item>
            </Form>
          </Modal>
          <Timeline items={order.events.map((event) => ({ children: <>{statusLabel(event.status)}<br /><Typography.Text type="secondary">{formatTime(event.createdAt)} · {event.actor}</Typography.Text></> }))} />
        </Flex>
      )}
    </Drawer>
  );
}
