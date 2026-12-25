import { addDays, plain, slugify, today } from '@didau/rules';
import { Body, ConflictException, Controller, Get, HttpCode, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min } from 'class-validator';
import { MAYBE, Me, Need, type Session } from '../common/auth';
import { escapeRegex } from '../common/page';
import { Db } from '../db/db.module';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class RequestDto {
  @trim() @Length(2, 80, { message: 'Nhập họ tên' }) name: string;
  @Matches(/^0[35789]\d{8}$/, { message: 'Số điện thoại không hợp lệ' }) phone: string;
  @IsEmail({}, { message: 'Email không hợp lệ' }) email: string;
  @trim() @Length(2, 120, { message: 'Nhập nơi bạn muốn đến' }) destination: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Chọn ngày dự kiến' }) startDate: string;
  @IsInt() @Min(1) @Max(30) days: number;
  @IsInt({ message: 'Nhập số khách' }) @Min(1) @Max(500) guests: number;
  @IsInt() @Min(0) budget: number;
  @IsOptional() @trim() @IsString() @MaxLength(1_000) note = '';
}

class AnswerDto {
  @IsBoolean() accept: boolean;
}

@Controller()
export class ContentController {
  constructor(private readonly db: Db) {}

  @Get('home')
  async home() {
    const [tours, departures, guests, posts, reviews] = await Promise.all([
      this.db.tours.countDocuments({ active: true }),
      this.db.departures.countDocuments({ status: { $in: ['open', 'confirmed'] }, startDate: { $gt: today() } }),
      this.db.bookings.aggregate<{ total: number }>([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$seats' } } }]),
      this.db.posts.find({ publishedAt: { $lte: new Date() } }).sort({ publishedAt: -1 }).limit(3).select('-body').lean(),
      this.db.reviews.find({ status: 'approved', rating: 5 }).sort({ createdAt: -1 }).limit(60).populate<{ user: { name: string }; tour: { title: string; slug: string; region: string } }>([{ path: 'user', select: 'name' }, { path: 'tour', select: 'title slug region' }]).lean(),
    ]);
    // mỗi miền một lời kể, không để ba tấm bưu thiếp cùng một nơi
    const told = new Set<string>();
    const varied = reviews.filter(({ tour }) => tour && !told.has(tour.region) && told.add(tour.region)).slice(0, 3);
    return { tours, departures, guests: guests[0]?.total ?? 0, posts, reviews: varied.map(({ rating, comment, user, tour }) => ({ rating, comment, name: user?.name, tour: { title: tour.title, slug: tour.slug } })) };
  }

  /** Con số cho trang giới thiệu, đếm thẳng từ dữ liệu đang có. */
  @Get('about')
  async about() {
    const [tours, trips, guests, guides, stars] = await Promise.all([
      this.db.tours.countDocuments({ active: true }),
      this.db.departures.countDocuments({ status: 'finished' }),
      this.db.bookings.aggregate<{ total: number }>([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$seats' } } }]),
      this.db.users.countDocuments({ role: 'guide' }),
      this.db.reviews.aggregate<{ average: number; count: number }>([{ $match: { status: 'approved' } }, { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    ]);
    return { tours, trips, guests: guests[0]?.total ?? 0, guides, rating: stars[0] ?? { average: 0, count: 0 } };
  }

  /** Thời tiết và món ăn của mọi nơi, cho trang chọn mùa và trang ăn gì. */
  @Get('places')
  async places() {
    const rows = await this.db.tours.find({ active: true }).sort({ region: 1, title: 1 }).select('slug title region place days price from weather food').lean();
    return rows.map(({ slug, title, region, place, days, price, from, weather, food }) => ({ slug, title, region, place, days, price, from, weather: weather ?? [], food: food ?? [] }));
  }

  /** Người dẫn đoàn, không kèm số điện thoại và email. */
  @Get('guides')
  async guides() {
    const [people, trips] = await Promise.all([
      this.db.users.find({ role: 'guide' }).select('name bio').lean(),
      this.db.departures.aggregate<{ _id: { guide: unknown; tour: unknown }; done: number; guests: number }>([{ $match: { guide: { $ne: null }, status: { $in: ['finished', 'departed'] } } }, { $group: { _id: { guide: '$guide', tour: '$tour' }, done: { $sum: 1 }, guests: { $sum: '$taken' } } }]),
    ]);
    const tours = new Map((await this.db.tours.find({ active: true }).select('slug title region').lean()).map((tour) => [String(tour._id), tour]));
    return people
      .map(({ _id, name, bio }) => {
        const mine = trips.filter((row) => String(row._id.guide) === String(_id)).sort((a, b) => b.done - a.done);
        const led = mine.flatMap((row) => tours.get(String(row._id.tour)) ?? []);
        return { slug: slugify(name), name, bio, region: led[0]?.region ?? null, trips: mine.reduce((sum, row) => sum + row.done, 0), guests: mine.reduce((sum, row) => sum + row.guests, 0), tours: led.slice(0, 3).map(({ slug, title }) => ({ slug, title })) };
      })
      .sort((a, b) => b.trips - a.trips);
  }

  @Get('guides/:slug')
  async guide(@Param('slug') slug: string) {
    const people = await this.db.users.find({ role: 'guide' }).select('name bio').lean();
    const person = people.find((row) => slugify(row.name) === slug);
    if (!person) throw new NotFoundException('Không tìm thấy người dẫn đoàn');
    const departures = await this.db.departures.find({ guide: person._id }).sort({ startDate: 1 }).populate<{ tour: { slug: string; title: string; region: string; place: string } | null }>('tour', 'slug title region place').lean();
    const past = departures.filter((row) => ['finished', 'departed'].includes(row.status));
    const bookings = await this.db.bookings.find({ departure: { $in: past.map((row) => row._id) }, status: 'completed' }).select('_id').lean();
    const reviews = await this.db.reviews.find({ booking: { $in: bookings.map((row) => row._id) }, status: 'approved' }).sort({ createdAt: -1 }).populate<{ user: { name: string }; tour: { title: string; slug: string } }>([{ path: 'user', select: 'name' }, { path: 'tour', select: 'title slug' }]).lean();
    const count = new Map<string, { slug: string; title: string; place: string; times: number }>();
    for (const { tour } of past) if (tour) count.set(tour.slug, { slug: tour.slug, title: tour.title, place: tour.place, times: (count.get(tour.slug)?.times ?? 0) + 1 });
    return {
      slug, name: person.name, bio: person.bio, region: past.at(-1)?.tour?.region ?? null, trips: past.length, guests: past.reduce((sum, row) => sum + row.taken, 0),
      rating: reviews.length ? { average: reviews.reduce((sum, row) => sum + row.rating, 0) / reviews.length, count: reviews.length } : null,
      tours: [...count.values()].sort((a, b) => b.times - a.times),
      next: departures.filter((row) => row.startDate > today() && ['open', 'confirmed'].includes(row.status) && row.tour).slice(0, 5).map(({ _id, startDate, days, seats, taken, price, tour }) => ({ id: String(_id), startDate, days, left: Math.max(0, seats - taken), price, tour: { slug: tour!.slug, title: tour!.title } })),
      reviews: reviews.slice(0, 9).map(({ rating, comment, createdAt, user, tour }) => ({ rating, comment, createdAt, name: user?.name ?? 'Khách', tour: { slug: tour.slug, title: tour.title } })),
    };
  }

  /** Chuyến khởi hành trong ba tuần tới còn ít chỗ, chuyến gần kín đứng trước. */
  @Get('last-seats')
  async lastSeats() {
    const rows = await this.db.departures.find({ status: { $in: ['open', 'confirmed'] }, startDate: { $gt: addDays(today(), 1), $lte: addDays(today(), 21) } }).populate<{ tour: { slug: string; title: string; from: string; active: boolean } | null }>('tour', 'slug title from active').lean();
    return rows
      .flatMap(({ _id, startDate, days, seats, taken, price, tour }) => (tour?.active && seats > taken ? [{ id: String(_id), startDate, days, left: seats - taken, price, tour: { slug: tour.slug, title: tour.title, from: tour.from } }] : []))
      .sort((a, b) => a.left - b.left || a.startDate.localeCompare(b.startDate))
      .slice(0, 8);
  }

  @Get('vouchers')
  async vouchers() {
    const rows = await this.db.vouchers.find({ active: true, $or: [{ expiresOn: null }, { expiresOn: { $gte: today() } }] }).lean();
    return rows.filter((row) => row.limit === null || row.used < row.limit).map(({ code, type, value, minimum, cap, expiresOn }) => ({ code, type, value, minimum, cap, expiresOn }));
  }

  @Get('posts')
  posts() {
    return this.db.posts.find({ publishedAt: { $lte: new Date() } }).sort({ publishedAt: -1 }).select('-body').lean();
  }

  @Get('posts/:slug')
  async post(@Param('slug') slug: string) {
    const post = await this.db.posts.findOne({ slug, publishedAt: { $lte: new Date() } }).lean();
    if (!post) throw new NotFoundException('Không tìm thấy bài viết');
    return post;
  }

  /** Đoàn riêng: khách mô tả nhu cầu, điều hành viên báo giá qua email. */
  @Post('requests')
  @HttpCode(201)
  @Throttle({ default: { limit: 10, ttl: 60 * 60_000 } })
  @Need(MAYBE)
  async request(@Me() me: Session | undefined, @Body() body: RequestDto) {
    await this.db.requests.create({ ...body, user: me?.id ?? null });
    return { message: 'Đã nhận yêu cầu. Chúng tôi gửi báo giá qua email trong một ngày làm việc.' };
  }

  @Get('requests/mine')
  @Need()
  myRequests(@Me() me: Session) {
    return this.db.requests.find({ user: me.id }).sort({ createdAt: -1 }).limit(20).select('-user').lean();
  }

  @Post('requests/:id/answer')
  @HttpCode(200)
  @Need()
  async answerQuote(@Me() me: Session, @Param('id') id: string, @Body() { accept }: AnswerDto) {
    const row = await this.db.requests.findOneAndUpdate({ _id: id, user: me.id, status: 'quoted' }, { status: accept ? 'accepted' : 'declined' }, { new: true }).lean();
    if (!row) throw new ConflictException('Báo giá này không còn chờ bạn trả lời');
    await this.db.log(me.email, accept ? 'Nhận báo giá đoàn' : 'Từ chối báo giá đoàn', row.destination);
    return { status: row.status };
  }

  /** Ô tìm nhanh trên đầu trang: tour theo tên hoặc điểm dừng, bài cẩm nang theo tiêu đề. */
  @Get('search')
  async search(@Query('q') q = '') {
    const words = plain(String(q).slice(0, 80)).split(' ').filter(Boolean);
    if (!words.length) return { tours: [], posts: [] };
    const [tours, posts] = await Promise.all([
      this.db.tours.find({ active: true, $and: words.map((word) => ({ searchText: new RegExp(escapeRegex(word)) })) }).limit(6).select('slug title days price place').lean(),
      this.db.posts.find({ publishedAt: { $lte: new Date() } }).select('slug title excerpt').lean(),
    ]);
    return { tours: tours.map(({ slug, title, days, price, place }) => ({ slug, title, days, price, place })), posts: posts.filter((post) => words.every((word) => plain(`${post.title} ${post.excerpt}`).includes(word))).slice(0, 4).map(({ slug, title }) => ({ slug, title })) };
  }
}
