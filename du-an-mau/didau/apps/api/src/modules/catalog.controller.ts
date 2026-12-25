import { THEMES, addDays, inTheme, plain, quote, today } from '@didau/rules';
import { Body, Controller, Get, HttpCode, NotFoundException, Param, Post, Query, Sse } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { type Observable, filter, map } from 'rxjs';
import { PageQuery, escapeRegex, paged, toNumber } from '../common/page';
import { Db } from '../db/db.module';
import type { Departure } from '../db/types';
import { Seats } from './seats';
import { Vouchers } from './vouchers';

export class PartyDto {
  @IsInt() @Min(0) @Max(20) adult: number;
  @IsOptional() @IsInt() @Min(0) @Max(20) child = 0;
  @IsOptional() @IsInt() @Min(0) @Max(20) infant = 0;
}

class QuoteDto {
  @ValidateNested() @Type(() => PartyDto) party: PartyDto;
  @IsOptional() @IsInt() @Min(0) @Max(20) singleRooms = 0;
  @IsOptional() @IsString() @MaxLength(20) voucher?: string;
}

class TourQuery extends PageQuery {
  @IsOptional() @IsIn(['north', 'central', 'highlands', 'south']) region?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}$/) month?: string;
  @IsOptional() @toNumber() @IsInt() maxDays?: number;
  @IsOptional() @toNumber() @IsInt() maxPrice?: number;
  @IsOptional() @toNumber() @IsInt() @Min(1) guests?: number;
  @IsOptional() @IsString() @MaxLength(40) start?: string;
  @IsOptional() @toNumber() @IsInt() @Min(1) @Max(3) level?: number;
  @IsOptional() @IsIn(['soon', 'price', 'days', 'rating']) sort?: string;
  @IsOptional() @IsIn(THEMES.map(({ key }) => key)) theme?: string;
}

export const publicDeparture = ({ _id, startDate, days, seats, taken, minGuests, paidSeats, price, status, pickup }: Departure) => ({ id: String(_id), startDate, days, seats, left: Math.max(0, seats - taken), minGuests, paidSeats, price, status, pickup });

@Controller()
export class CatalogController {
  constructor(
    private readonly db: Db,
    private readonly seats: Seats,
    private readonly vouchers: Vouchers,
  ) {}

  @Get('tours')
  async list(@Query() query: TourQuery) {
    const words = plain(query.q ?? '').split(' ').filter(Boolean);
    const found = await this.db.tours
      .find({ active: true, ...(query.region && { region: query.region }), ...(query.maxDays && { days: { $lte: query.maxDays } }), ...(query.start && { from: query.start }), ...(query.level && { level: { $lte: query.level } }), ...(words.length && { $and: words.map((word) => ({ searchText: new RegExp(escapeRegex(word)) })) }) })
      .lean();
    const tours = query.theme ? found.filter((tour) => inTheme(query.theme!, tour)) : found;
    const from = query.month ? `${query.month}-01` : today();
    const departures = await this.db.departures.find({ tour: { $in: tours.map((tour) => tour._id) }, status: { $in: ['open', 'confirmed'] }, startDate: { $gt: from < today() ? today() : addDays(from, -1), ...(query.month && { $lte: `${query.month}-31` }) } }).sort({ startDate: 1 }).lean();
    const filtering = Boolean(query.month || query.guests || query.maxPrice);
    const cards = tours.flatMap((tour) => {
      const fits = departures.filter((departure) => String(departure.tour) === String(tour._id) && departure.seats - departure.taken >= (query.guests ?? 1) && (!query.maxPrice || departure.price <= query.maxPrice));
      if (filtering && !fits.length) return [];
      const prices = fits.map((departure) => departure.price);
      const { _id, slug, title, region, place, from: start, km, days, transport, level, summary, rating, itinerary } = tour;
      return [{ id: String(_id), slug, title, region, place, from: start, km, days, transport, level, summary, rating, stops: itinerary.map((stop) => ({ place: stop.place, at: stop.at })), price: prices.length ? Math.min(...prices) : tour.price, next: fits.slice(0, 4).map(publicDeparture) }];
    });
    const order = { price: (card: (typeof cards)[number]) => card.price, days: (card: (typeof cards)[number]) => card.days, rating: (card: (typeof cards)[number]) => -card.rating.average, soon: (card: (typeof cards)[number]) => Date.parse(card.next[0]?.startDate ?? '9999-12-31') }[query.sort ?? 'soon']!;
    cards.sort((a, b) => order(a) - order(b));
    return paged(cards.slice((query.page - 1) * query.size, query.page * query.size), cards.length, query);
  }

  @Get('tours/:slug')
  async detail(@Param('slug') slug: string) {
    const tour = await this.db.tours.findOne({ slug, active: true }).lean();
    if (!tour) throw new NotFoundException('Không tìm thấy tour');
    const [departures, reviews, related] = await Promise.all([
      this.db.departures.find({ tour: tour._id, startDate: { $gt: today() }, status: { $in: ['open', 'confirmed'] } }).sort({ startDate: 1 }).lean(),
      this.db.reviews.find({ tour: tour._id, status: 'approved' }).sort({ createdAt: -1 }).limit(8).populate<{ user: { name: string } }>('user', 'name').lean(),
      this.db.tours.find({ region: tour.region, active: true, _id: { $ne: tour._id } }).limit(3).select('slug title place days price km from').lean(),
    ]);
    // người dẫn của các chuyến sắp tới, xếp theo số chuyến; không đưa số điện thoại ra trang công khai
    const leads = await this.db.users.find({ _id: { $in: departures.map((item) => item.guide).filter(Boolean) } }).select('name bio').lean();
    const tally = await this.db.reviews.aggregate<{ _id: number; count: number }>([{ $match: { tour: tour._id, status: 'approved' } }, { $group: { _id: '$rating', count: { $sum: 1 } } }]);
    const { searchText: _searchText, _id, ...rest } = tour;
    return { ...rest, id: String(_id), departures: departures.map(publicDeparture), reviews: reviews.map(({ rating, comment, createdAt, user, answer }) => ({ rating, comment, createdAt, answer: answer ?? '', name: user?.name ?? 'Khách' })), related, guides: leads.map(({ name, bio }) => ({ name, bio })), stars: [5, 4, 3, 2, 1].map((star) => tally.find((row) => row._id === star)?.count ?? 0) };
  }

  @Post('departures/:id/quote')
  @HttpCode(200)
  async quote(@Param('id') id: string, @Body() body: QuoteDto) {
    const departure = await this.db.departures.findById(id).populate<{ tour: { singleSupplement: number } }>('tour', 'singleSupplement').lean();
    if (!departure) throw new NotFoundException('Không tìm thấy chuyến');
    const voucher = body.voucher ? await this.vouchers.usable(body.voucher) : null;
    return quote({ price: departure.price, singleSupplement: departure.tour.singleSupplement, startDate: departure.startDate, today: today(), party: body.party, singleRooms: body.singleRooms, voucher });
  }

  /** Số chỗ còn lại, đẩy về trang tour ngay khi có người giữ hoặc trả chỗ. */
  @Sse('tours/:slug/seats')
  @SkipThrottle()
  async live(@Param('slug') slug: string): Promise<Observable<{ data: { id: string; left: number; status: string } }>> {
    const tour = await this.db.tours.findOne({ slug }).select('_id').lean();
    if (!tour) throw new NotFoundException('Không tìm thấy tour');
    return this.seats.changes.pipe(filter((change) => change.tour === String(tour._id)), map(({ id, left, status }) => ({ data: { id, left, status } })));
  }
}
