import { can } from '@didau/rules';
import { Body, Controller, ForbiddenException, Get, HttpCode, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { Me, Need, type Session } from '../common/auth';
import { Db } from '../db/db.module';
import type { Talk } from '../db/types';
import { Messages } from './messages';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class SayDto {
  @trim() @Length(1, 1_500, { message: 'Viết vài chữ rồi hãy gửi' }) text: string;
}
class OpenDto extends SayDto {
  @IsOptional() @IsString() @MaxLength(24) booking?: string;
}

const brief = ({ _id, title, code, messages, waiting, unread, updatedAt }: Talk) => ({ id: String(_id), title, code, last: messages.at(-1)?.text ?? '', waiting, unread, updatedAt });

/** Nhắn tin giữa khách và Đi Đâu. Mỗi lượt đặt một cuộc trò chuyện, hỏi chung thì một cuộc riêng. */
@Controller()
export class TalksController {
  constructor(
    private readonly db: Db,
    private readonly messages: Messages,
  ) {}

  private async mine(me: Session, id: string) {
    const talk = await this.db.talks.findOne({ _id: id, user: me.id }).lean();
    if (!talk) throw new NotFoundException('Không tìm thấy cuộc trò chuyện');
    return talk;
  }

  @Get('talks')
  @Need()
  async list(@Me() me: Session) {
    return (await this.db.talks.find({ user: me.id }).sort({ updatedAt: -1 }).limit(50).lean()).map(brief);
  }

  @Post('talks')
  @Need()
  @Throttle({ default: { limit: 40, ttl: 60_000 } })
  async open(@Me() me: Session, @Body() { booking, text }: OpenDto) {
    const row = booking ? await this.db.bookings.findOne({ code: booking, user: me.id }).populate<{ tour: { title: string } }>('tour', 'title').lean() : null;
    if (booking && !row) throw new NotFoundException('Không tìm thấy lượt đặt');
    const talk = await this.db.talks.findOneAndUpdate(
      { user: me.id, code: booking ?? '' },
      { $setOnInsert: { title: row ? row.tour.title : 'Hỏi chung' }, $set: { waiting: true }, $push: { messages: { side: 'guest', name: me.name, text, at: new Date() } } },
      { upsert: true, new: true },
    ).lean();
    return { id: String(talk._id) };
  }

  @Get('talks/:id')
  @Need()
  async read(@Me() me: Session, @Param('id') id: string) {
    const talk = await this.mine(me, id);
    if (talk.unread) await this.db.talks.updateOne({ _id: talk._id }, { unread: 0 }, { timestamps: false });
    return { ...brief(talk), unread: 0, messages: talk.messages };
  }

  @Post('talks/:id')
  @HttpCode(200)
  @Need()
  @Throttle({ default: { limit: 40, ttl: 60_000 } })
  async say(@Me() me: Session, @Param('id') id: string, @Body() { text }: SayDto) {
    const talk = await this.mine(me, id);
    await this.db.talks.updateOne({ _id: talk._id }, { $set: { waiting: true }, $push: { messages: { side: 'guest', name: me.name, text, at: new Date() } } });
    return { sent: true };
  }

  // ------------------------------------------------------------ phía nhân viên

  @Get('ops/talks')
  @Need('booking:manage')
  async inbox(@Query('waiting') waiting?: string) {
    const rows = await this.db.talks.find(waiting === '1' ? { waiting: true } : {}).sort({ waiting: -1, updatedAt: -1 }).limit(100).populate<{ user: { name: string; phone: string; email: string } }>('user', 'name phone email').lean();
    return rows.map((row) => ({ ...brief(row as unknown as Talk), user: { name: row.user?.name ?? 'Khách', phone: row.user?.phone ?? '', email: row.user?.email ?? '' } }));
  }

  @Get('ops/talks/:id')
  @Need('booking:manage')
  async open2(@Param('id') id: string) {
    const talk = await this.db.talks.findById(id).lean();
    if (!talk) throw new NotFoundException('Không tìm thấy cuộc trò chuyện');
    return { ...brief(talk), messages: talk.messages };
  }

  @Post('ops/talks/:id')
  @HttpCode(200)
  @Need('booking:manage')
  async answer(@Me() me: Session, @Param('id') id: string, @Body() { text }: SayDto) {
    const talk = await this.db.talks.findByIdAndUpdate(id, { $set: { waiting: false }, $inc: { unread: 1 }, $push: { messages: { side: 'staff', name: me.name, text, at: new Date() } } }, { new: true }).lean();
    if (!talk) throw new NotFoundException('Không tìm thấy cuộc trò chuyện');
    await this.messages.tell(talk.user, 'Đi Đâu trả lời tin nhắn của bạn', text, `/nhan-tin?mo=${id}`);
    return { sent: true };
  }

  /** Người dẫn đoàn nhắn một lần cho mọi khách trong chuyến; tin nằm trong cuộc trò chuyện của từng lượt đặt. */
  @Post('trips/:id/tell')
  @HttpCode(200)
  @Need()
  async tellAll(@Me() me: Session, @Param('id') id: string, @Body() { text }: SayDto) {
    const departure = await this.db.departures.findById(id).populate<{ tour: { title: string } }>('tour', 'title').lean();
    if (!departure) throw new NotFoundException('Không tìm thấy chuyến');
    if (!can(me.role, 'booking:manage') && String(departure.guide) !== me.id) throw new ForbiddenException('Chuyến này không phải của bạn');
    const rows = await this.db.bookings.find({ departure: id, status: { $in: ['deposited', 'paid', 'completed'] } }).select('user code').lean();
    for (const row of rows) {
      const talk = await this.db.talks.findOneAndUpdate({ user: row.user, code: row.code }, { $setOnInsert: { title: departure.tour.title, waiting: false }, $inc: { unread: 1 }, $push: { messages: { side: 'staff', name: me.name, text, at: new Date() } } }, { upsert: true, new: true }).lean();
      await this.messages.tell(row.user, `Tin từ người dẫn đoàn ${departure.tour.title}`, text, `/nhan-tin?mo=${String(talk._id)}`);
    }
    await this.db.log(me.email, 'Nhắn cả đoàn', `${departure.tour.title}, ${departure.startDate}`);
    return { sent: rows.length };
  }
}
