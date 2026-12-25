import { Global, Injectable, Module } from '@nestjs/common';
import { InjectConnection, MongooseModule } from '@nestjs/mongoose';
import { type Connection, type Model, Schema } from 'mongoose';
import { config } from '../common/config';
import type * as T from './types';

const id = Schema.Types.ObjectId;
const text = { type: String, default: '' };
const point = { type: [Number], required: true };

const user = new Schema<T.User>({ email: { type: String, unique: true, required: true }, passwordHash: String, passwordAt: { type: Date, default: Date.now }, name: { type: String, required: true }, phone: text, role: { type: String, enum: ['customer', 'guide', 'operator', 'admin'], default: 'customer' }, bio: text, disabled: { type: Boolean, default: false }, wishlist: [{ type: id, ref: 'Tour' }] }, { timestamps: { updatedAt: false } });

const stop = new Schema<T.Stop>({ title: String, place: String, at: point, text, meals: text, stay: text, hours: [new Schema({ at: String, text: String }, { _id: false })] }, { _id: false });
const named = new Schema({ name: String, text: String }, { _id: false });
const tour = new Schema<T.Tour>({
  slug: { type: String, unique: true, required: true }, title: { type: String, required: true }, region: { type: String, enum: ['north', 'central', 'highlands', 'south'], index: true }, place: String, from: String, km: Number, days: Number, transport: String, level: { type: Number, min: 1, max: 3 }, summary: String,
  highlights: [String], itinerary: [stop], includes: [String], excludes: [String], price: Number, singleSupplement: { type: Number, default: 0 },
  food: [named], sleep: [named], effort: text, bring: [String], weather: [new Schema({ low: Number, high: Number, rain: Number }, { _id: false })], asks: [new Schema({ q: String, a: String }, { _id: false })], rating: { average: { type: Number, default: 0 }, count: { type: Number, default: 0 } }, active: { type: Boolean, default: true }, searchText: String,
});

const departure = new Schema<T.Departure>({ tour: { type: id, ref: 'Tour', required: true }, startDate: { type: String, required: true, index: true }, days: Number, seats: { type: Number, min: 1 }, taken: { type: Number, default: 0, min: 0 }, paidSeats: { type: Number, default: 0, min: 0 }, minGuests: Number, price: Number, status: { type: String, default: 'open', index: true }, guide: { type: id, ref: 'User', default: null }, pickup: text });
departure.index({ tour: 1, startDate: 1 }, { unique: true });
departure.index({ status: 1, startDate: 1 });

const booking = new Schema<T.Booking>(
  {
    code: { type: String, unique: true }, user: { type: id, ref: 'User', index: true }, tour: { type: id, ref: 'Tour' }, departure: { type: id, ref: 'Departure', index: true }, startDate: String, days: Number, party: { adult: Number, child: Number, infant: Number }, seats: Number, singleRooms: { type: Number, default: 0 },
    quote: Schema.Types.Mixed, voucherCode: { type: String, default: null }, status: { type: String, index: true }, paid: { type: Number, default: 0 }, payments: [new Schema<T.Payment>({ kind: String, amount: Number, at: Date, ref: String }, { _id: false })], holdUntil: { type: Date, default: null },
    passengers: [new Schema<T.Passenger>({ name: String, birthday: String, kind: String, idNumber: text, note: text, checkedIn: { type: Boolean, default: false } })],
    contact: { name: String, phone: String, email: String }, note: text, cancel: { type: Schema.Types.Mixed, default: null }, moved: { type: Boolean, default: false }, events: [new Schema({ status: String, at: Date, by: String }, { _id: false })],
  },
  { timestamps: { updatedAt: false } },
);
// mỗi khách chỉ giữ một lượt ở một chuyến, kể cả khi bấm hai lần cùng lúc
booking.index({ user: 1, departure: 1 }, { unique: true, partialFilterExpression: { status: 'held' } });
booking.index({ createdAt: -1 });

const waiting = new Schema<T.Waiting>({ departure: { type: id, ref: 'Departure' }, user: { type: id, ref: 'User' }, seats: Number }, { timestamps: { updatedAt: false } });
waiting.index({ departure: 1, user: 1 }, { unique: true });
const review = new Schema<T.Review>({ booking: { type: id, unique: true }, user: { type: id, ref: 'User' }, tour: { type: id, ref: 'Tour', index: true }, rating: { type: Number, min: 1, max: 5 }, comment: String, status: { type: String, default: 'pending' }, answer: text }, { timestamps: { updatedAt: false } });
const request = new Schema<T.TripRequest>({ user: { type: id, default: null }, name: String, phone: String, email: String, destination: String, startDate: String, days: Number, guests: Number, budget: Number, note: text, status: { type: String, default: 'new' }, price: { type: Number, default: null }, reply: text }, { timestamps: { updatedAt: false } });
const post = new Schema<T.Post>({ slug: { type: String, unique: true }, title: String, excerpt: String, body: String, region: String, publishedAt: { type: Date, default: null } });
const voucher = new Schema<T.Voucher>({ code: { type: String, unique: true }, type: String, value: Number, minimum: { type: Number, default: 0 }, cap: { type: Number, default: null }, limit: { type: Number, default: null }, used: { type: Number, default: 0 }, active: { type: Boolean, default: true }, expiresOn: { type: String, default: null } });
const notice = new Schema<T.Notice>({ user: { type: id, index: true }, title: String, body: String, link: text, readAt: { type: Date, default: null } }, { timestamps: { updatedAt: false } });
const talk = new Schema<T.Talk>({ user: { type: id, ref: 'User' }, code: text, title: String, messages: [new Schema({ side: String, name: String, text: String, at: Date }, { _id: false })], waiting: { type: Boolean, default: true, index: true }, unread: { type: Number, default: 0 } }, { timestamps: true });
talk.index({ user: 1, code: 1 }, { unique: true });
const audit = new Schema<T.Audit>({ actor: String, action: String, target: String }, { timestamps: { updatedAt: false } });

const SCHEMAS = { User: user, Tour: tour, Departure: departure, Booking: booking, Waiting: waiting, Review: review, TripRequest: request, Post: post, Voucher: voucher, Notice: notice, Talk: talk, Audit: audit };

/** Một chỗ duy nhất cầm mọi model, để các dịch vụ không phải tiêm từng cái. */
@Injectable()
export class Db {
  readonly users: Model<T.User>;
  readonly tours: Model<T.Tour>;
  readonly departures: Model<T.Departure>;
  readonly bookings: Model<T.Booking>;
  readonly waitings: Model<T.Waiting>;
  readonly reviews: Model<T.Review>;
  readonly requests: Model<T.TripRequest>;
  readonly posts: Model<T.Post>;
  readonly vouchers: Model<T.Voucher>;
  readonly notices: Model<T.Notice>;
  readonly talks: Model<T.Talk>;
  readonly audits: Model<T.Audit>;

  constructor(@InjectConnection() connection: Connection) {
    this.users = connection.model<T.User>('User');
    this.tours = connection.model<T.Tour>('Tour');
    this.departures = connection.model<T.Departure>('Departure');
    this.bookings = connection.model<T.Booking>('Booking');
    this.waitings = connection.model<T.Waiting>('Waiting');
    this.reviews = connection.model<T.Review>('Review');
    this.requests = connection.model<T.TripRequest>('TripRequest');
    this.posts = connection.model<T.Post>('Post');
    this.vouchers = connection.model<T.Voucher>('Voucher');
    this.notices = connection.model<T.Notice>('Notice');
    this.talks = connection.model<T.Talk>('Talk');
    this.audits = connection.model<T.Audit>('Audit');
  }

  log(actor: string, action: string, target: string) {
    return this.audits.create({ actor, action, target });
  }
}

@Global()
@Module({
  imports: [MongooseModule.forRoot(config.mongo), MongooseModule.forFeature(Object.entries(SCHEMAS).map(([name, schema]) => ({ name, schema: schema as Schema })))],
  providers: [Db],
  exports: [Db],
})
export class DbModule {}
