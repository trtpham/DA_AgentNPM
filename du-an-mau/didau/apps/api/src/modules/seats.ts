import { pickFromWaitlist, reachesMinimum } from '@didau/rules';
import { ConflictException, Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';
import { Db } from '../db/db.module';
import type { Departure, Id } from '../db/types';
import { Messages } from './messages';

interface SeatChange {
  id: string;
  tour: string;
  left: number;
  status: string;
}

/** Nơi duy nhất được đổi số chỗ. Mỗi thay đổi là một câu cập nhật có điều kiện nên không bao giờ bán quá số chỗ. */
@Injectable()
export class Seats {
  readonly changes = new Subject<SeatChange>();

  constructor(
    private readonly db: Db,
    private readonly messages: Messages,
  ) {}

  private publish(departure: Departure) {
    this.changes.next({ id: String(departure._id), tour: String(departure.tour), left: departure.seats - departure.taken, status: departure.status });
  }

  async hold(id: Id | string, count: number) {
    const departure = await this.db.departures.findOneAndUpdate({ _id: id, status: { $in: ['open', 'confirmed'] }, $expr: { $lte: [{ $add: ['$taken', count] }, '$seats'] } }, { $inc: { taken: count } }, { new: true }).lean();
    if (!departure) {
      const now = await this.db.departures.findById(id).lean();
      const left = now ? now.seats - now.taken : 0;
      throw new ConflictException(now && ['open', 'confirmed'].includes(now.status) ? (left > 0 ? `Chuyến này chỉ còn ${left} chỗ` : 'Chuyến này vừa hết chỗ') : 'Chuyến này không nhận khách nữa');
    }
    this.publish(departure);
    return departure;
  }

  /** Ghi nhận chỗ đã trả tiền; đủ khách tối thiểu thì chuyến thành "chắc chắn đi" và báo cho cả đoàn. */
  async markPaid(id: Id | string, count: number) {
    const departure = (await this.db.departures.findByIdAndUpdate(id, { $inc: { paidSeats: count } }, { new: true }).lean())!;
    if (!reachesMinimum(departure, departure.paidSeats)) return;
    const changed = await this.db.departures.findOneAndUpdate({ _id: id, status: 'open' }, { status: 'confirmed' }, { new: true }).lean();
    if (!changed) return;
    this.publish(changed);
    const bookings = await this.db.bookings.find({ departure: id, status: { $in: ['deposited', 'paid'] } }).lean();
    for (const booking of bookings) await this.messages.tell(booking.user, `Chuyến ${booking.code} chắc chắn khởi hành`, 'Đoàn đã đủ khách tối thiểu. Hẹn gặp bạn ngày khởi hành.', `/chuyen-di/${booking.code}`);
  }

  async release(id: Id | string, count: number, paid: boolean) {
    const departure = await this.db.departures.findByIdAndUpdate(id, { $inc: { taken: -count, ...(paid && { paidSeats: -count }) } }, { new: true }).lean();
    if (!departure) return;
    this.publish(departure);
    if (!['open', 'confirmed'].includes(departure.status)) return;
    const queue = await this.db.waitings.find({ departure: id }).sort({ createdAt: 1 }).lean();
    const tour = await this.db.tours.findById(departure.tour).select('slug title').lean();
    for (const entry of pickFromWaitlist(queue, departure.seats - departure.taken)) {
      const { deletedCount } = await this.db.waitings.deleteOne({ _id: entry._id });
      if (deletedCount) await this.messages.tell(entry.user, `Có chỗ trống: ${tour?.title}`, `Chuyến bạn chờ vừa có ${departure.seats - departure.taken} chỗ. Ai đặt trước được trước.`, `/tour/${tour?.slug}?chuyen=${departure._id}`);
    }
  }
}
