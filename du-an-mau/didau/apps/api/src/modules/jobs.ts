import { addDays, today } from '@didau/rules';
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { Db } from '../db/db.module';
import { Bookings } from './bookings.service';

const DECIDE_BEFORE = 3;

/** Các việc theo thời gian: hết hạn giữ chỗ, quá hạn trả nốt, chuyến không đủ khách, chuyến đi và về. */
@Injectable()
export class Jobs {
  private readonly logger = new Logger('Định kỳ');
  private busy = false;

  constructor(
    private readonly db: Db,
    private readonly bookings: Bookings,
  ) {}

  @Interval(15_000)
  async run() {
    if (this.busy) return;
    this.busy = true;
    try {
      await this.expireHolds();
      await this.cancelOverdue();
      await this.cancelSmallGroups();
      await this.followCalendar();
    } catch (error) {
      this.logger.error(error);
    } finally {
      this.busy = false;
    }
  }

  private async expireHolds() {
    for (const booking of await this.db.bookings.find({ status: 'held', holdUntil: { $lt: new Date() } }).lean()) {
      await this.bookings.cancel(booking, 'Hệ thống', 'Hết thời gian giữ chỗ').catch(() => undefined); // khách vừa trả tiền kịp thì thôi
    }
  }

  private async cancelOverdue() {
    for (const booking of await this.db.bookings.find({ status: 'deposited', 'quote.balanceDue': { $lt: today() } }).lean()) await this.bookings.cancel(booking, 'Hệ thống', 'Quá hạn trả phần còn lại');
  }

  private async cancelSmallGroups() {
    const deadline = addDays(today(), DECIDE_BEFORE);
    for (const departure of await this.db.departures.find({ status: 'open', startDate: { $lte: deadline } }).lean()) {
      const { modifiedCount } = await this.db.departures.updateOne({ _id: departure._id, status: 'open' }, { status: 'cancelled' });
      if (!modifiedCount) continue;
      for (const booking of await this.db.bookings.find({ departure: departure._id, status: { $in: ['held', 'deposited', 'paid'] } }).lean()) await this.bookings.cancel(booking, 'Hệ thống', 'Chuyến không đủ khách tối thiểu', true);
      this.logger.log(`Hủy chuyến ${departure.startDate} vì không đủ khách`);
    }
  }

  private async followCalendar() {
    const now = today();
    await this.db.departures.updateMany({ status: 'confirmed', startDate: { $lte: now } }, { status: 'departed' });
    for (const departure of await this.db.departures.find({ status: 'departed' }).lean()) {
      if (addDays(departure.startDate, departure.days) > now) continue;
      await this.db.departures.updateOne({ _id: departure._id }, { status: 'finished' });
      await this.db.bookings.updateMany({ departure: departure._id, status: 'paid' }, { $set: { status: 'completed' }, $push: { events: { status: 'completed', at: new Date(), by: 'Hệ thống' } } });
    }
  }
}
