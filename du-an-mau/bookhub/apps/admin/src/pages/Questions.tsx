import { useQuery } from '@tanstack/react-query';
import { Button, Card, Empty, Flex, Input, Pagination, Popconfirm, Segmented, Typography } from 'antd';
import { useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { formatTime } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import type { Paged, QuestionRow } from '../lib/types';

/** Câu hỏi của khách ở trang sách. Trả lời xong thì hiện công khai và khách được báo. */
export function Questions() {
  const [open, setOpen] = useState(true);
  const paging = usePage(10);
  const { data } = useQuery({ queryKey: ['questions', open, paging.page], queryFn: () => get<Paged<QuestionRow>>('/admin/questions', { open, page: paging.page, size: paging.size }) });
  return (
    <>
      <PageTitle title="Hỏi đáp về sách"><Segmented value={open} onChange={(value) => { setOpen(value); paging.reset(); }} options={[{ value: true, label: 'Chờ trả lời' }, { value: false, label: 'Đang hiện' }]} /></PageTitle>
      {data?.total === 0 && <Empty description={open ? 'Đã trả lời hết' : 'Chưa có câu nào'} />}
      <Flex vertical gap="middle">{data?.items.map((question) => <Question key={question.id} question={question} />)}</Flex>
      <Flex justify="end" style={{ marginTop: 16 }}><Pagination {...paging.pagination(data?.total)} hideOnSinglePage /></Flex>
    </>
  );
}

const READY = ['Còn hàng ạ, bạn đặt trong ngày thì mai giao.', 'Bản này bìa mềm, giấy vàng chống lóa ạ.', 'Có tranh minh họa đen trắng trong sách ạ.'];

function Question({ question }: { question: QuestionRow }) {
  const [answer, setAnswer] = useState(question.answer ?? '');
  const save = useSave(() => send('put', `/admin/questions/${question.id}/answer`, { answer }), { success: 'Đã lưu câu trả lời', refresh: ['questions'] });
  const remove = useSave(() => send('delete', `/admin/questions/${question.id}`), { success: 'Đã xóa câu hỏi', refresh: ['questions'] });
  return (
    <Card size="small" title={<a href={`/sach/${question.book.slug}`} target="_blank" rel="noreferrer">{question.book.title}</a>} extra={<Popconfirm title="Xóa hẳn câu hỏi này?" okText="Xóa" cancelText="Hủy" onConfirm={() => remove.mutateAsync(undefined)}><Button size="small" danger type="text">Xóa</Button></Popconfirm>}>
      <Typography.Paragraph style={{ fontSize: 17, marginBottom: 4 }}>{question.body}</Typography.Paragraph>
      <Typography.Text type="secondary">{question.user.name}, {formatTime(question.createdAt)}{question.answeredBy && `. ${question.answeredBy} trả lời ${formatTime(question.answeredAt!)}`}</Typography.Text>
      {!question.answer && <Flex gap="small" wrap style={{ marginTop: 10 }}>{READY.map((text) => <Button key={text} size="small" onClick={() => setAnswer(text)}>{text}</Button>)}</Flex>}
      <Flex gap="small" align="end" style={{ marginTop: 10 }}>
        <Input.TextArea autoSize={{ minRows: 2, maxRows: 6 }} maxLength={1_000} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Viết câu trả lời" aria-label={`Trả lời ${question.user.name}`} />
        <Button type="primary" disabled={answer.trim().length < 3 || answer === question.answer} loading={save.isPending} onClick={() => save.mutate(undefined)}>{question.answer ? 'Lưu' : 'Trả lời'}</Button>
      </Flex>
    </Card>
  );
}
