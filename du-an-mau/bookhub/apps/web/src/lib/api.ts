import axios, { type AxiosError } from 'axios';
import { useSession } from './session';
import type { Address, AuthorDetail, AuthorRow, Book, BookDetail, Category, ChatLine, CollectionCard, CollectionDetail, EventCard, EventDetail, HomeData, Loyalty, MyReturn, MyReview, Notice, OrderDetail, OrderSummary, Paged, Picked, PointEntry, Post, PostSummary, Question, ReadingShelf, ReadingStatus, Review, ShopSettings, Tracking, User, Voucher } from './types';

const http = axios.create({ baseURL: '/api', timeout: 15_000 });

http.interceptors.request.use((request) => {
  const { token } = useSession.getState();
  if (token) request.headers.Authorization = `Bearer ${token}`;
  return request;
});

http.interceptors.response.use(undefined, (error: AxiosError<{ error?: string }>) => {
  if (error.response?.status === 401 && useSession.getState().token) useSession.getState().signOut();
  return Promise.reject(new Error(error.response?.data?.error ?? 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.', { cause: error.response?.status }));
});

const get = async <T>(url: string, params?: object) => (await http.get<T>(url, { params })).data;
const send = async <T>(method: 'post' | 'put' | 'patch' | 'delete', url: string, data?: object) => (await http.request<T>({ method, url, data })).data;

export interface BookFilter {
  q?: string;
  category?: string;
  sort?: string;
  inStock?: string;
  onSale?: string;
  author?: string;
  minPrice?: string;
  maxPrice?: string;
  length?: string;
  minRating?: string;
  tag?: string;
  page?: number;
}

export interface CheckoutInput {
  lines: { bookId: string; quantity: number }[];
  addressId: string;
  payment: 'cod' | 'card';
  coupon?: string;
  points: number;
  note: string;
  gift: boolean;
  giftNote: string;
}

type AuthReply = { token: string; user: User };

type Done = { message: string };

export const api = {
  settings: () => get<ShopSettings>('/site/settings'),
  home: () => get<HomeData>('/site/home'),
  posts: (page: number) => get<Paged<PostSummary>>('/site/posts', { page, size: 9 }),
  post: (slug: string) => get<Post>(`/site/posts/${encodeURIComponent(slug)}`),
  contact: (input: { name: string; email: string; topic: string; body: string }) => send<Done>('post', '/site/contact', input),
  subscribe: (email: string) => send<Done>('post', '/site/newsletter', { email }),
  unsubscribe: (token: string) => send<void>('post', '/site/newsletter/cancel', { token }),

  books: (filter: BookFilter, size = 12) => get<Paged<Book>>('/books', { ...filter, size }),
  pick: (answers: { mood?: string; reader?: string; length?: string; budget?: string }) => get<Picked[]>('/books/pick', answers),
  together: (ids: string[]) => get<Book[]>('/books/together', { ids: ids.join(',') }),
  suggest: (q: string) => get<Book[]>('/books/suggest', { q }),
  categories: () => get<Category[]>('/books/categories'),
  authors: () => get<AuthorRow[]>('/books/authors'),
  author: (name: string) => get<AuthorDetail>(`/books/authors/${encodeURIComponent(name)}`),
  book: (slug: string) => get<BookDetail>(`/books/${encodeURIComponent(slug)}`),
  reviews: (bookId: string, filter: { page: number; sort: string; rating?: number }) => get<Paged<Review> & { histogram: { rating: number; count: number }[] }>(`/reviews/book/${bookId}`, { size: 5, ...filter }),
  votes: () => get<string[]>('/account/votes'),
  vote: (reviewId: string, helpful: boolean) => send<void>(helpful ? 'put' : 'delete', `/reviews/${reviewId}/helpful`),

  collections: () => get<CollectionCard[]>('/collections'),
  collection: (slug: string) => get<CollectionDetail>(`/collections/${encodeURIComponent(slug)}`),
  events: () => get<{ upcoming: EventCard[]; past: EventCard[] }>('/events'),
  event: (slug: string) => get<EventDetail>(`/events/${encodeURIComponent(slug)}`),
  mySeats: () => get<(EventCard & { guests: number })[]>('/events/mine'),
  takeSeat: (id: string, guests: number) => send<{ guests: number; left: number }>('put', `/events/${id}/seat`, { guests }),
  leaveSeat: (id: string) => send<void>('delete', `/events/${id}/seat`),
  questions: (bookId: string) => get<(Question & { name: string })[]>(`/questions/book/${bookId}`),
  ask: (bookId: string, body: string) => send<Done>('post', `/questions/book/${bookId}`, { body }),
  myQuestions: () => get<(Question & { book: { slug: string; title: string } })[]>('/questions/mine'),

  shelf: () => get<ReadingShelf>('/account/shelf'),
  putOnShelf: (bookId: string, input: { status?: ReadingStatus; page?: number; note?: string }) => send<void>('put', `/account/shelf/${bookId}`, input),
  takeOffShelf: (bookId: string) => send<void>('delete', `/account/shelf/${bookId}`),
  setGoal: (goal: number) => send<void>('put', '/account/shelf/goal', { goal }),
  following: () => get<string[]>('/account/authors'),
  follow: (name: string, wanted: boolean) => send<void>(wanted ? 'put' : 'delete', `/account/authors/${encodeURIComponent(name)}`),
  shareCode: () => get<{ code: string | null }>('/account/wishlist-share'),
  share: (on: boolean) => send<{ code: string | null }>('put', '/account/wishlist-share', { on }),
  sharedWishes: (code: string) => get<{ name: string; books: Book[] }>(`/site/wishlist/${encodeURIComponent(code)}`),
  numbers: () => get<{ books: number; pages: number; authors: number; delivered: number; reviews: number; rating: number | null }>('/site/numbers'),

  saveReview: (bookId: string, input: { rating: number; comment: string }) => send('put', `/reviews/book/${bookId}`, input),

  login: (input: { email: string; password: string }) => send<AuthReply>('post', '/auth/login', input),
  register: (input: { name: string; email: string; password: string }) => send<AuthReply>('post', '/auth/register', input),
  me: () => get<User>('/auth/me'),
  saveProfile: (input: { name: string; phone?: string }) => send<User>('patch', '/auth/me', input),
  changePassword: (input: { current: string; next: string }) => send<{ token: string }>('post', '/auth/password', input),
  forgot: (email: string) => send<Done>('post', '/auth/forgot', { email }),
  reset: (input: { token: string; password: string }) => send<void>('post', '/auth/reset', input),
  verify: (token: string) => send<void>('post', '/auth/verify', { token }),
  resendVerification: () => send<void>('post', '/auth/verify/resend'),
  closeAccount: (password: string) => send<void>('post', '/account/close', { password }),

  chat: () => get<{ unread: number; lines: ChatLine[] }>('/chat'),
  say: (body: string) => send<void>('post', '/chat', { body }),
  seeChat: () => send<void>('post', '/chat/seen'),
  points: () => get<PointEntry[]>('/account/points'),
  alerts: () => get<string[]>('/account/alerts'),
  alert: (bookId: string, wanted: boolean) => send<void>(wanted ? 'put' : 'delete', `/account/alerts/${bookId}`),

  loyalty: () => get<Loyalty>('/account/loyalty'),
  addresses: () => get<Address[]>('/account/addresses'),
  saveAddress: ({ id, ...input }: Omit<Address, 'id'> & { id?: string }) => (id ? send<Address>('put', `/account/addresses/${id}`, input) : send<Address>('post', '/account/addresses', input)),
  removeAddress: (id: string) => send<void>('delete', `/account/addresses/${id}`),
  wishlist: () => get<(Book & { savedPrice: number })[]>('/account/wishlist'),
  wish: (bookId: string, wanted: boolean) => send<void>(wanted ? 'put' : 'delete', `/account/wishlist/${bookId}`),

  notices: (page: number) => get<Paged<Notice> & { unread: number }>('/account/notices', { page, size: 15 }),
  readNotices: () => send<void>('post', '/account/notices/read'),
  myReviews: () => get<MyReview[]>('/account/reviews'),
  booksToReview: () => get<Book[]>('/account/reviews/waiting'),
  removeReview: (id: string) => send<void>('delete', `/account/reviews/${id}`),
  myReturns: () => get<MyReturn[]>('/account/returns'),

  quote: (lines: CheckoutInput['lines'], province: string) => send<{ subtotal: number; shipping: number }>('post', '/orders/quote', { lines, province }),
  vouchers: () => get<Voucher[]>('/coupons'),
  checkCoupon: (code: string, subtotal: number) => get<{ code: string; discount: number }>('/coupons/check', { code, subtotal }),
  checkout: (input: CheckoutInput) => send<{ id: string; code: string; total: number; paymentToken?: string }>('post', '/orders', input),
  pay: (id: string, token: string, success: boolean) => send<{ code: string; status: string }>('post', `/orders/${id}/payment`, { token, success }),
  orders: (page: number, group?: string) => get<Paged<OrderSummary>>('/orders', { page, size: 8, group }),
  order: (code: string) => get<OrderDetail>(`/orders/${encodeURIComponent(code)}`),
  track: (input: { code: string; phone: string }) => send<Tracking>('post', '/orders/track', input),
  orderAgain: (code: string) => get<{ items: { book: Book; quantity: number }[]; missing: string[] }>(`/orders/${encodeURIComponent(code)}/again`),
  cancelOrder: (code: string) => send<void>('post', `/orders/${encodeURIComponent(code)}/cancel`),
  returnOrder: (code: string, input: { reason: string; items: { bookId: string; quantity: number }[] }) => send<void>('post', `/orders/${encodeURIComponent(code)}/return`, input),
  invoice: async (code: string) => (await http.get<Blob>(`/orders/${encodeURIComponent(code)}/invoice.pdf`, { responseType: 'blob' })).data,
};
