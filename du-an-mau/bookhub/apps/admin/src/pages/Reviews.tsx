import { useQuery } from '@tanstack/react-query';
import { Button, Card, Empty, Flex, Input, Pagination, Rate, Segmented, Select, Typography } from 'antd';
import { useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import type { Paged, ReviewRow } from '../lib/types';

export function Reviews() {
  const [status, setStatus] = useState('pending');
  const [rating, setRating] = useState<number>();
  const paging = usePage(10);
  const { data } = useQuery({ queryKey: ['reviews', status, rating, paging.page], queryFn: () => get<Paged<ReviewRow>>('/admin/reviews', { status, rating, page: paging.page, size: paging.size }) });
  return (
    <>
      <PageTitle title="Đánh giá của khách">
        <Select allowClear placeholder="Mọi mức sao" value={rating} onChange={(value) => { setRating(value); paging.reset(); }} options={[5, 4, 3, 2, 1].map((value) => ({ value, label: `${value} sao` }))} style={{ width: 130 }} />
        <Segmented value={status} onChange={(value) => { setStatus(value); paging.reset(); }} options={[{ value: 'pending', label: 'Chờ duyệt' }, { value: 'approved', label: 'Đang hiện' }, { value: 'rejected', label: 'Đã ẩn' }]} />
      </PageTitle>
      {data?.total === 0 && <Empty description="Không có đánh giá nào" />}
      <Flex vertical gap="middle">{data?.items.map((review) => <Review key={review.id} review={review} status={status} />)}</Flex>
      <Flex justify="end" style={{ marginTop: 16 }}><Pagination {...paging.pagination(data?.total)} hideOnSinglePage /></Flex>
    </>
  );
}

function Review({ review, status }: { review: ReviewRow; status: string }) {
  const [reply, setReply] = useState(review.reply ?? '');
  const [writing, setWriting] = useState(false);
  const decide = useSave((next: 'approved' | 'rejected') => send('patch', `/admin/reviews/${review.id}`, { status: next }), { success: 'Đã cập nhật đánh giá', refresh: ['reviews', 'dashboard'] });
  const answer = useSave(() => send('put', `/admin/reviews/${review.id}/reply`, { reply }), { success: reply ? 'Đã đăng lời đáp' : 'Đã gỡ lời đáp', refresh: ['reviews'], onDone: () => setWriting(false) });
  return (
    <Card size="small">
      <Flex justify="space-between" gap="large" wrap>
        <div style={{ flex: '1 1 420px' }}>
          <Typography.Link strong href={`/sach/${review.book.slug}#danh-gia`} target="_blank">{review.book.title}</Typography.Link> <Rate disabled value={review.rating} style={{ fontSize: 14 }} />
          <Typography.Paragraph style={{ margin: '8px 0', fontSize: 16 }}>{review.comment}</Typography.Paragraph>
          <Typography.Text type="secondary">{review.user.name}, {formatTime(review.createdAt)}{review._count.votes > 0 && `, ${review._count.votes} người thấy hữu ích`}</Typography.Text>
          {review.reply && !writing && <div className="reply"><strong>Nhà sách:</strong> {review.reply}</div>}
        </div>
        <Flex gap="small">
          {status === 'approved' && <Button onClick={() => setWriting(!writing)}>{review.reply ? 'Sửa lời đáp' : 'Trả lời'}</Button>}
          {status !== 'approved' && <Button type="primary" loading={decide.isPending} onClick={() => decide.mutate('approved')}>Cho hiện</Button>}
          {status !== 'rejected' && <Button loading={decide.isPending} onClick={() => decide.mutate('rejected')}>Ẩn</Button>}
        </Flex>
      </Flex>
      {writing && (
        <Flex gap="small" align="end" style={{ marginTop: 12 }}>
          <Input.TextArea autoFocus autoSize={{ minRows: 2, maxRows: 6 }} maxLength={600} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Để trống rồi lưu là gỡ lời đáp" aria-label={`Trả lời ${review.user.name}`} />
          <Button type="primary" disabled={reply === (review.reply ?? '')} loading={answer.isPending} onClick={() => answer.mutate(undefined)}>Lưu</Button>
        </Flex>
      )}
    </Card>
  );
}
