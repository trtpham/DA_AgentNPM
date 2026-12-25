import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { EDIT_BEFORE, POLICY, addDays, cancelBooking, checkPassengers, daysBetween, formatDay, formatVnd, kindOf, moveProblem, quote, seatsOf, settle, today } from '@didau/rules';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { Session } from '../common/auth';
import { config } from '../common/config';
import { Db } from '../db/db.module';
import type { Booking, Id, Passenger } from '../db/types';
import { Messages } from './messages';
import { Seats } from './seats';
import { ticketPdf } from './ticket';
import { Vouchers } from './vouchers';

export interface HoldInput {
  party: { adult: number; child: number; infant: number };
  singleRooms: number;
  voucher?: string;
}

type PersonInput = { name: string; birthday: string; idNumber?: string; note?: string };

@Injectable()
export class Bookings {
  private readonly logger = new Logger('Đặt chỗ');

  constructor(
    private readonly db: Db,
    private readonly seats: Seats,
    private readonly vouchers: Vouchers,
    private readonly messages: Messages,
  ) {}

  /** Bước 1: giữ chỗ trong ít phút để khách kịp điền danh sách và trả tiền. */
  async hold(me: Session, departureId: string, { party, singleRooms, voucher: code }: HoldInput) {
    const source = await this.db.departures.findById(departureId).lean();
    if (!source) throw new NotFoundException('Không tìm thấy chuyến');
    if (source.startDate <= today()) throw new ConflictException('Chuyến này đã khởi hành');
    if (await this.db.bookings.exists({ user: me.id, departure: source._id, status: 'held' })) throw new ConflictException('Bạn đang giữ chỗ ở chuyến này. Hãy hoàn tất hoặc bỏ lượt giữ đó trước');
    const [tour, voucher, user] = await Promise.all([this.db.tours.findById(source.tour).lean(), code ? this.vouchers.usable(code) : null, this.db.users.findById(me.id).lean()]);
    const count = seatsOf(party);
    const price = quote({ price: source.price, singleSupplement: tour!.singleSupplement, startDate: source.startDate, today: today(), party, singleRooms, voucher });
    const departure = await this.seats.hold(source._id, count);
    let taken: string | null = null;
    try {
      if (voucher) await this.vouchers.take(voucher.code);
      taken = voucher?.code ?? null;
      return await this.db.bookings.create({
        code: `DD${today().slice(2).replaceAll('-', '')}${randomInt(100_000, 1_000_000)}`,
        user: me.id, tour: departure.tour, departure: departure._id, startDate: departure.startDate, days: departure.days, party, seats: count, singleRooms, quote: price, voucherCode: voucher?.code ?? null,
        status: 'held', holdUntil: new Date(Date.now() + config.holdMinutes * 60_000),
        contact: { name: user!.name, phone: user!.phone, email: user!.email }, events: [{ status: 'held', at: new Date(), by: me.email }],
      });
    } catch (error) {
      // bước sau hỏng thì trả lại chỗ và lượt dùng mã
      await this.seats.release(departure._id, count, false);
      await this.vouchers.giveBack(taken);
      if ((error as { code?: number }).code === 11000) throw new ConflictException('Bạn đang giữ chỗ ở chuyến này. Hãy hoàn tất hoặc bỏ lượt giữ đó trước');
      throw error;
    }
  }

  async own(me: Session, code: string) {
    const booking = await this.db.bookings.findOne({ code, user: me.id });
    if (!booking) throw new NotFoundException('Không tìm thấy lượt đặt');
    return booking;
  }

  /** Bước 2: danh sách khách, kiểm tuổi theo ngày khởi hành. */
  async setPassengers(me: Session, code: string, input: PersonInput[], contact: Booking['contact'], note: string) {
    const booking = await this.own(me, code);
    if (!['held', 'deposited', 'paid'].includes(booking.status)) throw new ConflictException('Lượt đặt này không sửa được nữa');
    if (booking.status !== 'held' && daysBetween(today(), booking.startDate) < EDIT_BEFORE) throw new ConflictException('Danh sách đã chốt với khách sạn, vui lòng gọi 1900 0000');
    // số căn cước đã che nghĩa là khách giữ nguyên số cũ
    const people = input.map((person, index) => (person.idNumber?.includes('•') ? { ...person, idNumber: booking.passengers[index]?.idNumber ?? '' } : person));
    const [error] = checkPassengers(people, booking.party, booking.startDate);
    if (error) throw new BadRequestException(error);
    booking.set({ passengers: people.map((person) => ({ ...person, kind: kindOf(person.birthday, booking.startDate) })), contact, note });
    await booking.save();
    return booking;
  }

  private sign = (booking: { _id: Id; paid: number }, kind: string) => createHmac('sha256', config.secret).update(`${booking._id}:${booking.paid}:${kind}`).digest('hex');

  /** Các khoản có thể trả lúc này, kèm chữ ký cho cổng thanh toán mô phỏng. */
  paymentOptions(booking: Booking) {
    const option = (kind: 'deposit' | 'balance', amount: number, label: string) => ({ kind, amount, label, token: this.sign(booking, kind) });
    if (booking.status === 'held' && booking.passengers.length) {
      const all = option('balance', booking.quote.total, 'Trả đủ một lần');
      return booking.quote.payInFull ? [all] : [option('deposit', booking.quote.deposit, 'Đặt cọc 30%'), all];
    }
    return booking.status === 'deposited' ? [option('balance', booking.quote.total - booking.paid, 'Trả phần còn lại')] : [];
  }

  /** Cổng thanh toán mô phỏng gọi lại. Số tiền đã trả nằm trong chữ ký nên không thể dùng lại một lần trả. */
  async pay(code: string, kind: 'deposit' | 'balance', token: string) {
    const booking = await this.db.bookings.findOne({ code }).lean();
    if (!booking) throw new NotFoundException('Không tìm thấy lượt đặt');
    const expected = Buffer.from(this.sign(booking, kind));
    const given = Buffer.from(token);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new ForbiddenException('Chữ ký thanh toán không hợp lệ');
    const choice = this.paymentOptions(booking).find((option) => option.kind === kind);
    if (!choice) throw new ConflictException('Khoản này không cần trả nữa');
    const paid = booking.paid + choice.amount;
    const status = paid >= booking.quote.total ? 'paid' : 'deposited';
    const updated = await this.db.bookings.findOneAndUpdate(
      { _id: booking._id, paid: booking.paid, status: booking.status },
      { $set: { paid, status, holdUntil: null }, $push: { payments: { kind, amount: choice.amount, at: new Date(), ref: `GD${randomInt(1e9, 1e10)}` }, events: { status, at: new Date(), by: 'Cổng thanh toán' } } },
      { new: true },
    ).lean();
    if (!updated) throw new ConflictException('Lượt đặt vừa thay đổi, vui lòng tải lại trang');
    if (booking.status === 'held') await this.seats.markPaid(booking.departure, booking.seats);
    // tiền đã ghi nhận xong; gửi thư hỏng thì ghi lại để xử lý sau, không báo khách là trả tiền thất bại
    await this.confirmPaid(updated, choice.amount).catch((error) => this.logger.error(error, `Chưa gửi được xác nhận ${code}`));
    return updated;
  }

  private async confirmPaid(booking: Booking, amount: number) {
    const { code, paid } = booking;
    const full = booking.status === 'paid';
    await this.messages.tell(
      booking.user,
      full ? `Vé điện tử ${code}` : `Đã nhận tiền cọc ${code}`,
      full ? 'Bạn đã trả đủ. Vé có mã QR nằm trong tệp đính kèm, hướng dẫn viên sẽ quét khi điểm danh.' : `Chúng tôi đã nhận ${formatVnd(amount)}. Phần còn lại ${formatVnd(booking.quote.total - paid)} cần trả trước ngày ${formatDay(booking.quote.balanceDue!)}.`,
      `/chuyen-di/${code}`,
      full ? [{ filename: `${code}.pdf`, content: await this.ticket(booking) }] : [],
    );
  }

  /** Hủy theo bảng phí. Người trong hàng chờ được báo ngay khi chỗ trống ra. */
  async cancel(booking: Booking, by: string, reason: string, byOperator = false) {
    if (!['held', 'deposited', 'paid'].includes(booking.status)) throw new ConflictException('Lượt đặt này không hủy được nữa');
    const held = booking.status === 'held';
    const { fee, refund } = held ? { fee: 0, refund: 0 } : cancelBooking({ total: booking.quote.total, paid: booking.paid, startDate: booking.startDate, today: today(), byOperator });
    const status = held && by === 'Hệ thống' ? 'expired' : 'cancelled';
    const updated = await this.db.bookings.findOneAndUpdate(
      { _id: booking._id, status: booking.status },
      { $set: { status, holdUntil: null, cancel: { fee, refund, at: new Date(), by, reason } }, $push: { events: { status, at: new Date(), by }, ...(refund && { payments: { kind: 'refund', amount: -refund, at: new Date(), ref: `HT${randomInt(1e9, 1e10)}` } }) } },
      { new: true },
    ).lean();
    if (!updated) throw new ConflictException('Lượt đặt vừa thay đổi, vui lòng tải lại trang');
    await this.vouchers.giveBack(booking.voucherCode);
    await this.seats.release(booking.departure, booking.seats, !held);
    if (!held) await this.messages.tell(booking.user, `Đã hủy ${booking.code}`, `${reason}. Phí hủy ${formatVnd(fee)}, số tiền hoàn ${formatVnd(refund)}.`, `/chuyen-di/${booking.code}`);
    return updated;
  }

  /** Các ngày khác của cùng tour còn đủ chỗ để chuyển sang. */
  async movesFor(booking: Booking) {
    if (moveProblem({ ...booking, today: today() })) return [];
    const rows = await this.db.departures.find({ tour: booking.tour, _id: { $ne: booking.departure }, status: { $in: ['open', 'confirmed'] }, startDate: { $gt: addDays(today(), POLICY.BALANCE_BEFORE) } }).sort({ startDate: 1 }).limit(12).lean();
    return rows.filter((row) => row.seats - row.taken >= booking.seats).map((row) => ({ id: String(row._id), startDate: row.startDate, price: row.price, left: row.seats - row.taken, status: row.status }));
  }

  /** Đổi ngày đi: giữ chỗ ở chuyến mới trước, chuyển lượt đặt, rồi mới trả chỗ cũ. */
  async move(me: Session, code: string, departureId: string) {
    const booking = (await this.own(me, code)).toObject();
    const problem = moveProblem({ ...booking, today: today() });
    if (problem) throw new ConflictException(problem);
    if (!(await this.movesFor(booking)).some((row) => row.id === departureId)) throw new ConflictException('Ngày này không còn đủ chỗ');
    const [target, tour] = await Promise.all([this.db.departures.findById(departureId).lean(), this.db.tours.findById(booking.tour).lean()]);
    if (checkPassengers(booking.passengers, booking.party, target!.startDate).length) throw new ConflictException('Đến ngày mới có khách đổi nhóm tuổi, vui lòng gọi 1900 0000');
    const price = quote({ price: target!.price, singleSupplement: tour!.singleSupplement, startDate: target!.startDate, today: today(), party: booking.party, singleRooms: booking.singleRooms, voucher: booking.quote.voucher ? { type: 'fixed', value: booking.quote.voucher } : null });
    const { status, paid, refund } = settle({ total: price.total, paid: booking.paid });
    await this.seats.hold(target!._id, booking.seats);
    const updated = await this.db.bookings.findOneAndUpdate(
      { _id: booking._id, status: booking.status, paid: booking.paid, departure: booking.departure },
      { $set: { departure: target!._id, startDate: target!.startDate, quote: price, status, paid, moved: true }, $push: { events: { status: 'moved', at: new Date(), by: me.email }, ...(refund && { payments: { kind: 'refund', amount: -refund, at: new Date(), ref: `HT${randomInt(1e9, 1e10)}` } }) } },
      { new: true },
    ).lean();
    if (!updated) {
      await this.seats.release(target!._id, booking.seats, false);
      throw new ConflictException('Lượt đặt vừa thay đổi, vui lòng tải lại trang');
    }
    await this.seats.markPaid(target!._id, booking.seats);
    await this.seats.release(booking.departure, booking.seats, true);
    await this.messages.tell(booking.user, `Đã đổi ngày ${code}`, `Ngày đi mới: ${formatDay(target!.startDate)}. ${status === 'paid' ? (refund ? `Hoàn lại ${formatVnd(refund)}.` : 'Không phát sinh thêm tiền.') : `Còn phải trả ${formatVnd(price.total - paid)} trước ngày ${formatDay(price.balanceDue!)}.`}`, `/chuyen-di/${code}`);
    return updated;
  }

  async ticket(booking: Booking) {
    const [tour, departure] = await Promise.all([this.db.tours.findById(booking.tour).lean(), this.db.departures.findById(booking.departure).populate<{ guide: { name: string; phone: string } | null }>('guide', 'name phone').lean()]);
    return ticketPdf(booking, tour!, departure!);
  }

  /** Số căn cước chỉ hiện bốn số cuối ở phía khách. */
  view(booking: Booking) {
    const { _id, user: _user, departure, tour, ...rest } = booking;
    return { ...rest, id: String(_id), departure, tour, passengers: booking.passengers.map((person: Passenger) => ({ ...person, _id: String(person._id), idNumber: person.idNumber ? `••••••••${person.idNumber.slice(-4)}` : '' })), options: this.paymentOptions(booking) };
  }
}
