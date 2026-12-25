/** Nhãn sở thích gắn cho từng cuốn, dùng ở bộ lọc và trang "Chọn sách giúp tôi". */
export const MOODS = [
  { value: 'nhe-nhang', label: 'Nhẹ nhàng, ấm áp' },
  { value: 'hai-huoc', label: 'Đọc để cười' },
  { value: 'phieu-luu', label: 'Cốt truyện cuốn hút' },
  { value: 'lang-dong', label: 'Buồn và sâu' },
  { value: 'suy-ngam', label: 'Nghĩ ngợi lâu' },
  { value: 'hoc-hoi', label: 'Học điều mới' },
];

export const READERS = [
  { value: 'thieu-nhi', label: 'Bạn nhỏ' },
  { value: 'nguoi-moi', label: 'Người ít đọc sách' },
  { value: 'doc-nhieu', label: 'Người đọc nhiều' },
  { value: 'di-lam', label: 'Người đi làm' },
];

export const LENGTHS = [
  { value: 'ngan', label: 'Một, hai buổi tối', hint: 'dưới 200 trang', min: 0, max: 199 },
  { value: 'vua', label: 'Khoảng một tuần', hint: '200 đến 450 trang', min: 200, max: 450 },
  { value: 'dai', label: 'Đọc thong thả cả tháng', hint: 'trên 450 trang', min: 451, max: Infinity },
];

export const tagLabel = (value) => [...MOODS, ...READERS].find((tag) => tag.value === value)?.label ?? value;

/**
 * Chấm một cuốn theo câu trả lời; trả kèm lý do để khách biết vì sao cuốn này được chọn.
 * @param {{ tags: string[], pages: number | null, price: number }} book
 * @param {{ mood?: string, reader?: string, length?: string, budget?: number }} answers
 */
export function matchBook(book, { mood, reader, length, budget }) {
  if (budget && book.price > budget) return { score: 0, reasons: [] };
  const reasons = [];
  let score = 0;
  if (mood && book.tags.includes(mood)) {
    score += 5;
    reasons.push(tagLabel(mood).toLowerCase());
  }
  if (reader && book.tags.includes(reader)) {
    score += 4;
    reasons.push(`hợp với ${tagLabel(reader).toLowerCase()}`);
  }
  const range = LENGTHS.find((item) => item.value === length);
  if (range && book.pages && book.pages >= range.min && book.pages <= range.max) {
    score += 3;
    reasons.push(`${book.pages} trang`);
  }
  return { score, reasons };
}

/**
 * Các cuốn hợp nhất; bằng điểm thì cuốn được đánh giá cao hơn, rồi bán chạy hơn, đứng trước.
 * @template {{ tags: string[], pages: number | null, price: number, rating?: number, sold: number }} T
 * @param {T[]} books
 * @param {{ mood?: string, reader?: string, length?: string, budget?: number }} answers
 * @returns {{ book: T, score: number, reasons: string[] }[]}
 */
export function pickBooks(books, answers, limit = 4) {
  return books
    .map((book) => ({ book, ...matchBook(book, answers) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (b.book.rating ?? 0) - (a.book.rating ?? 0) || b.book.sold - a.book.sold)
    .slice(0, limit);
}
