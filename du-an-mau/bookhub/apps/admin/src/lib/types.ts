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

export interface BookRow {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  year: number | null;
  pages: number | null;
  grams: number;
  description: string;
  about: string;
  fit: string;
  tags: string[];
  sample: string;
  price: number;
  salePrice: number | null;
  saleEndsAt: string | null;
  featured: boolean;
  cost: number;
  stock: number;
  sold: number;
  leadTimeDays: number;
  packSize: number;
  active: boolean;
  cover: string | null;
  categoryId: string;
  category: { name: string };
}

export interface OrderRow {
  id: string;
  code: string;
  status: string;
  payment: 'cod' | 'card' | 'counter';
  total: number;
  createdAt: string;
  address: { recipient: string; phone: string; province: string; ward: string; street: string };
  user: { name: string; email: string };
  _count: { lines: number };
}

export interface OrderDetail extends Omit<OrderRow, '_count'> {
  subtotal: number;
  discount: number;
  pointsDiscount: number;
  shipping: number;
  couponCode: string | null;
  note: string;
  gift: boolean;
  giftNote: string;
  carrier: string | null;
  trackingCode: string | null;
  hasInvoice: boolean;
  lines: { id: string; title: string; price: number; quantity: number }[];
  events: { id: string; status: string; actor: string; createdAt: string }[];
}

export interface Overview {
  revenue: number;
  previousRevenue: number;
  orders: number;
  previousOrders: number;
  profit: number;
  customers: number;
  pendingReviews: number;
  pendingReturns: number;
  series: { day: string; total: number; orders: number }[];
  byStatus: { status: string; count: number }[];
  topBooks: { id: string; title: string; quantity: number; revenue: number }[];
  lowStock: { id: string; title: string; stock: number }[];
  byCategory: { name: string; revenue: number }[];
  today: { total: number; orders: number };
}

export interface ReorderRow {
  id: string;
  title: string;
  stock: number;
  soldLast30Days: number;
  cost: number;
  reorderPoint: number;
  quantity: number;
  daysLeft: number | null;
}

export interface StockMove {
  id: string;
  quantity: number;
  reason: string;
  actor: string;
  createdAt: string;
}

export interface ReturnRow {
  id: string;
  reason: string;
  items: { bookId: string; quantity: number }[];
  amount: number;
  restock: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  order: { code: string; total: number; lines: { bookId: string; title: string }[] };
  user: { name: string; email: string };
}

export interface ReviewRow {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { name: string; email: string };
  book: { title: string; slug: string };
  reply: string | null;
  _count: { votes: number };
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minimum: number;
  cap: number | null;
  usageLimit: number | null;
  used: number;
  active: boolean;
  expiresAt: string | null;
}

export interface Person {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'STAFF' | 'ADMIN';
  points: number;
  disabled: boolean;
  createdAt: string;
  _count: { orders: number };
}

export interface AuditRow {
  id: string;
  actor: string;
  action: string;
  target: string;
  detail: Record<string, unknown> | null;
  createdAt: string;
}

export interface PersonDetail extends Omit<Person, '_count'> {
  phone: string | null;
  verifiedAt: string | null;
  spent: number;
  addresses: { id: string; recipient: string; phone: string; province: string; ward: string; street: string }[];
  orders: { id: string; code: string; status: string; total: number; createdAt: string }[];
  reviews: { id: string; rating: number; comment: string; book: { title: string } }[];
  readings: { status: 'want' | 'reading' | 'done'; book: { id: string; title: string } }[];
  follows: { author: string }[];
  _count: { orders: number; wishlist: number; questions: number; seats: number };
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  active: boolean;
  _count: { purchases: number };
}

export interface Purchase {
  id: string;
  code: string;
  status: 'ordered' | 'received' | 'cancelled';
  note: string;
  createdBy: string;
  createdAt: string;
  receivedAt: string | null;
  supplier: { id: string; name: string };
  lines: { id: string; bookId: string; quantity: number; cost: number; book: { title: string; isbn: string; stock: number } }[];
}

export interface PostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  author: string;
  publishedAt: string | null;
  createdAt: string;
}

export interface MessageRow {
  id: string;
  name: string;
  email: string;
  topic: string;
  body: string;
  reply: string | null;
  repliedBy: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export interface ShopSettings {
  announcement: string;
  hotline: string;
  email: string;
  address: string;
  hours: string;
}

export interface ReportRow {
  key: string;
  label: string;
  orders: number;
  quantity: number;
  revenue: number;
  profit: number;
}

export type ReportGroup = 'category' | 'book' | 'author' | 'customer' | 'province' | 'payment';

export type SalesReport = Record<ReportGroup, ReportRow[]> & { sum: { orders: number; quantity: number; revenue: number; profit: number; shipping: number; discount: number } };

export interface ChatSummary {
  userId: string;
  name: string;
  email: string;
  last: string;
  fromStaff: boolean;
  createdAt: string;
  unread: number;
}

export interface ChatLine {
  id: string;
  staff: string | null;
  body: string;
  createdAt: string;
}

export interface QuestionRow {
  id: string;
  body: string;
  answer: string | null;
  answeredBy: string | null;
  answeredAt: string | null;
  createdAt: string;
  user: { name: string; email: string };
  book: { title: string; slug: string };
}

export interface CollectionRow {
  id: string;
  slug: string;
  title: string;
  intro: string;
  art: string;
  featured: boolean;
  books: { id: string; title: string; author: string; stock: number; active: boolean; note: string }[];
}

export interface EventRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  kind: string;
  place: string;
  startsAt: string;
  minutes: number;
  seats: number;
  taken: number;
  art: string;
  published: boolean;
  bookId: string | null;
  book: { id: string; title: string } | null;
}

export interface GuestRow {
  name: string;
  email: string;
  phone: string | null;
  guests: number;
  createdAt: string;
}

export interface AuthorRow {
  name: string;
  country: string;
  life: string;
  bio: string;
  books: number;
  sold: number;
  followers: number;
}

export interface Found {
  orders: { id: string; code: string; status: string; total: number; user: { name: string } }[];
  books: { id: string; title: string; author: string; stock: number }[];
  people: { id: string; name: string; email: string }[];
}
