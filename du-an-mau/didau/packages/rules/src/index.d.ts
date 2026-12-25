export type Kind = 'adult' | 'child' | 'infant';
export type Party = { adult: number; child?: number; infant?: number };
export type Role = 'customer' | 'guide' | 'operator' | 'admin';
export type DepartureStatus = 'open' | 'confirmed' | 'departed' | 'finished' | 'cancelled';
export type BookingStatus = 'held' | 'deposited' | 'paid' | 'completed' | 'cancelled' | 'expired';
export interface PassengerInput { name: string; birthday: string; idNumber?: string; note?: string }
export interface VoucherRule { type: string; value: number; minimum?: number; cap?: number | null }
export interface QuoteLine { label: string; quantity: number; unit: number; amount: number }
export interface Quote { lines: QuoteLine[]; discount: { label: string; amount: number } | null; voucher: number; total: number; deposit: number; payInFull: boolean; balanceDue: string | null }
export type Point = [number, number];

export function today(now?: Date): string;
export function addDays(day: string, count: number): string;
export function daysBetween(from: string, to: string): number;
export function formatDay(day: string): string;
export function weekday(day: string): string;
export function ageOn(birthday: string, day: string): number;
export function formatVnd(amount: number): string;
export function roundThousand(amount: number): number;
export function slugify(text: string): string;
export function plain(text: string): string;
export const KINDS: Record<Kind, string>;
export function kindOf(birthday: string, startDate: string): Kind;
export function checkPassengers(passengers: PassengerInput[], party: Party, startDate: string): string[];
export function seatsOf(party: Party): number;
export function checkParty(party: Party): string | null;
export const POLICY: { CHILD_RATE: number; EARLY_DAYS: number; EARLY_RATE: number; GROUP_FROM: number; GROUP_RATE: number; DEPOSIT_RATE: number; BALANCE_BEFORE: number };
export function quote(input: { price: number; singleSupplement?: number; startDate: string; today: string; party: Party; singleRooms?: number; voucher?: VoucherRule | null }): Quote;
export function voucherAmount(voucher: VoucherRule, amount: number): number;
export const CANCEL_TIERS: { from: number; rate: number }[];
export function cancelBooking(input: { total: number; paid: number; startDate: string; today: string; byOperator?: boolean }): { fee: number; refund: number; rate: number };
export const MOVE_BEFORE: number;
export const EDIT_BEFORE: number;
export function moveProblem(input: { status: string; startDate: string; today: string; moved?: boolean }): string | null;
export function settle(input: { total: number; paid: number }): { status: 'deposited' | 'paid'; paid: number; refund: number };
export const DEPARTURE_LABELS: Record<DepartureStatus, string>;
export const BOOKING_LABELS: Record<BookingStatus, string>;
export const LIVE_BOOKINGS: BookingStatus[];
export function canMove(from: string, to: string): boolean;
export function endDate(startDate: string, days: number): string;
export function tripsClash(a: { startDate: string; days: number }, b: { startDate: string; days: number }): boolean;
export function reachesMinimum(departure: { status: string; minGuests: number }, paidSeats: number): boolean;
export function pickFromWaitlist<T extends { seats: number }>(waitlist: T[], freeSeats: number): T[];
export function can(role: string, permission: string): boolean;
export const MAP: { width: number; height: number };
export function project(point: Point): Point;
export function smoothPath(points: Point[], closed?: boolean): string;
export function landPath(): string;
/** coast: chỉ số điểm cuối cùng nằm trên bờ biển */
export function outlinePoints(steps?: number): { points: Point[]; coast: number };
export function inlandPoints(): Point[];
export function inlandPath(): string;
export const ISLANDS: { name: string; at?: Point; labelAt?: Point; r?: number; label?: boolean; dots?: Point[] }[];
export function insideLand(point: Point, slack?: number): boolean;
export type Ride = 'bay' | 'tau-hoa' | 'xe-khach' | 'xe' | 'jeep' | 'tau' | 'thuyen' | 'cap-treo' | 'di-bo';
export interface Leg { mode: Ride; label: string; from: { name: string; at: Point }; to: { name: string; at: Point }; path: Point[]; stop: number; main: boolean }
export function vehiclesOf(transport?: string): { kind: Ride; label: string }[];
export function roadPath(from: Point, to: Point): Point[];
export function journeyOf(tour: { slug?: string; from: string; transport: string; stops: { place: string; at: Point }[] }): Leg[];
export const REGIONS: Record<'north' | 'central' | 'highlands' | 'south', string>;
export const SCENES: string[];
export const SCENE_LAYERS: number;
export function sceneSvg(kind: string, seed: string, options?: { layer?: number | null; live?: boolean }): string;
export function sceneFor(text: string): string;
export const THEMES: { key: string; label: string; hint: string; slug: string; level?: number; days?: number; match?: RegExp }[];
export function inTheme(key: string, tour: { title: string; place?: string; level?: number; days?: number }): boolean;
