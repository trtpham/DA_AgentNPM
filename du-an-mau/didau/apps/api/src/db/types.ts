import type { BookingStatus, DepartureStatus, Kind, Point, Quote, Role } from '@didau/rules';
import type { Types } from 'mongoose';

export type Id = Types.ObjectId;
export type Region = 'north' | 'central' | 'highlands' | 'south';

export interface User {
  _id: Id;
  email: string;
  passwordHash: string;
  passwordAt: Date;
  name: string;
  phone: string;
  role: Role;
  bio: string;
  disabled: boolean;
  wishlist: Id[];
  createdAt: Date;
}

export interface Stop {
  title: string;
  place: string;
  at: Point;
  text: string;
  meals: string;
  stay: string;
  hours?: { at: string; text: string }[];
}

export interface Tour {
  _id: Id;
  slug: string;
  title: string;
  region: Region;
  place: string;
  from: string;
  km: number;
  days: number;
  transport: string;
  level: number;
  summary: string;
  highlights: string[];
  itinerary: Stop[];
  includes: string[];
  excludes: string[];
  price: number;
  singleSupplement: number;
  food?: { name: string; text: string }[];
  sleep?: { name: string; text: string }[];
  effort?: string;
  bring?: string[];
  weather?: { low: number; high: number; rain: number }[];
  asks?: { q: string; a: string }[];
  rating: { average: number; count: number };
  active: boolean;
  searchText: string;
}

export interface Departure {
  _id: Id;
  tour: Id;
  startDate: string;
  days: number;
  seats: number;
  taken: number;
  paidSeats: number;
  minGuests: number;
  price: number;
  status: DepartureStatus;
  guide: Id | null;
  pickup: string;
}

export interface Passenger {
  _id: Id;
  name: string;
  birthday: string;
  kind: Kind;
  idNumber: string;
  note: string;
  checkedIn: boolean;
}

export interface Payment {
  kind: 'deposit' | 'balance' | 'refund';
  amount: number;
  at: Date;
  ref: string;
}

export interface Booking {
  _id: Id;
  code: string;
  user: Id;
  tour: Id;
  departure: Id;
  startDate: string;
  days: number;
  party: { adult: number; child: number; infant: number };
  seats: number;
  singleRooms: number;
  quote: Quote;
  voucherCode: string | null;
  status: BookingStatus;
  paid: number;
  payments: Payment[];
  holdUntil: Date | null;
  passengers: Passenger[];
  contact: { name: string; phone: string; email: string };
  note: string;
  cancel: { fee: number; refund: number; at: Date; by: string; reason: string } | null;
  moved: boolean;
  events: { status: string; at: Date; by: string }[];
  createdAt: Date;
}

export interface Waiting {
  _id: Id;
  departure: Id;
  user: Id;
  seats: number;
  createdAt: Date;
}

export interface Review {
  _id: Id;
  booking: Id;
  user: Id;
  tour: Id;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  answer?: string;
  createdAt: Date;
}

export interface TripRequest {
  _id: Id;
  user: Id | null;
  name: string;
  phone: string;
  email: string;
  destination: string;
  startDate: string;
  days: number;
  guests: number;
  budget: number;
  note: string;
  status: 'new' | 'quoted' | 'accepted' | 'declined';
  price: number | null;
  reply: string;
  createdAt: Date;
}

export interface Post {
  _id: Id;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  region: Region;
  publishedAt: Date | null;
}

export interface Voucher {
  _id: Id;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minimum: number;
  cap: number | null;
  limit: number | null;
  used: number;
  active: boolean;
  expiresOn: string | null;
}

export interface Talk {
  _id: Id;
  user: Id;
  /** Mã lượt đặt; rỗng là hỏi chung. */
  code: string;
  title: string;
  messages: { side: 'guest' | 'staff'; name: string; text: string; at: Date }[];
  waiting: boolean;
  unread: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notice {
  _id: Id;
  user: Id;
  title: string;
  body: string;
  link: string;
  readAt: Date | null;
  createdAt: Date;
}

export interface Audit {
  _id: Id;
  actor: string;
  action: string;
  target: string;
  createdAt: Date;
}
