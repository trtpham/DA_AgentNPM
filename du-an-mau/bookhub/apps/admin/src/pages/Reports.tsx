import { DownloadOutlined } from '@ant-design/icons';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { App, Button, Card, Col, Input, Row, Segmented, Statistic, Table } from 'antd';
import { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageTitle } from '../components/PageTitle';
import { get, saveBlob } from '../lib/api';
import { formatCompact, formatVnd } from '../lib/format';
import type { ReportGroup, SalesReport } from '../lib/types';

const GROUPS: { value: ReportGroup; label: string }[] = [
  { value: 'category', label: 'Thể loại' },
  { value: 'book', label: 'Sách' },
  { value: 'author', label: 'Tác giả' },
  { value: 'customer', label: 'Khách hàng' },
  { value: 'province', label: 'Tỉnh, thành' },
  { value: 'payment', label: 'Thanh toán' },
];
const day = (offset = 0) => new Date(Date.now() + 7 * 3_600_000 - offset * 86_400_000).toISOString().slice(0, 10);

/** Mỗi cách nhóm là một trang tính trong cùng tệp Excel. */
async function exportReport(report: SalesReport, from: string, to: string) {
  const { default: ExcelJS } = await import('exceljs');
  const book = new ExcelJS.Workbook();
  for (const group of GROUPS) {
    const sheet = book.addWorksheet(group.label.replaceAll(',', ''));
    sheet.columns = [
      { header: group.label, key: 'label', width: 44 },
      { header: 'Số đơn', key: 'orders', width: 10 },
      { header: 'Số cuốn', key: 'quantity', width: 10 },
      { header: 'Doanh thu', key: 'revenue', width: 16, style: { numFmt: '#,##0' } },
      { header: 'Lãi gộp', key: 'profit', width: 16, style: { numFmt: '#,##0' } },
    ];
    sheet.getRow(1).font = { bold: true };
    sheet.addRows(report[group.value]);
  }
  saveBlob(new Blob([await book.xlsx.writeBuffer()]), `bao-cao-${from}-${to}.xlsx`);
}

export function Reports() {
  const { message } = App.useApp();
  const [from, setFrom] = useState(day(29));
  const [to, setTo] = useState(day());
  const [group, setGroup] = useState<ReportGroup>('category');
  const { data, isFetching } = useQuery({ queryKey: ['report', from, to], queryFn: () => get<SalesReport>('/admin/reports/sales', { from, to }), enabled: Boolean(from && to && from <= to), placeholderData: keepPreviousData });
  const rows = data?.[group] ?? [];
  const short = (label: string) => (label.length > 24 ? `${label.slice(0, 23)}…` : label);
  return (
    <>
      <PageTitle title="Báo cáo bán hàng">
        <Input type="date" aria-label="Từ ngày" value={from} max={to} onChange={(event) => setFrom(event.target.value)} style={{ width: 150 }} />
        <Input type="date" aria-label="Đến ngày" value={to} min={from} max={day()} onChange={(event) => setTo(event.target.value)} style={{ width: 150 }} />
        <Button icon={<DownloadOutlined />} disabled={!data} onClick={() => exportReport(data!, from, to).catch((error: Error) => message.error(error.message))}>Xuất Excel</Button>
      </PageTitle>
      <Row gutter={[16, 16]}>
        {([['Doanh thu sách', formatVnd(data?.sum.revenue ?? 0)], ['Lãi gộp', formatVnd(data?.sum.profit ?? 0)], ['Số đơn', data?.sum.orders ?? 0], ['Số cuốn', data?.sum.quantity ?? 0], ['Đã giảm giá', formatVnd(data?.sum.discount ?? 0)], ['Phí giao đã thu', formatVnd(data?.sum.shipping ?? 0)]] as const).map(([title, value]) => (
          <Col key={title} xs={12} xl={4}><Card size="small"><Statistic title={title} value={value} valueStyle={{ fontSize: 20 }} /></Card></Col>
        ))}
      </Row>
      <Card style={{ marginTop: 16 }} title={<Segmented value={group} onChange={setGroup} options={GROUPS} />}>
        <ResponsiveContainer width="100%" height={Math.max(120, Math.min(rows.length, 10) * 32)}>
          <BarChart data={rows.slice(0, 10).map((row) => ({ ...row, short: short(row.label) }))} layout="vertical" margin={{ left: 60, right: 60 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="short" width={150} tickLine={false} axisLine={false} />
            <Tooltip formatter={(value: number) => [formatVnd(value), 'Doanh thu']} />
            <Bar dataKey="revenue" fill="#1f4f4a" radius={[0, 4, 4, 0]} barSize={16} label={{ position: 'right', formatter: formatCompact }} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
        <Table
          size="small"
          rowKey="key"
          loading={isFetching && !data}
          dataSource={rows}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          columns={[
            { title: GROUPS.find((item) => item.value === group)!.label, dataIndex: 'label' },
            { title: 'Số đơn', dataIndex: 'orders', align: 'right', sorter: (a, b) => a.orders - b.orders },
            { title: 'Số cuốn', dataIndex: 'quantity', align: 'right', sorter: (a, b) => a.quantity - b.quantity },
            { title: 'Doanh thu', dataIndex: 'revenue', align: 'right', render: formatVnd, sorter: (a, b) => a.revenue - b.revenue },
            { title: 'Lãi gộp', dataIndex: 'profit', align: 'right', render: formatVnd, sorter: (a, b) => a.profit - b.profit },
          ]}
        />
      </Card>
    </>
  );
}
