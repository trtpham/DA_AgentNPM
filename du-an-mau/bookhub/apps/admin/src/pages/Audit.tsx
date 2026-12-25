import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Table } from 'antd';
import { PageTitle } from '../components/PageTitle';
import { statusLabel } from '../components/StatusTag';
import { get } from '../lib/api';
import { formatTime } from '../lib/format';
import { usePage } from '../lib/hooks';
import type { AuditRow, Paged } from '../lib/types';

const ACTIONS: Record<string, string> = {
  'order.status': 'Đổi trạng thái đơn',
  'order.counter': 'Bán tại quầy',
  'book.create': 'Thêm sách',
  'book.update': 'Sửa sách',
  'book.cover': 'Đổi ảnh bìa',
  'book.import': 'Nhập CSV',
  'stock.receive': 'Nhập hàng',
  'stock.adjust': 'Kiểm kê',
  'coupon.save': 'Lưu mã giảm giá',
  'review.approved': 'Cho hiện đánh giá',
  'review.rejected': 'Ẩn đánh giá',
  'return.approve': 'Duyệt trả hàng',
  'return.reject': 'Từ chối trả hàng',
  'user.update': 'Sửa tài khoản',
  'user.create': 'Tạo tài khoản nhân viên',
  'supplier.save': 'Lưu nhà cung cấp',
  'purchase.create': 'Lập phiếu nhập',
  'purchase.receive': 'Nhận hàng theo phiếu',
  'purchase.cancel': 'Hủy phiếu nhập',
  'post.create': 'Viết bài',
  'post.update': 'Sửa bài',
  'post.delete': 'Xóa bài',
  'message.reply': 'Trả lời khách',
  'shop.settings': 'Sửa cài đặt cửa hàng',
  'notice.broadcast': 'Gửi thông báo',
  'review.reply': 'Trả lời đánh giá',
  'question.answer': 'Trả lời câu hỏi',
  'question.delete': 'Xóa câu hỏi',
  'collection.create': 'Lập tủ sách',
  'collection.update': 'Sửa tủ sách',
  'collection.delete': 'Xóa tủ sách',
  'event.create': 'Tạo sự kiện',
  'event.update': 'Sửa sự kiện',
  'event.delete': 'Xóa sự kiện',
  'author.update': 'Sửa tác giả',
};

const FIELDS: Record<string, string> = { status: 'trạng thái', total: 'tổng tiền', amount: 'số tiền', value: 'giá trị', quantity: 'số lượng', stock: 'tồn', role: 'vai trò', price: 'giá', active: 'đang bật', supplier: 'nhà cung cấp', lines: 'số đầu sách', created: 'thêm mới', updated: 'cập nhật', errors: 'dòng lỗi', guests: 'khách đã giữ chỗ', reason: 'lý do', count: 'số người nhận' };
const show = (value: unknown): string => (typeof value === 'boolean' ? (value ? 'có' : 'không') : typeof value === 'number' ? value.toLocaleString('vi-VN') : typeof value === 'string' ? statusLabel(value) : JSON.stringify(value));

/** Mảng hai phần tử là giá trị trước và sau; chỉ ghi khi có thay đổi. */
const describe = (detail: object) => Object.entries(detail).flatMap(([key, value]) => {
  const name = FIELDS[key] ?? key;
  if (Array.isArray(value) && value.length === 2) return value[0] === value[1] ? [] : [`${name}: ${show(value[0])} thành ${show(value[1])}`];
  return [`${name}: ${show(value)}`];
}).join(', ');

export function Audit() {
  const paging = usePage(20);
  const { data, isLoading } = useQuery({ queryKey: ['audit', paging.page], queryFn: () => get<Paged<AuditRow>>('/admin/dashboard/audit', { page: paging.page, size: paging.size }), placeholderData: keepPreviousData });
  return (
    <>
      <PageTitle title="Nhật ký thao tác" />
      <Table
        size="small"
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items}
        pagination={paging.pagination(data?.total)}
        locale={{ emptyText: 'Chưa có thao tác nào' }}
        columns={[
          { title: 'Lúc', dataIndex: 'createdAt', render: formatTime },
          { title: 'Người làm', dataIndex: 'actor' },
          { title: 'Thao tác', dataIndex: 'action', render: (action: string) => ACTIONS[action] ?? action },
          { title: 'Đối tượng', dataIndex: 'target' },
          { title: 'Chi tiết', dataIndex: 'detail', render: (detail: object | null) => detail && describe(detail) },
        ]}
      />
    </>
  );
}
