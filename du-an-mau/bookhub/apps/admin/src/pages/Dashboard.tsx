import { useQuery } from '@tanstack/react-query';
import { Card, Col, Flex, List, Row, Segmented, Skeleton, Table, Tag } from 'antd';
import { type ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Motif } from '../components/Motif';
import { PageTitle } from '../components/PageTitle';
import { statusLabel } from '../components/StatusTag';
import { get, session } from '../lib/api';
import { change, formatCompact, formatDay, formatVnd } from '../lib/format';
import type { Overview } from '../lib/types';

const ACCENT = '#1f4f4a';
const GRID = '#dce3df';

interface Todo {
  orders: number;
  returns: number;
  reviews: number;
  messages: number;
  chats: number;
  questions: number;
}

const JOBS: [key: keyof Todo, to: string, label: string][] = [
  ['orders', '/don-hang', 'đơn chờ đóng gói'],
  ['chats', '/tro-chuyen', 'tin nhắn chưa đọc'],
  ['questions', '/hoi-dap', 'câu hỏi về sách'],
  ['messages', '/hop-thu', 'thư chờ trả lời'],
  ['reviews', '/danh-gia', 'đánh giá chờ duyệt'],
  ['returns', '/tra-hang', 'yêu cầu trả hàng'],
];

/** Việc của hôm nay: doanh số tới lúc này và những gì đang chờ người làm. */
function Today({ total, orders }: Overview['today']) {
  const { data: todo } = useQuery({ queryKey: ['todo'], queryFn: () => get<Todo>('/admin/dashboard/todo') });
  const hour = new Date().getHours();
  return (
    <section className="today">
      <Motif art="khoa-hoc" tiles={4} style={{ height: '100%', width: '100%', position: 'absolute', inset: 0, opacity: 0.22 }} />
      <div>
        <p style={{ margin: 0 }}>Chào buổi {hour < 11 ? 'sáng' : hour < 13 ? 'trưa' : hour < 18 ? 'chiều' : 'tối'}, {session.user?.name}. Hôm nay tới lúc này:</p>
        <p className="big" style={{ margin: '6px 0 0' }}>{formatVnd(total)}</p>
        <p style={{ margin: 0 }}>từ {orders} đơn đã trả tiền hoặc đang giao</p>
      </div>
      <div className="todo">{JOBS.map(([key, to, label]) => <Link key={key} to={to} data-none={!todo?.[key]}><strong>{todo?.[key] ?? 0}</strong>{label}</Link>)}</div>
    </section>
  );
}

/** Ô số liệu nền màu, có đường nhỏ cho thấy đà của cả kỳ. */
function Kpi({ title, value, ground, ink, trend, children }: { title: string; value: string; ground: string; ink: string; trend?: number[]; children: ReactNode }) {
  const top = Math.max(1, ...(trend ?? []));
  const points = trend?.map((point, index) => `${((index / Math.max(1, trend.length - 1)) * 100).toFixed(1)},${(30 - (point / top) * 27).toFixed(1)}`).join(' ');
  return (
    <div className="kpi" style={{ background: ground, color: ink }}>
      <p>{title}</p>
      <p className="big" style={{ fontSize: 42 }}>{value}</p>
      {points && <svg viewBox="0 0 100 31" preserveAspectRatio="none" aria-hidden style={{ width: '100%', height: 34, display: 'block', margin: '6px 0' }}><polyline points={points} fill="none" stroke={ink} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>}
      {children}
    </div>
  );
}

function Delta({ now, before }: { now: number; before: number }) {
  const percent = change(now, before);
  if (percent === null) return <p>Kỳ trước chưa có số liệu</p>;
  return <p>{`${percent >= 0 ? '▲ Tăng' : '▼ Giảm'} ${Math.abs(percent).toFixed(1).replace('.', ',')}% so với kỳ trước`}</p>;
}

function Queues() {
  const { data } = useQuery({ queryKey: ['queues'], queryFn: () => get<Record<string, { waiting: number; active: number; failed: number }>>('/admin/dashboard/queues'), refetchInterval: 5_000 });
  const names: Record<string, string> = { invoice: 'Hóa đơn PDF', cover: 'Ảnh bìa', mail: 'Thư báo' };
  return (
    <Card title="Việc chạy nền" size="small">
      {Object.entries(data ?? {}).map(([name, counts]) => (
        <Flex key={name} justify="space-between" style={{ padding: '6px 0' }}>
          <span>{names[name] ?? name}</span>
          <span>
            {counts.waiting + counts.active > 0 && <Tag color="blue">{counts.waiting + counts.active} đang chờ</Tag>}
            <Tag color={counts.failed ? 'red' : 'green'}>{counts.failed ? `${counts.failed} lỗi` : 'Bình thường'}</Tag>
          </span>
        </Flex>
      ))}
    </Card>
  );
}

export function Dashboard() {
  const [days, setDays] = useState(30);
  const { data } = useQuery({ queryKey: ['dashboard', days], queryFn: () => get<Overview>('/admin/dashboard', { days }), refetchInterval: 15_000 });
  if (!data) return <Skeleton active />;
  return (
    <>
      <PageTitle title="Tổng quan">
        <Segmented value={days} onChange={setDays} options={[{ label: '7 ngày', value: 7 }, { label: '30 ngày', value: 30 }, { label: '90 ngày', value: 90 }]} />
      </PageTitle>
      <Today {...data.today} />
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12} xl={6}><Kpi title="Doanh thu" value={formatVnd(data.revenue)} ground="#1f4f4a" ink="#ffffff" trend={data.series.map((point) => point.total)}><Delta now={data.revenue} before={data.previousRevenue} /></Kpi></Col>
        <Col xs={24} md={12} xl={6}><Kpi title="Đơn hàng" value={String(data.orders)} ground="#dca541" ink="#1d211f" trend={data.series.map((point) => point.orders)}><Delta now={data.orders} before={data.previousOrders} /></Kpi></Col>
        <Col xs={24} md={12} xl={6}><Kpi title="Lãi gộp" value={formatVnd(data.profit)} ground="#ffffff" ink="#1d211f"><p>Tiền sách trừ giá vốn, bằng {data.revenue ? Math.round((data.profit / data.revenue) * 100) : 0}% doanh thu</p></Kpi></Col>
        <Col xs={24} md={12} xl={6}><Kpi title="Khách mới" value={String(data.customers)} ground="#ffffff" ink="#1d211f"><p>Trung bình mỗi đơn {formatVnd(data.orders ? Math.round(data.revenue / data.orders) : 0)}</p></Kpi></Col>
        <Col xs={24} xl={16}>
          <Card title="Doanh thu theo ngày">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={data.series} margin={{ left: 8, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="day" tickFormatter={formatDay} tickLine={false} axisLine={{ stroke: GRID }} minTickGap={28} />
                <YAxis tickFormatter={formatCompact} tickLine={false} axisLine={false} width={64} />
                <Tooltip formatter={(value: number) => [formatVnd(value), 'Doanh thu']} labelFormatter={(day: string) => `Ngày ${formatDay(day)}`} />
                <Area type="monotone" dataKey="total" stroke={ACCENT} strokeWidth={2} fill={ACCENT} fillOpacity={0.12} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="Đơn theo trạng thái">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.byStatus.map((row) => ({ ...row, label: statusLabel(row.status) })).sort((a, b) => b.count - a.count)} layout="vertical" margin={{ left: 24, right: 44 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="label" width={104} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => [value, 'Số đơn']} />
                <Bar dataKey="count" fill={ACCENT} radius={[0, 4, 4, 0]} barSize={16} label={{ position: 'right' }} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} xl={16}>
          <Card title="Sách bán chạy" styles={{ body: { padding: 0 } }}>
            <Table
              size="small"
              rowKey="id"
              pagination={false}
              dataSource={data.topBooks}
              columns={[
                { title: 'Sách', dataIndex: 'title' },
                { title: 'Đã bán', dataIndex: 'quantity', align: 'right' },
                { title: 'Doanh thu', dataIndex: 'revenue', align: 'right', render: formatVnd },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="Doanh thu theo thể loại">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.byCategory.map((row) => ({ ...row, text: formatCompact(row.revenue) }))} layout="vertical" margin={{ left: 34, right: 52 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={112} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => [formatVnd(value), 'Doanh thu']} />
                <Bar dataKey="revenue" fill={ACCENT} radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}><LabelList dataKey="text" position="right" /></Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} xl={24}>
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={14}><Card title="Sắp hết hàng" size="small" extra={<Link to="/kho">Mở kho</Link>}>
              <List
                size="small"
                grid={{ gutter: 24, xs: 1, md: 2 }}
                dataSource={data.lowStock}
                locale={{ emptyText: 'Không có sách nào sắp hết' }}
                renderItem={(book) => (
                  <List.Item extra={<Tag color={book.stock ? 'orange' : 'red'}>{book.stock ? `Còn ${book.stock}` : 'Hết hàng'}</Tag>} style={{ paddingInline: 0 }}>
                    {book.title}
                  </List.Item>
                )}
              />
            </Card></Col>
            <Col xs={24} lg={10}><Queues /></Col>
          </Row>
        </Col>
      </Row>
    </>
  );
}
