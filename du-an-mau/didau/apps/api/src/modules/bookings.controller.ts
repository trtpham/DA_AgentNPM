import { cancelBooking, daysBetween, today } from '@didau/rules';
import { Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException, Param, Post, Put, Query, Res } from '@nestjs/common';
import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsEmail, IsIn, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import type { FastifyReply } from 'fastify';
import { isValidObjectId } from 'mongoose';
import { Me, Need, type Session } from '../common/auth';
import { PageQuery, paged } from '../common/page';
import { Db } from '../db/db.module';
import type { Tour } from '../db/types';
import { Bookings } from './bookings.service';
import { PartyDto } from './catalog.controller';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class HoldDto {
  @ValidateNested() @Type(() => PartyDto) party: PartyDto;
  @IsOptional() @IsInt() @Min(0) @Max(20) singleRooms = 0;
  @IsOptional() @IsString() @MaxLength(20) voucher?: string;
}
class PersonDto {
  @trim() @Length(2, 80, { message: 'Nhập họ tên khách' }) name: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Nhập ngày sinh' }) birthday: string;
  @IsOptional() @IsString() @MaxLength(12) idNumber = '';
  @IsOptional() @trim() @IsString() @MaxLength(200) note = '';
}
class ContactDto {
  @trim() @Length(2, 80, { message: 'Nhập tên người liên hệ' }) name: string;
  @Matches(/^0[35789]\d{8}$/, { message: 'Số điện thoại liên hệ không hợp lệ' }) phone: string;
  @IsEmail({}, { message: 'Email liên hệ không hợp lệ' }) email: string;
}
class PassengersDto {
  @ArrayMinSize(1) @ArrayMaxSize(30) @ValidateNested({ each: true }) @Type(() => PersonDto) passengers: PersonDto[];
  @ValidateNested() @Type(() => ContactDto) contact: ContactDto;
  @IsOptional() @trim() @IsString() @MaxLength(500) note = '';
}
class PayDto {
  @IsIn(['deposit', 'balance']) kind: 'deposit' | 'balance';
  @Length(64, 64) token: string;
}
class CancelDto {
  @trim() @Length(3, 200, { message: 'Nhập lý do hủy' }) reason: string;
}
class MoveDto {
  @IsString() @Length(24, 24, { message: 'Chọn ngày mới' }) departure: string;
}
class ReviewDto {
  @IsInt() @Min(1) @Max(5) rating: number;
  @trim() @Length(10, 1_000, { message: 'Viết ít nhất 10 ký tự' }) comment: string;
}

@Controller()
export class BookingsController {
  constructor(
    private readonly db: Db,
    private readonly bookings: Bookings,
  ) {}

  @Post('departures/:id/hold')
  @Need('booking:own')
  async hold(@Me() me: Session, @Param('id') id: string, @Body() body: HoldDto) {
    const { code, holdUntil } = await this.bookings.hold(me, id, body);
    return { code, holdUntil };
  }

  @Post('departures/:id/wait')
  @HttpCode(200)
  @Need('booking:own')
  async wait(@Me() me: Session, @Param('id') id: string, @Body() { party }: HoldDto) {
    const departure = await this.db.departures.findById(id).lean();
    const seats = party.adult + party.child;
    if (!departure || departure.seats - departure.taken >= seats) throw new ConflictException('Chuyến này còn đủ chỗ, bạn đặt được ngay');
    await this.db.waitings.updateOne({ departure: id, user: me.id }, { $set: { seats } }, { upsert: true });
    return { message: 'Đã vào hàng chờ. Chúng tôi báo ngay khi có chỗ.' };
  }

  @Get('bookings')
  @Need('booking:own')
  async mine(@Me() me: Session, @Query() query: PageQuery) {
    const where = { user: me.id, status: { $ne: 'expired' as const } };
    const [items, total] = await Promise.all([this.db.bookings.find(where).sort({ createdAt: -1 }).skip((query.page - 1) * query.size).limit(query.size).populate<{ tour: Tour }>('tour', 'title slug place region km').lean(), this.db.bookings.countDocuments(where)]);
    return paged(items.map(({ code, status, startDate, days, party, quote, paid, tour, holdUntil }) => ({ code, status, startDate, days, party, total: quote.total, paid, tour, holdUntil })), total, query);
  }

  /** Người đã đi cùng ở các lượt đặt trước, để lần sau khỏi gõ lại. Không trả số căn cước. */
  @Get('companions')
  @Need('booking:own')
  async companions(@Me() me: Session) {
    const rows = await this.db.bookings.find({ user: me.id }).sort({ createdAt: -1 }).limit(30).select('passengers').lean();
    const known = new Map<string, { name: string; birthday: string; note: string }>();
    for (const { name, birthday, note } of rows.flatMap((row) => row.passengers)) if (!known.has(`${name}|${birthday}`)) known.set(`${name}|${birthday}`, { name, birthday, note });
    return [...known.values()].slice(0, 12);
  }

  @Get('bookings/:code')
  @Need('booking:own')
  async one(@Me() me: Session, @Param('code') code: string) {
    const booking = (await this.bookings.own(me, code)).toObject();
    const [moves, tour, departure, review] = await Promise.all([this.bookings.movesFor(booking), this.db.tours.findById(booking.tour).select('title slug place itinerary from bring effort').lean(), this.db.departures.findById(booking.departure).select('status pickup guide minGuests paidSeats').populate('guide', 'name phone').lean(), this.db.reviews.findOne({ booking: booking._id }).select('rating comment status').lean()]);
    const live = ['deposited', 'paid'].includes(booking.status) && daysBetween(today(), booking.startDate) >= 0;
    return { ...this.bookings.view(booking), tour, departure, review, moves, cancelNow: live ? cancelBooking({ total: booking.quote.total, paid: booking.paid, startDate: booking.startDate, today: today() }) : null };
  }

  @Put('bookings/:code/passengers')
  @Need('booking:own')
  async passengers(@Me() me: Session, @Param('code') code: string, @Body() { passengers, contact, note }: PassengersDto) {
    return this.bookings.view((await this.bookings.setPassengers(me, code, passengers, contact, note)).toObject());
  }

  @Post('bookings/:code/pay')
  @HttpCode(200)
  async pay(@Param('code') code: string, @Body() { kind, token }: PayDto) {
    const { status, paid } = await this.bookings.pay(code, kind, token);
    return { status, paid };
  }

  @Post('bookings/:code/cancel')
  @HttpCode(200)
  @Need('booking:own')
  async cancel(@Me() me: Session, @Param('code') code: string, @Body() { reason }: CancelDto) {
    const { status, cancel } = await this.bookings.cancel((await this.bookings.own(me, code)).toObject(), me.email, reason);
    return { status, cancel };
  }

  @Post('bookings/:code/move')
  @HttpCode(200)
  @Need('booking:own')
  async move(@Me() me: Session, @Param('code') code: string, @Body() { departure }: MoveDto) {
    const { status, startDate, quote, paid } = await this.bookings.move(me, code, departure);
    return { status, startDate, total: quote.total, paid };
  }

  @Get('bookings/:code/ticket.pdf')
  @Need('booking:own')
  async ticket(@Me() me: Session, @Param('code') code: string, @Res() reply: FastifyReply) {
    const booking = (await this.bookings.own(me, code)).toObject();
    if (!['paid', 'completed'].includes(booking.status)) throw new ConflictException('Vé có sau khi bạn trả đủ');
    return reply.type('application/pdf').header('content-disposition', `attachment; filename="${code}.pdf"`).send(await this.bookings.ticket(booking));
  }

  @Post('bookings/:code/review')
  @Need('booking:own')
  async review(@Me() me: Session, @Param('code') code: string, @Body() body: ReviewDto) {
    const booking = await this.bookings.own(me, code);
    if (booking.status !== 'completed') throw new ConflictException('Bạn đánh giá được sau khi chuyến đi kết thúc');
    await this.db.reviews.updateOne({ booking: booking._id }, { $set: { ...body, status: 'pending' }, $setOnInsert: { user: booking.user, tour: booking.tour } }, { upsert: true });
    return { message: 'Cảm ơn bạn. Đánh giá sẽ hiện sau khi được duyệt.' };
  }

  @Get('wishlist')
  @Need()
  async wishlist(@Me() me: Session) {
    const user = await this.db.users.findById(me.id).populate<{ wishlist: Tour[] }>('wishlist', 'slug title place days price region km from').lean();
    return user!.wishlist;
  }

  @Put('wishlist/:tour')
  @Need()
  async wish(@Me() me: Session, @Param('tour') tour: string) {
    const row = await this.db.tours.findOne(isValidObjectId(tour) ? { _id: tour } : { slug: tour }).select('_id').lean();
    if (!row) throw new NotFoundException('Không tìm thấy tour');
    await this.db.users.updateOne({ _id: me.id }, { $addToSet: { wishlist: row._id } });
    return { wished: true };
  }

  @Delete('wishlist/:tour')
  @Need()
  async unwish(@Me() me: Session, @Param('tour') tour: string) {
    const row = await this.db.tours.findOne(isValidObjectId(tour) ? { _id: tour } : { slug: tour }).select('_id').lean();
    if (row) await this.db.users.updateOne({ _id: me.id }, { $pull: { wishlist: row._id } });
    return { wished: false };
  }

  @Get('notices')
  @Need()
  async notices(@Me() me: Session) {
    const [items, unread] = await Promise.all([this.db.notices.find({ user: me.id }).sort({ createdAt: -1 }).limit(40).lean(), this.db.notices.countDocuments({ user: me.id, readAt: null })]);
    return { items, unread };
  }

  @Post('notices/read')
  @HttpCode(200)
  @Need()
  async read(@Me() me: Session) {
    await this.db.notices.updateMany({ user: me.id, readAt: null }, { readAt: new Date() });
    return { unread: 0 };
  }
}
