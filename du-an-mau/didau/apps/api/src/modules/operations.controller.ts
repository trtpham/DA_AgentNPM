import { type Role, addDays, can, canMove, endDate, plain, slugify, today, tripsClash } from '@didau/rules';
import { BadRequestException, Body, ConflictException, Controller, Delete, ForbiddenException, Get, HttpCode, NotFoundException, Param, Patch, Post, Query } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsEmail, IsIn, IsInt, IsNumber, IsOptional, IsString, Length, Matches, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { Me, Need, type Session } from '../common/auth';
import { PageQuery, escapeRegex, paged } from '../common/page';
import { Db } from '../db/db.module';
import type { Tour, User } from '../db/types';
import { Bookings } from './bookings.service';
import { Messages } from './messages';
import { Seats } from './seats';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class HourDto {
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Giờ ghi theo kiểu 07:30' }) at: string;
  @trim() @Length(2, 200) text: string;
}
class NamedDto {
  @trim() @Length(2, 80) name: string;
  @trim() @MaxLength(400) text: string;
}
class AskDto {
  @trim() @Length(5, 160) q: string;
  @trim() @Length(2, 600) a: string;
}
class StopDto {
  @trim() @Length(2, 120) title: string;
  @trim() @Length(2, 60) place: string;
  @IsArray() @ArrayMinSize(2) @ArrayMaxSize(2) @IsNumber({}, { each: true }) at: [number, number];
  @IsString() @MaxLength(1_500) text: string;
  @IsString() @MaxLength(60) meals: string;
  @IsString() @MaxLength(80) stay: string;
  @IsOptional() @ArrayMaxSize(16) @ValidateNested({ each: true }) @Type(() => HourDto) hours?: HourDto[];
}
class TourDto {
  @trim() @Length(5, 120, { message: 'Tên tour cần ít nhất 5 ký tự' }) title: string;
  @IsIn(['north', 'central', 'highlands', 'south'], { message: 'Chọn vùng' }) region: Tour['region'];
  @trim() @Length(2, 80) place: string;
  @trim() @Length(2, 80) from: string;
  @IsInt() @Min(0) @Max(3_500) km: number;
  @trim() @Length(2, 60) transport: string;
  @IsInt() @Min(1) @Max(3) level: number;
  @trim() @Length(10, 400) summary: string;
  @IsString({ each: true }) @ArrayMaxSize(10) highlights: string[];
  @IsString({ each: true }) @ArrayMaxSize(20) includes: string[];
  @IsString({ each: true }) @ArrayMaxSize(20) excludes: string[];
  @ArrayMinSize(1, { message: 'Lịch trình cần ít nhất một ngày' }) @ArrayMaxSize(20) @ValidateNested({ each: true }) @Type(() => StopDto) itinerary: StopDto[];
  @IsInt() @Min(100_000, { message: 'Giá quá thấp' }) price: number;
  @IsInt() @Min(0) singleSupplement: number;
  @IsOptional() @ArrayMaxSize(8) @ValidateNested({ each: true }) @Type(() => NamedDto) food?: NamedDto[];
  @IsOptional() @ArrayMaxSize(8) @ValidateNested({ each: true }) @Type(() => NamedDto) sleep?: NamedDto[];
  @IsOptional() @trim() @MaxLength(400) effort?: string;
  @IsOptional() @IsString({ each: true }) @ArrayMaxSize(15) bring?: string[];
  @IsOptional() @ArrayMaxSize(12) @ValidateNested({ each: true }) @Type(() => AskDto) asks?: AskDto[];
  @IsBoolean() active: boolean;
}
class DepartureDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Chọn ngày khởi hành' }) startDate: string;
  @IsInt() @Min(1) @Max(60) seats: number;
  @IsInt() @Min(1) @Max(60) minGuests: number;
  @IsInt() @Min(100_000) price: number;
  @trim() @Length(3, 160, { message: 'Nhập điểm đón' }) pickup: string;
  /** Mở luôn nhiều tuần liền, mỗi tuần một chuyến cùng thứ. */
  @IsOptional() @IsInt() @Min(1) @Max(12) repeat?: number;
}
class StatusDto {
  @IsIn(['confirmed', 'departed', 'finished', 'cancelled']) status: 'confirmed' | 'departed' | 'finished' | 'cancelled';
  @IsOptional() @trim() @IsString() @MaxLength(200) reason = '';
}
class GuideDto {
  @IsOptional() @IsString() guide: string | null;
}
class ReasonDto {
  @trim() @Length(3, 200, { message: 'Nhập lý do' }) reason: string;
}
class QuoteReplyDto {
  @IsInt() @Min(100_000, { message: 'Nhập giá báo cho cả đoàn' }) price: number;
  @trim() @Length(10, 2_000, { message: 'Nội dung báo giá quá ngắn' }) reply: string;
}
class DecisionDto {
  @IsIn(['approved', 'rejected']) status: 'approved' | 'rejected';
  @IsOptional() @trim() @IsString() @MaxLength(600) answer?: string;
}
class VoucherDto {
  @Matches(/^[A-Z0-9]{3,20}$/, { message: 'Mã gồm 3–20 chữ hoa hoặc số' }) code: string;
  @IsIn(['percent', 'fixed']) type: 'percent' | 'fixed';
  @IsInt() @Min(1) value: number;
  @IsInt() @Min(0) minimum: number;
  @IsOptional() @IsInt() @Min(1) cap: number | null;
  @IsOptional() @IsInt() @Min(1) limit: number | null;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) expiresOn: string | null;
  @IsBoolean() active: boolean;
}
class PostDto {
  @trim() @Length(5, 140, { message: 'Tiêu đề cần ít nhất 5 ký tự' }) title: string;
  @trim() @Length(10, 300, { message: 'Tóm tắt cần ít nhất 10 ký tự' }) excerpt: string;
  @trim() @Length(50, 20_000, { message: 'Nội dung quá ngắn' }) body: string;
  @IsIn(['north', 'central', 'highlands', 'south'], { message: 'Chọn vùng' }) region: Tour['region'];
  @IsBoolean() published: boolean;
}
class StaffDto {
  @trim() @Length(2, 80, { message: 'Nhập họ tên' }) name: string;
  @IsEmail({}, { message: 'Email không hợp lệ' }) email: string;
  @Matches(/^0[35789]\d{8}$/, { message: 'Số điện thoại không hợp lệ' }) phone: string;
  @IsIn(['guide', 'operator', 'admin']) role: Role;
  @IsString() @MinLength(8, { message: 'Mật khẩu cần ít nhất 8 ký tự' }) password: string;
}
class UserPatchDto {
  @IsOptional() @IsIn(['customer', 'guide', 'operator', 'admin']) role?: Role;
  @IsOptional() @IsBoolean() disabled?: boolean;
}

@Controller('ops')
@Need('report:read')
export class OperationsController {
  constructor(
    private readonly db: Db,
    private readonly bookings: Bookings,
    private readonly messages: Messages,
    private readonly seats: Seats,
  ) {}

  @Get('dashboard')
  async dashboard() {
    const now = today();
    const since = new Date(Date.now() - 180 * 86_400_000);
    const [months, upcoming, risk, byRegion, requests, reviews, noGuide, talks] = await Promise.all([
      this.db.bookings.aggregate<{ _id: string; revenue: number; guests: number }>([{ $match: { createdAt: { $gte: since }, status: { $in: ['deposited', 'paid', 'completed'] } } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: '+07:00' } }, revenue: { $sum: '$paid' }, guests: { $sum: '$seats' } } }, { $sort: { _id: 1 } }]),
      this.db.departures.find({ startDate: { $gt: now }, status: { $in: ['open', 'confirmed'] } }).sort({ startDate: 1 }).limit(8).populate('tour', 'title slug').populate('guide', 'name').lean(),
      this.db.departures.countDocuments({ status: 'open', startDate: { $gt: now, $lte: endDate(now, 11) } }),
      this.db.bookings.aggregate<{ _id: string; revenue: number }>([{ $match: { status: { $in: ['deposited', 'paid', 'completed'] } } }, { $lookup: { from: 'tours', localField: 'tour', foreignField: '_id', as: 'tour' } }, { $group: { _id: { $first: '$tour.region' }, revenue: { $sum: '$paid' } } }]),
      this.db.requests.countDocuments({ status: 'new' }),
      this.db.reviews.countDocuments({ status: 'pending' }),
      this.db.departures.countDocuments({ guide: null, status: 'confirmed', startDate: { $gt: now } }),
      this.db.talks.countDocuments({ waiting: true }),
    ]);
    const owed = await this.db.bookings.aggregate<{ total: number }>([{ $match: { status: 'deposited' } }, { $group: { _id: null, total: { $sum: { $subtract: ['$quote.total', '$paid'] } } } }]);
    return { months: months.map(({ _id, revenue, guests }) => ({ month: _id, revenue, guests })), byRegion: byRegion.map(({ _id, revenue }) => ({ region: _id, revenue })), upcoming, risk, requests, reviews, noGuide, talks, owed: owed[0]?.total ?? 0 };
  }

  // ------------------------------------------------------------ tour và chuyến

  @Get('tours')
  tours() {
    return this.db.tours.find().sort({ region: 1, title: 1 }).select('-searchText').lean();
  }

  private derive = (body: TourDto) => ({ ...body, days: body.itinerary.length, searchText: plain(`${body.title} ${body.place} ${body.itinerary.map((stop) => stop.place).join(' ')}`) });

  @Post('tours')
  @Need('tour:write')
  async createTour(@Me() me: Session, @Body() body: TourDto) {
    const tour = await this.db.tours.create({ ...this.derive(body), slug: slugify(body.title) });
    await this.db.log(me.email, 'Thêm tour', tour.title);
    return tour;
  }

  @Patch('tours/:id')
  @Need('tour:write')
  async updateTour(@Me() me: Session, @Param('id') id: string, @Body() body: TourDto) {
    const tour = await this.db.tours.findByIdAndUpdate(id, this.derive(body), { new: true }).lean();
    if (!tour) throw new NotFoundException('Không tìm thấy tour');
    await this.db.log(me.email, 'Sửa tour', tour.title);
    return tour;
  }

  /** Nhân bản tour để sửa thành tour mới; bản sao ẩn cho tới khi được bật bán. */
  @Post('tours/:id/copy')
  @Need('tour:write')
  async copyTour(@Me() me: Session, @Param('id') id: string) {
    const source = await this.db.tours.findById(id).lean();
    if (!source) throw new NotFoundException('Không tìm thấy tour');
    const { _id, slug: _slug, rating: _rating, ...rest } = source;
    const title = `${source.title} (bản sao)`;
    const twins = await this.db.tours.countDocuments({ slug: new RegExp(`^${escapeRegex(slugify(title))}`) });
    const tour = await this.db.tours.create({ ...rest, title, slug: `${slugify(title)}${twins ? `-${twins + 1}` : ''}`, active: false });
    await this.db.log(me.email, 'Nhân bản tour', source.title);
    return tour;
  }

  /** Báo cáo theo ngày khởi hành: mỗi tour một dòng, gồm số chuyến, khách, tiền thu và tỉ lệ kín chỗ. */
  @Get('report')
  async report(@Query('from') from = addDays(today(), -90), @Query('to') to = today()) {
    const window = { startDate: { $gte: String(from), $lte: String(to) } };
    const [tours, departures, bookings] = await Promise.all([
      this.db.tours.find().select('title region').lean(),
      this.db.departures.find({ ...window, status: { $ne: 'cancelled' } }).select('tour seats paidSeats').lean(),
      this.db.bookings.find({ ...window, status: { $in: ['deposited', 'paid', 'completed', 'cancelled'] } }).select('tour seats paid status cancel quote').lean(),
    ]);
    const rows = tours.map((tour) => {
      const own = bookings.filter((row) => String(row.tour) === String(tour._id));
      const kept = own.filter((row) => row.status !== 'cancelled');
      const trips = departures.filter((row) => String(row.tour) === String(tour._id));
      const seats = trips.reduce((sum, row) => sum + row.seats, 0);
      return { title: tour.title, region: tour.region, trips: trips.length, guests: kept.reduce((sum, row) => sum + row.seats, 0), revenue: kept.reduce((sum, row) => sum + row.paid, 0), owed: kept.reduce((sum, row) => sum + row.quote.total - row.paid, 0), fees: own.reduce((sum, row) => sum + (row.cancel?.fee ?? 0), 0), cancelled: own.length - kept.length, filled: seats ? trips.reduce((sum, row) => sum + row.paidSeats, 0) / seats : 0 };
    });
    return { from, to, rows: rows.filter((row) => row.trips || row.cancelled).sort((a, b) => b.revenue - a.revenue) };
  }

  @Get('departures')
  async departures(@Query('from') from = today(), @Query('to') to = endDate(from, 120)) {
    return this.db.departures.find({ startDate: { $gte: String(from), $lte: String(to) } }).sort({ startDate: 1 }).populate('tour', 'title slug region').populate('guide', 'name phone').lean();
  }

  @Post('tours/:id/departures')
  @Need('departure:write')
  async createDeparture(@Me() me: Session, @Param('id') id: string, @Body() body: DepartureDto) {
    const tour = await this.db.tours.findById(id).lean();
    if (!tour) throw new NotFoundException('Không tìm thấy tour');
    if (body.startDate <= today()) throw new BadRequestException('Ngày khởi hành phải ở sau hôm nay');
    if (body.minGuests > body.seats) throw new BadRequestException('Số khách tối thiểu nhiều hơn số chỗ');
    const { repeat = 1, ...first } = body;
    const dates = Array.from({ length: repeat }, (_, week) => addDays(body.startDate, week * 7));
    const taken = new Set((await this.db.departures.find({ tour: tour._id, startDate: { $in: dates } }).select('startDate').lean()).map((row) => row.startDate));
    const free = dates.filter((date) => !taken.has(date));
    if (!free.length) throw new ConflictException('Các ngày này đã có chuyến');
    const opened = await this.db.departures.create(free.map((startDate) => ({ ...first, startDate, tour: tour._id, days: tour.days })));
    await this.db.log(me.email, 'Mở chuyến', `${tour.title}, ${free.join(', ')}`);
    return { ...opened[0]!.toObject(), opened: opened.length, skipped: taken.size };
  }

  @Patch('departures/:id/status')
  @Need('departure:write')
  async moveDeparture(@Me() me: Session, @Param('id') id: string, @Body() { status, reason }: StatusDto) {
    const departure = await this.db.departures.findById(id).lean();
    if (!departure) throw new NotFoundException('Không tìm thấy chuyến');
    if (!canMove(departure.status, status)) throw new ConflictException('Không chuyển được sang trạng thái này');
    if (status === 'cancelled' && reason.length < 3) throw new BadRequestException('Nhập lý do hủy để báo cho khách');
    const { modifiedCount } = await this.db.departures.updateOne({ _id: id, status: departure.status }, { status });
    if (!modifiedCount) throw new ConflictException('Chuyến vừa được người khác cập nhật');
    if (status === 'cancelled') {
      const affected = await this.db.bookings.find({ departure: id, status: { $in: ['held', 'deposited', 'paid'] } }).lean();
      for (const booking of affected) await this.bookings.cancel(booking, me.email, `Chuyến bị hủy: ${reason}`, true);
      await this.db.waitings.deleteMany({ departure: id });
    }
    if (status === 'finished') await this.db.bookings.updateMany({ departure: id, status: 'paid' }, { $set: { status: 'completed' }, $push: { events: { status: 'completed', at: new Date(), by: me.email } } });
    await this.db.log(me.email, `Chuyển chuyến sang ${status}`, `${departure.startDate} ${id}`);
    return { status };
  }

  /** Không cho giao hai chuyến chồng ngày cho cùng một hướng dẫn viên. */
  @Patch('departures/:id/guide')
  @Need('guide:assign')
  async assign(@Me() me: Session, @Param('id') id: string, @Body() { guide }: GuideDto) {
    const departure = await this.db.departures.findById(id).populate<{ tour: Tour }>('tour', 'title').lean();
    if (!departure) throw new NotFoundException('Không tìm thấy chuyến');
    if (guide) {
      const person = await this.db.users.findOne({ _id: guide, role: 'guide', disabled: false }).lean();
      if (!person) throw new NotFoundException('Không tìm thấy hướng dẫn viên');
      const others = await this.db.departures.find({ guide, _id: { $ne: departure._id }, status: { $in: ['open', 'confirmed', 'departed'] } }).lean();
      const clash = others.find((other) => tripsClash(departure, other));
      if (clash) throw new ConflictException(`${person.name} đã nhận chuyến ngày ${clash.startDate.split('-').reverse().join('/')}, hai chuyến cần cách nhau một ngày nghỉ`);
      await this.messages.tell(person._id, 'Bạn có chuyến mới', `${departure.tour.title}, khởi hành ${departure.startDate.split('-').reverse().join('/')}.`, '/huong-dan-vien');
    }
    await this.db.departures.updateOne({ _id: id }, { guide: guide || null });
    await this.db.log(me.email, guide ? 'Phân công hướng dẫn viên' : 'Bỏ phân công', `${departure.tour.title}, ${departure.startDate}`);
    return { guide };
  }

  @Get('guides')
  guides() {
    return this.db.users.find({ role: 'guide', disabled: false }).select('name phone bio').sort({ name: 1 }).lean();
  }

  // ------------------------------------------------------------ đặt chỗ

  @Get('bookings')
  @Need('booking:manage')
  async list(@Query() query: PageQuery) {
    const rx = query.q ? new RegExp(escapeRegex(query.q), 'i') : null;
    const where = { ...(query.status ? { status: query.status as never } : { status: { $ne: 'expired' as const } }), ...(rx && { $or: [{ code: rx }, { 'contact.name': rx }, { 'contact.phone': rx }] }) };
    const [items, total] = await Promise.all([this.db.bookings.find(where).sort({ createdAt: -1 }).skip((query.page - 1) * query.size).limit(query.size).populate('tour', 'title').select('-passengers.idNumber').lean(), this.db.bookings.countDocuments(where)]);
    return paged(items, total, query);
  }

  @Post('bookings/:code/cancel')
  @HttpCode(200)
  @Need('booking:manage')
  async cancel(@Me() me: Session, @Param('code') code: string, @Body() { reason }: ReasonDto) {
    const booking = await this.db.bookings.findOne({ code }).lean();
    if (!booking) throw new NotFoundException('Không tìm thấy lượt đặt');
    const { status, cancel } = await this.bookings.cancel(booking, me.email, reason);
    await this.db.log(me.email, 'Hủy lượt đặt', code);
    return { status, cancel };
  }

  // ------------------------------------------------------------ báo giá, đánh giá, ưu đãi

  @Get('requests')
  @Need('request:quote')
  requests() {
    return this.db.requests.find().sort({ status: 1, createdAt: -1 }).limit(200).lean();
  }

  @Post('requests/:id/quote')
  @HttpCode(200)
  @Need('request:quote')
  async quote(@Me() me: Session, @Param('id') id: string, @Body() { price, reply }: QuoteReplyDto) {
    const request = await this.db.requests.findOneAndUpdate({ _id: id, status: 'new' }, { status: 'quoted', price, reply }, { new: true }).lean();
    if (!request) throw new ConflictException('Yêu cầu này đã được trả lời');
    if (request.user) await this.messages.tell(request.user, `Có báo giá đoàn đi ${request.destination}`, `${reply} Giá cho cả đoàn: ${price.toLocaleString('vi-VN')} đ.`, '/doan-rieng');
    else await this.messages.mail(request.email, `Báo giá đoàn đi ${request.destination}`, [`Chào ${request.name},`, reply, `Giá cho cả đoàn ${request.guests} khách: ${price.toLocaleString('vi-VN')} đ.`]);
    await this.db.log(me.email, 'Báo giá đoàn riêng', request.destination);
    return request;
  }

  @Get('reviews')
  @Need('review:moderate')
  reviews(@Query('status') status = 'pending') {
    return this.db.reviews.find({ status: String(status) as 'pending' }).sort({ createdAt: -1 }).limit(100).populate('user', 'name').populate('tour', 'title').lean();
  }

  @Patch('reviews/:id')
  @Need('review:moderate')
  async decide(@Param('id') id: string, @Body() { status, answer }: DecisionDto) {
    const review = await this.db.reviews.findByIdAndUpdate(id, { status, ...(answer !== undefined && { answer }) }, { new: true }).lean();
    if (!review) throw new NotFoundException('Không tìm thấy đánh giá');
    const [stat] = await this.db.reviews.aggregate<{ average: number; count: number }>([{ $match: { tour: review.tour, status: 'approved' } }, { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
    await this.db.tours.updateOne({ _id: review.tour }, { rating: { average: stat?.average ?? 0, count: stat?.count ?? 0 } });
    return review;
  }

  @Get('vouchers')
  @Need('voucher:write')
  vouchers() {
    return this.db.vouchers.find().sort({ active: -1, code: 1 }).lean();
  }

  @Post('vouchers')
  @HttpCode(200)
  @Need('voucher:write')
  async saveVoucher(@Me() me: Session, @Body() body: VoucherDto) {
    if (body.type === 'percent' && body.value > 100) throw new BadRequestException('Phần trăm giảm không được quá 100');
    const voucher = await this.db.vouchers.findOneAndUpdate({ code: body.code }, { $set: { ...body, cap: body.cap ?? null, limit: body.limit ?? null, expiresOn: body.expiresOn ?? null } }, { new: true, upsert: true }).lean();
    await this.db.log(me.email, 'Lưu mã ưu đãi', body.code);
    return voucher;
  }

  @Get('posts')
  @Need('post:write')
  posts() {
    return this.db.posts.find().sort({ _id: -1 }).lean();
  }

  @Post('posts')
  @Need('post:write')
  async createPost(@Me() me: Session, @Body() { published, ...data }: PostDto) {
    const post = await this.db.posts.create({ ...data, slug: slugify(data.title), publishedAt: published ? new Date() : null });
    await this.db.log(me.email, 'Viết bài', post.title);
    return post;
  }

  @Patch('posts/:id')
  @Need('post:write')
  async updatePost(@Me() me: Session, @Param('id') id: string, @Body() { published, ...data }: PostDto) {
    const old = await this.db.posts.findById(id).lean();
    if (!old) throw new NotFoundException('Không tìm thấy bài viết');
    await this.db.posts.updateOne({ _id: id }, { ...data, publishedAt: published ? (old.publishedAt ?? new Date()) : null });
    await this.db.log(me.email, 'Sửa bài', data.title);
    return { published };
  }

  // ------------------------------------------------------------ người dùng

  @Get('users')
  @Need('user:manage')
  async users(@Query() query: PageQuery) {
    const rx = query.q ? new RegExp(escapeRegex(query.q), 'i') : null;
    const where = { ...(query.status && { role: query.status as Role }), ...(rx && { $or: [{ name: rx }, { email: rx }, { phone: rx }] }) };
    const [items, total] = await Promise.all([this.db.users.find(where).sort({ createdAt: -1 }).skip((query.page - 1) * query.size).limit(query.size).select('-passwordHash').lean(), this.db.users.countDocuments(where)]);
    return paged(items, total, query);
  }

  /** Hồ sơ một khách: đã đặt gì, tiêu bao nhiêu, còn nợ không. */
  @Get('users/:id')
  @Need('user:manage')
  async profile(@Param('id') id: string) {
    const user = await this.db.users.findById(id).select('name email phone role disabled createdAt bio').lean();
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');
    const [bookings, reviews] = await Promise.all([
      this.db.bookings.find({ user: id, status: { $nin: ['expired', 'held'] } }).sort({ startDate: -1 }).limit(50).select('code status startDate seats paid quote.total').populate('tour', 'title slug').lean(),
      this.db.reviews.countDocuments({ user: id }),
    ]);
    const kept = bookings.filter((row) => row.status !== 'cancelled');
    return { ...user, bookings, reviews, spent: kept.reduce((sum, row) => sum + row.paid, 0), owed: kept.reduce((sum, row) => sum + row.quote.total - row.paid, 0) };
  }

  @Post('users')
  @Need('user:manage')
  async createStaff(@Me() me: Session, @Body() { password, ...data }: StaffDto) {
    const user = await this.db.users.create({ ...data, email: data.email.toLowerCase(), passwordHash: await argon2.hash(password) });
    await this.db.log(me.email, 'Tạo tài khoản', user.email);
    return { id: String(user._id) };
  }

  @Patch('users/:id')
  @Need('user:manage')
  async updateUser(@Me() me: Session, @Param('id') id: string, @Body() body: UserPatchDto) {
    if (id === me.id) throw new BadRequestException('Bạn không thể tự đổi quyền hoặc khóa chính mình');
    const user = await this.db.users.findByIdAndUpdate(id, body, { new: true }).lean();
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');
    await this.db.log(me.email, 'Sửa tài khoản', user.email);
    return { role: user.role, disabled: user.disabled };
  }

  @Get('audit')
  @Need('user:manage')
  audit() {
    return this.db.audits.find().sort({ createdAt: -1 }).limit(200).lean();
  }
}

/** Danh sách đoàn: hướng dẫn viên chỉ xem được chuyến của mình, điều hành viên xem được mọi chuyến. */
@Controller('trips')
export class TripsController {
  constructor(private readonly db: Db) {}

  @Get()
  @Need('trip:own')
  mine(@Me() me: Session) {
    return this.db.departures.find({ guide: me.id, status: { $ne: 'cancelled' } }).sort({ startDate: -1 }).limit(40).populate('tour', 'title slug place itinerary').lean();
  }

  private async open(me: Session, id: string) {
    const departure = await this.db.departures.findById(id).populate<{ tour: Tour }>('tour', 'title slug itinerary').populate<{ guide: User | null }>('guide', 'name phone').lean();
    if (!departure) throw new NotFoundException('Không tìm thấy chuyến');
    if (!can(me.role, 'booking:manage') && String(departure.guide?._id) !== me.id) throw new ForbiddenException('Chuyến này không phải của bạn');
    return departure;
  }

  @Get(':id')
  @Need()
  async manifest(@Me() me: Session, @Param('id') id: string) {
    const departure = await this.open(me, id);
    const bookings = await this.db.bookings.find({ departure: id, status: { $in: ['deposited', 'paid', 'completed'] } }).sort({ createdAt: 1 }).lean();
    return { departure, bookings: bookings.map(({ code, status, passengers, contact, note, singleRooms, quote, paid }) => ({ code, status, passengers, contact, note, singleRooms, owed: quote.total - paid })) };
  }

  @Post(':id/check-in')
  @HttpCode(200)
  @Need()
  async checkIn(@Me() me: Session, @Param('id') id: string, @Body() body: { passenger: string; present: boolean }) {
    const departure = await this.open(me, id);
    if (!['confirmed', 'departed'].includes(departure.status)) throw new ConflictException('Chỉ điểm danh khi chuyến đã chắc chắn đi');
    const { matchedCount } = await this.db.bookings.updateOne({ departure: id, 'passengers._id': String(body.passenger) }, { $set: { 'passengers.$.checkedIn': body.present === true } });
    if (!matchedCount) throw new NotFoundException('Không tìm thấy khách trong đoàn');
    return { present: body.present === true };
  }

  /** Quét mã QR trên vé: điểm danh cả nhóm cùng một mã đặt chỗ. */
  @Post(':id/scan')
  @HttpCode(200)
  @Need()
  async scan(@Me() me: Session, @Param('id') id: string, @Body() body: { code: string }) {
    const departure = await this.open(me, id);
    if (!['confirmed', 'departed'].includes(departure.status)) throw new ConflictException('Chỉ điểm danh khi chuyến đã chắc chắn đi');
    const code = String(body.code).replace(/^didau:/, '').trim().toUpperCase();
    const booking = await this.db.bookings.findOne({ code, departure: id, status: { $in: ['paid', 'completed'] } }).lean();
    if (!booking) throw new NotFoundException('Vé này không thuộc chuyến hoặc chưa trả đủ');
    await this.db.bookings.updateOne({ _id: booking._id }, { $set: { 'passengers.$[].checkedIn': true } });
    return { code, names: booking.passengers.map((person) => person.name) };
  }
}

