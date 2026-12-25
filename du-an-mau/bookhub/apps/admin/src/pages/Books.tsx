import { DownloadOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { MOODS, READERS, isValidIsbn13 } from '@bookhub/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { App, Button, Col, Flex, Form, Image, Input, InputNumber, Modal, Row, Select, Switch, Table, Tag, Typography, Upload } from 'antd';
import { useEffect, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { download, get, send, upload } from '../lib/api';
import { formatVnd } from '../lib/format';
import { usePage, useSave } from '../lib/hooks';
import { useFind } from '../lib/useFind';
import type { BookRow, Category, Paged } from '../lib/types';

type Inputs = Omit<BookRow, 'id' | 'stock' | 'sold' | 'cover' | 'category'>;

const toDay = (iso: string | null) => iso?.slice(0, 10) ?? null;
interface ImportResult {
  created: number;
  updated: number;
  errors: { line: number; error: string }[];
}

const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: () => get<Category[]>('/books/categories'), staleTime: Infinity });

export function Books() {
  const { message, modal } = App.useApp();
  const [category, setCategory] = useState<string>();
  const [editing, setEditing] = useState<BookRow | 'new'>();
  const paging = usePage(12);
  const { q, field } = useFind(paging.reset);
  const categories = useCategories();
  const filter = { q: q || undefined, category };
  const { data, isFetching } = useQuery({ queryKey: ['books', filter, paging.page], queryFn: () => get<Paged<BookRow>>('/admin/books', { ...filter, page: paging.page, size: paging.size }), placeholderData: keepPreviousData });
  const importCsv = useSave((file: File) => upload<ImportResult>('/admin/books/import', 'file', file), {
    success: ({ created, updated }) => `Đã thêm ${created} và cập nhật ${updated} cuốn`,
    refresh: ['books', 'categories'],
    onDone: ({ errors }) => errors.length && modal.warning({ title: `${errors.length} dòng chưa nhập được`, content: errors.slice(0, 10).map((row) => <div key={row.line}>Dòng {row.line}: {row.error}</div>) }),
  });
  const sendCover = useSave(({ id, file }: { id: string; file: File }) => upload(`/admin/books/${id}/cover`, 'cover', file), { success: 'Đã nhận ảnh, bìa mới sẽ hiện sau vài giây', refresh: [] });
  return (
    <>
      <PageTitle title="Sách">
        <Input.Search allowClear placeholder="Tên, tác giả, ISBN" {...field} style={{ width: 240 }} />
        <Select allowClear placeholder="Mọi thể loại" value={category} onChange={(value) => { setCategory(value); paging.reset(); }} options={categories.data?.map((item) => ({ value: item.slug, label: item.name }))} style={{ width: 190 }} />
        <Upload accept=".csv" showUploadList={false} beforeUpload={(file) => { importCsv.mutate(file); return false; }}>
          <Button icon={<UploadOutlined />} loading={importCsv.isPending}>Nhập CSV</Button>
        </Upload>
        <Button icon={<DownloadOutlined />} onClick={() => download('/admin/books/export.csv', 'sach.csv').catch((error: Error) => message.error(error.message))}>Xuất CSV</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>Thêm sách</Button>
      </PageTitle>
      <Table
        rowKey="id"
        loading={isFetching && !data}
        dataSource={data?.items}
        pagination={paging.pagination(data?.total)}
        columns={[
          { title: 'Bìa', width: 72, render: (_, book) => (book.cover ? <Image src={book.cover} width={40} alt={`Bìa ${book.title}`} /> : null) },
          { title: 'Sách', render: (_, book) => <>{book.title}<br /><Typography.Text type="secondary">{book.author}</Typography.Text></> },
          { title: 'ISBN', dataIndex: 'isbn' },
          { title: 'Thể loại', dataIndex: ['category', 'name'] },
          { title: 'Đã bán', dataIndex: 'sold', align: 'right' },
          { title: 'Giá vốn', dataIndex: 'cost', align: 'right', render: formatVnd },
          { title: 'Giá bán', dataIndex: 'price', align: 'right', render: (price: number, book) => (book.salePrice ? <><Typography.Text type="danger">{formatVnd(book.salePrice)}</Typography.Text><br /><Typography.Text delete type="secondary">{formatVnd(price)}</Typography.Text></> : formatVnd(price)) },
          { title: 'Tồn', dataIndex: 'stock', align: 'right', render: (stock: number) => (stock <= 5 ? <Tag color={stock ? 'orange' : 'red'}>{stock}</Tag> : stock) },
          { title: '', render: (_, book) => (book.active ? null : <Tag>Ngừng bán</Tag>) },
          {
            title: '',
            align: 'right',
            render: (_, book) => (
              <Flex gap="small" justify="end">
                <Upload accept="image/jpeg,image/png" showUploadList={false} beforeUpload={(file) => { sendCover.mutate({ id: book.id, file }); return false; }}><Button size="small">Đổi bìa</Button></Upload>
                <Button size="small" onClick={() => setEditing(book)}>Sửa</Button>
              </Flex>
            ),
          },
        ]}
      />
      <BookForm book={editing} onClose={() => setEditing(undefined)} />
    </>
  );
}

function BookForm({ book, onClose }: { book?: BookRow | 'new'; onClose(): void }) {
  const [form] = Form.useForm<Inputs>();
  const categories = useCategories();
  const current = book === 'new' ? undefined : book;
  const save = useSave((input: Inputs) => (current ? send('patch', `/admin/books/${current.id}`, input) : send('post', '/admin/books', input)), { success: current ? 'Đã lưu sách' : 'Đã thêm sách, bìa đang được vẽ', refresh: ['books', 'categories'], onDone: onClose });
  useEffect(() => {
    if (!book) return;
    form.resetFields();
    if (current) form.setFieldsValue({ ...current, saleEndsAt: toDay(current.saleEndsAt) });
  }, [book, current, form]);
  const money = { min: 0, step: 1_000, style: { width: '100%' }, addonAfter: 'đ' };
  return (
    <Modal open={Boolean(book)} title={current ? 'Sửa sách' : 'Thêm sách'} width={720} okText="Lưu" cancelText="Hủy" confirmLoading={save.isPending} onCancel={onClose} onOk={form.submit} forceRender>
      <Form form={form} layout="vertical" onFinish={(input) => save.mutate({ ...input, saleEndsAt: input.saleEndsAt ? `${input.saleEndsAt}T23:59:59+07:00` : null })} initialValues={{ active: true, featured: false, grams: 300, leadTimeDays: 5, packSize: 10, publisher: '', description: '', about: '', fit: '', tags: [], sample: '' }}>
        <Row gutter={16}>
          <Col span={16}><Form.Item label="Tên sách" name="title" rules={[{ required: true, message: 'Nhập tên sách' }]}><Input /></Form.Item></Col>
          <Col span={8}><Form.Item label="ISBN-13" name="isbn" rules={[{ validator: (_, value: string) => (isValidIsbn13(value ?? '') ? Promise.resolve() : Promise.reject(new Error('ISBN-13 không hợp lệ'))) }]}><Input /></Form.Item></Col>
          <Col span={12}><Form.Item label="Tác giả" name="author" rules={[{ required: true, message: 'Nhập tác giả' }]}><Input /></Form.Item></Col>
          <Col span={12}><Form.Item label="Thể loại" name="categoryId" rules={[{ required: true, message: 'Chọn thể loại' }]}><Select options={categories.data?.map((item) => ({ value: item.id, label: item.name }))} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Nhà xuất bản" name="publisher"><Input /></Form.Item></Col>
          <Col span={4}><Form.Item label="Năm" name="year"><InputNumber min={-3000} max={2100} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={4}><Form.Item label="Số trang" name="pages"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={4}><Form.Item label="Nặng (g)" name="grams"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Giá vốn" name="cost"><InputNumber {...money} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Giá bán" name="price" rules={[{ required: true, message: 'Nhập giá bán' }]}><InputNumber {...money} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Giá khuyến mãi" name="salePrice" dependencies={['price']} rules={[({ getFieldValue }) => ({ validator: (_, value: number | null) => (!value || value < getFieldValue('price') ? Promise.resolve() : Promise.reject(new Error('Phải thấp hơn giá bán'))) })]}><InputNumber {...money} min={1} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Khuyến mãi tới hết ngày" name="saleEndsAt"><Input type="date" /></Form.Item></Col>
          <Col span={8}><Form.Item label="Ngày chờ hàng" name="leadTimeDays"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={8}><Form.Item label="Số cuốn một kiện" name="packSize"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={4}><Form.Item label="Đang bán" name="active" valuePropName="checked"><Switch /></Form.Item></Col>
          <Col span={4}><Form.Item label="Trang chủ" name="featured" valuePropName="checked" tooltip="Hiện ở khung lớn đầu trang chủ"><Switch /></Form.Item></Col>
          <Col span={24}><Form.Item label="Giới thiệu ngắn" name="description" extra="Một câu, hiện ở thẻ sách và đầu trang"><Input.TextArea rows={2} maxLength={300} showCount /></Form.Item></Col>
          <Col span={24}><Form.Item label="Giới thiệu dài" name="about" extra="Để một dòng trống giữa hai đoạn"><Input.TextArea rows={6} maxLength={5_000} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Hợp với ai" name="fit"><Input maxLength={300} /></Form.Item></Col>
          <Col span={12}><Form.Item label="Nhãn" name="tags" tooltip="Dùng cho bộ lọc và trang Chọn sách giúp tôi"><Select mode="multiple" options={[{ label: 'Tâm trạng', options: [...MOODS] }, { label: 'Người đọc', options: [...READERS] }]} /></Form.Item></Col>
          <Col span={24}><Form.Item label="Đọc thử" name="sample" extra="Ngăn hai trang bằng một dòng ---. Chỉ dùng đoạn đã được phép."><Input.TextArea rows={4} maxLength={40_000} /></Form.Item></Col>
        </Row>
      </Form>
    </Modal>
  );
}
