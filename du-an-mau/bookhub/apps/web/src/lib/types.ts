export interface Book {
  id: string;
  slug: string;
  isbn: string;
  title: string;
  author: string;
  price: number;
  /** Giá niêm yết, chỉ có khi sách đang giảm giá. */
  original: number | null;
  stock: number;
  sold: number;
  grams: number;
  pages: number | null;
  rating: { average: number | null; count: number };
  cover: string | null;
  category: { slug: string; name: string };
}

export interface BookDetail extends Book {
  publisher: string;
  year: number | null;
  description: string;
  /** Giới thiệu dài, các đoạn cách nhau một dòng trống. */
  about: string;
  fit: string;
  tags: string[];
  profile: { country: string; life: string; bio: string } | null;
  collections: { slug: string; title: string; art: string }[];
  events: { slug: string; title: string; startsAt: string }[];
  sample: string;
  alsoBought: Book[];
  related: Book[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  count: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: 'CUSTOMER' | 'STAFF' | 'ADMIN';
  points: number;
  verified: boolean;
}

export interface Address {
  id: string;
  recipient: string;
  phone: string;
  province: string;
  ward: string;
  street: string;
  isDefault: boolean;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  name: string;
  helpful: number;
  reply: string | null;
  repliedAt: string | null;
}

export interface OrderSummary {
  id: string;
  code: string;
  status: string;
  total: number;
  createdAt: string;
  lines: { id: string; bookId: string; title: string; quantity: number; book: { slug: string; coverVersion: number } }[];
}

export interface OrderDetail {
  id: string;
  code: string;
  status: string;
  payment: 'cod' | 'card' | 'counter';
  subtotal: number;
  discount: number;
  pointsDiscount: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  note: string;
  gift: boolean;
  giftNote: string;
  carrier: string | null;
  trackingCode: string | null;
  hasInvoice: boolean;
  createdAt: string;
  address: Omit<Address, 'id' | 'isDefault'>;
  lines: { id: string; bookId: string; title: string; price: number; quantity: number; book: { slug: string; coverVersion: number } }[];
  events: { id: string; status: string; actor: string; createdAt: string }[];
  returns: { id: string; status: string; amount: number }[];
  canReturn: boolean;
  paymentToken?: string;
}

export interface Loyalty {
  points: number;
  spent: number;
  tier: string;
  toNextTier: number | null;
}

export interface ShopSettings {
  announcement: string;
  hotline: string;
  email: string;
  address: string;
  hours: string;
}

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
}

export interface Post extends PostSummary {
  body: string;
  /** Sách được nhắc tên trong bài. */
  books: Book[];
  others: PostSummary[];
}

export interface ShelfBook extends Book {
  description: string;
  featured: boolean;
}

export interface HomeData {
  shelf: ShelfBook[];
  onSale: (Book & { saleEndsAt: string | null })[];
  popular: Book[];
  newest: Book[];
  posts: PostSummary[];
  collections: CollectionCard[];
  events: EventCard[];
  reviews: { id: string; rating: number; comment: string; name: string; book: Book }[];
  author: { name: string; country: string; life: string; bio: string; books: Book[] } | null;
}

export interface Voucher {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minimum: number;
  cap: number | null;
  expiresAt: string | null;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface MyReview {
  id: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  reply: string | null;
  createdAt: string;
  book: Book;
}

export interface MyReturn {
  id: string;
  reason: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  order: { code: string };
}

export interface Tracking {
  code: string;
  status: string;
  createdAt: string;
  items: number;
  carrier: string | null;
  trackingCode: string | null;
  events: { id: string; status: string; createdAt: string }[];
}

export interface ChatLine {
  id: string;
  body: string;
  mine: boolean;
  createdAt: string;
}

export interface PointEntry {
  id: string;
  delta: number;
  reason: string;
  createdAt: string;
}

export interface CollectionCard {
  id: string;
  slug: string;
  title: string;
  intro: string;
  art: string;
  count: number;
  books: Book[];
}

export interface CollectionDetail extends Omit<CollectionCard, 'books'> {
  books: (Book & { note: string; description: string })[];
  others: CollectionCard[];
}

export interface EventCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  kind: string;
  place: string;
  startsAt: string;
  minutes: number;
  seats: number;
  taken: number;
  left: number;
  art: string;
  book: Book | null;
}

export interface EventDetail extends EventCard {
  body: string;
  others: EventCard[];
}

export interface AuthorRow {
  name: string;
  books: number;
  sold: number;
  country: string;
  life: string;
  cover: string | null;
  title: string;
  category: string;
}

export interface AuthorDetail {
  name: string;
  country: string;
  life: string;
  bio: string;
  books: number;
  sold: number;
  pages: number;
  followers: number;
}

export interface Question {
  id: string;
  body: string;
  answer: string | null;
  answeredAt: string | null;
  createdAt: string;
}

export type ReadingStatus = 'want' | 'reading' | 'done';

export interface ReadingItem {
  status: ReadingStatus;
  page: number;
  note: string;
  finishedAt: string | null;
  updatedAt: string;
  pages: number | null;
  book: Book;
}

export interface ReadingShelf {
  goal: number;
  doneThisYear: number;
  pagesThisYear: number;
  streak: number;
  today: string;
  log: { day: string; pages: number }[];
  items: ReadingItem[];
  /** Sách đã mua mà chưa xếp vào tủ. */
  bought: Book[];
}

export interface Picked {
  score: number;
  reasons: string[];
  description: string;
  book: Book;
}
