import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Col, Flex, Form, Input, Modal, Popconfirm, Row, Select, Switch, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { BookPicker } from '../components/BookPicker';
import { Motif, artOptions } from '../components/Motif';
import { PageTitle } from '../components/PageTitle';
import { get, send } from '../lib/api';
import { useSave } from '../lib/hooks';
import type { CollectionRow } from '../lib/types';

type Chosen = Pick<CollectionRow['books'][number], 'id' | 'title' | 'author' | 'note'>;

export function Collections() {
  const [editing, setEditing] = useState<CollectionRow | 'new'>();
  const { data } = useQuery({ queryKey: ['collections'], queryFn: () => get<CollectionRow[]>('/admin/collections') });
  const remove = useSave((id: string) => send('delete', `/admin/collections/${id}`), { success: 'Đã xóa tủ sách', refresh: ['collections'] });
  return (
    <>
      <PageTitle title="Tủ sách chủ đề"><Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>Lập tủ mới</Button></PageTitle>
      <Row gutter={[16, 16]}>
        {data?.map((row) => {
          const out = row.books.filter((book) => !book.active || !book.stock).length;
          return (
            <Col key={row.id} xs={24} md={12} xl={8}>
              <Card cover={<Motif art={row.art} tiles={3} style={{ height: 96, width: '100%' }} />} actions={[<a key="xem" href={`/tu-sach/${row.slug}`} target="_blank" rel="noreferrer">Xem</a>, <Button key="sua" type="text" onClick={() => setEditing(row)}>Sửa</Button>, <Popconfirm key="xoa" title="Xóa tủ này? Sách vẫn còn trong kho." okText="Xóa" cancelText="Hủy" onConfirm={() => remove.mutateAsync(row.id)}><Button type="text" danger>Xóa</Button></Popconfirm>]} style={{ height: '100%' }}>
                <Card.Meta title={<Flex justify="space-between" gap="small">{row.title}<span>{row.featured && <Tag color="gold">Trang chủ</Tag>}</span></Flex>} description={row.intro} />
                <Typography.Paragraph style={{ margin: '12px 0 0' }} ellipsis={{ rows: 2 }}>{row.books.length} cuốn: {row.books.map((book) => book.title).join(', ')}</Typography.Paragraph>
                {out > 0 && <Tag color="orange" style={{ marginTop: 8 }}>{out} cuốn đang hết hàng</Tag>}
              </Card>
            </Col>
          );
        })}
      </Row>
      <Editor row={editing} onClose={() => setEditing(undefined)} />
    </>
  );
}

function Editor({ row, onClose }: { row?: CollectionRow | 'new'; onClose(): void }) {
  const [form] = Form.useForm<{ title: string; intro: string; art: string; featured: boolean }>();
  const [books, setBooks] = useState<Chosen[]>([]);
  const current = row === 'new' ? undefined : row;
  const save = useSave(
    (input: object) => {
      const data = { ...input, books: books.map(({ id, note }) => ({ bookId: id, note })) };
      return current ? send('put', `/admin/collections/${current.id}`, data) : send('post', '/admin/collections', data);
    },
    { success: 'Đã lưu tủ sách', refresh: ['collections'], onDone: onClose },
  );
  useEffect(() => {
    if (!row) return;
    form.resetFields();
    if (current) form.setFieldsValue(current);
    setBooks(current?.books ?? []);
  }, [row, current, form]);
  const move = (index: number, step: number) => setBooks((list) => {
    const next = [...list];
    const [book] = next.splice(index, 1);
    next.splice(index + step, 0, book!);
    return next;
  });
  return (
    <Modal open={Boolean(row)} title={current ? 'Sửa tủ sách' : 'Lập tủ sách'} width={780} okText="Lưu" cancelText="Hủy" okButtonProps={{ disabled: !books.length }} confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit} forceRender>
      <Form form={form} layout="vertical" onFinish={save.mutate} initialValues={{ art: 'van-hoc-viet-nam', featured: true }}>
        <Row gutter={16}>
          <Col span={12}><Form.Item label="Tên tủ" name="title" rules={[{ required: true, min: 3, message: 'Nhập tên tủ' }]}><Input maxLength={80} /></Form.Item></Col>
          <Col span={8}><Form.Item label="Họa tiết" name="art"><Select options={artOptions} /></Form.Item></Col>
          <Col span={4}><Form.Item label="Trang chủ" name="featured" valuePropName="checked"><Switch /></Form.Item></Col>
          <Col span={24}><Form.Item label="Lời giới thiệu" name="intro" rules={[{ required: true, min: 10, message: 'Viết ít nhất 10 ký tự' }]}><Input.TextArea rows={2} maxLength={400} showCount /></Form.Item></Col>
        </Row>
      </Form>
      <Typography.Title level={5}>Sách trong tủ, theo thứ tự hiện</Typography.Title>
      <BookPicker onPick={(book) => setBooks((list) => (list.some((item) => item.id === book.id) ? list : [...list, { id: book.id, title: book.title, author: book.author, note: '' }]))} />
      <Flex vertical gap={8} style={{ marginTop: 12 }}>
        {books.map((book, index) => (
          <Flex key={book.id} gap="small" align="center">
            <Button size="small" type="text" icon={<ArrowUpOutlined />} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Đưa ${book.title} lên`} />
            <Button size="small" type="text" icon={<ArrowDownOutlined />} disabled={index === books.length - 1} onClick={() => move(index, 1)} aria-label={`Đưa ${book.title} xuống`} />
            <span style={{ flex: '0 0 220px' }}>{book.title}</span>
            <Input value={book.note} maxLength={240} placeholder="Vì sao chọn cuốn này" aria-label={`Ghi chú cho ${book.title}`} onChange={(event) => setBooks((list) => list.map((item) => (item.id === book.id ? { ...item, note: event.target.value } : item)))} />
            <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => setBooks((list) => list.filter((item) => item.id !== book.id))} aria-label={`Bỏ ${book.title}`} />
          </Flex>
        ))}
      </Flex>
    </Modal>
  );
}
