import { stripAccents } from './text.js';

const normalize = (text) => stripAccents(text).toLowerCase().trim();

/**
 * Chấm điểm một cuốn sách theo từ khóa. 0 nghĩa là không khớp.
 * Tên sách nặng hơn tác giả; khớp đầu từ nặng hơn khớp giữa từ.
 */
export function scoreBook(book, query) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 0;
  const title = normalize(book.title);
  const author = normalize(book.author);
  let score = 0;
  for (const term of terms) {
    const points = scoreField(title, term, 10) + scoreField(author, term, 4) + (book.isbn === term ? 100 : 0);
    if (points === 0) return 0; // mọi từ đều phải khớp ở đâu đó
    score += points;
  }
  if (title === normalize(query)) score += 50;
  return score;
}

function scoreField(field, term, weight) {
  const index = field.indexOf(term);
  if (index === -1) return 0;
  const startsWord = index === 0 || field[index - 1] === ' ';
  return startsWord ? weight * 2 : weight;
}

export function searchBooks(books, query, limit = 20) {
  return books
    .map((book) => ({ book, score: scoreBook(book, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.book.title.localeCompare(b.book.title, 'vi'))
    .slice(0, limit)
    .map((item) => item.book);
}
