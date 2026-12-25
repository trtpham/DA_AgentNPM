import type { BookingStatus, DepartureStatus, Point, Quote, Role } from '@didau/rules';

export type Region = 'north' | 'central' | 'highlands' | 'south';
export interface Paged<T> { items: T[]; total: number; page: number; pages: number }
export interface User { id: string; email: string; name: string; phone: string; role: Role }
export interface Departure { id: string; startDate: string; days: number; seats: number; left: number; minGuests: number; paidSeats: number; price: number; status: DepartureStatus; pickup: string }
export interface TourCard { id: string; slug: string; title: string; region: Region; place: string; from: string; km: number; days: number; transport: string; level: number; summary: string; rating: { average: number; count: number }; stops: { place: string; at: Point }[]; price: number; next: Departure[] }
export interface Hour { at: string; text: string }
export interface Named { name: string; text: string }
export interface Ask { q: string; a: string }
export interface Stop { title: string; place: string; at: Point; text: string; meals: string; stay: string; hours?: Hour[] }
export interface TourDetail extends Omit<TourCard, 'stops' | 'next'> { highlights: string[]; itinerary: Stop[]; includes: string[]; excludes: string[]; singleSupplement: number; food?: Named[]; sleep?: Named[]; effort?: string; bring?: string[]; weather?: { low: number; high: number; rain: number }[]; asks?: Ask[]; guides: { name: string; bio: string }[]; stars: number[]; departures: Departure[]; reviews: { rating: number; comment: string; createdAt: string; name: string; answer: string }[]; related: { slug: string; title: string; place: string; days: number; price: number; km: number; from: string }[] }
export interface Party { adult: number; child: number; infant: number }
export interface Passenger { _id?: string; name: string; birthday: string; idNumber: string; note: string; kind?: string; checkedIn?: boolean }
export interface PayOption { kind: 'deposit' | 'balance'; amount: number; label: string; token: string }
export interface BookingDetail {
  id: string; code: string; status: BookingStatus; startDate: string; days: number; party: Party; seats: number; singleRooms: number; quote: Quote; paid: number; holdUntil: string | null; passengers: Passenger[]; contact: { name: string; phone: string; email: string }; note: string;
  payments: { kind: string; amount: number; at: string; ref: string }[]; events: { status: string; at: string; by: string }[]; options: PayOption[]; cancel: { fee: number; refund: number; at: string; reason: string } | null; cancelNow: { fee: number; refund: number; rate: number } | null;
  moves: { id: string; startDate: string; price: number; left: number; status: DepartureStatus }[];
  tour: { title: string; slug: string; place: string; itinerary: Stop[]; from: string; bring?: string[]; effort?: string }; departure: { status: DepartureStatus; pickup: string; minGuests: number; paidSeats: number; guide: { name: string; phone: string } | null }; review: { rating: number; comment: string; status: string } | null;
}
export interface OpsDeparture { _id: string; startDate: string; days: number; seats: number; taken: number; paidSeats: number; minGuests: number; price: number; status: DepartureStatus; pickup: string; tour: { _id: string; title: string; slug: string; region: Region }; guide: { _id: string; name: string; phone: string } | null }
export interface GuideCard { slug: string; name: string; bio: string; region: Region | null; trips: number; guests: number; tours: { slug: string; title: string }[] }
export interface GuideDetail extends Omit<GuideCard, 'tours'> {
  rating: { average: number; count: number } | null; tours: { slug: string; title: string; place: string; times: number }[];
  next: { id: string; startDate: string; days: number; left: number; price: number; tour: { slug: string; title: string } }[];
  reviews: { rating: number; comment: string; createdAt: string; name: string; tour: { slug: string; title: string } }[];
}
export interface PlaceRow { slug: string; title: string; region: Region; place: string; days: number; price: number; from: string; weather: { low: number; high: number; rain: number }[]; food: Named[] }
export interface LastSeat { id: string; startDate: string; days: number; left: number; price: number; tour: { slug: string; title: string; from: string } }
