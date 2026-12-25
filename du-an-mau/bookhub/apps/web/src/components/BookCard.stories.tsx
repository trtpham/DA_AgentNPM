import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { BookCard } from './BookCard';

const book = { id: '1', slug: 'so-do', isbn: '9786041000001', title: 'Số đỏ', author: 'Vũ Trọng Phụng', price: 82_000, original: null, stock: 12, sold: 40, grams: 300, pages: 264, rating: { average: 4.5, count: 12 }, cover: null, category: { slug: 'van-hoc', name: 'Văn học' } };

const meta = {
  component: BookCard,
  args: { book },
  decorators: [(Story) => <MemoryRouter><div style={{ width: 220 }}><Story /></div></MemoryRouter>],
} satisfies Meta<typeof BookCard>;
export default meta;

type Story = StoryObj<typeof meta>;
export const ConHang: Story = {};
export const HetHang: Story = { args: { book: { ...book, stock: 0 } } };
export const GiamGia: Story = { args: { book: { ...book, price: 66_000, original: 82_000 } } };
export const TenDai: Story = { args: { book: { ...book, title: 'Cấu trúc và diễn giải chương trình máy tính, ấn bản thứ hai có chú giải' } } };
