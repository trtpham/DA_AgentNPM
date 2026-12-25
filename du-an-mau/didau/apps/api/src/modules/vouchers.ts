import { today } from '@didau/rules';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Db } from '../db/db.module';

@Injectable()
export class Vouchers {
  constructor(private readonly db: Db) {}

  async usable(raw: string) {
    const voucher = await this.db.vouchers.findOne({ code: raw.trim().toUpperCase(), active: true }).lean();
    if (!voucher) throw new BadRequestException('Mã ưu đãi không tồn tại');
    if (voucher.expiresOn && voucher.expiresOn < today()) throw new BadRequestException('Mã ưu đãi đã hết hạn');
    if (voucher.limit !== null && voucher.used >= voucher.limit) throw new BadRequestException('Mã ưu đãi đã hết lượt dùng');
    return voucher;
  }

  /** Điều kiện nằm trong câu cập nhật nên hai người không thể cùng lấy lượt cuối. */
  async take(code: string) {
    const { modifiedCount } = await this.db.vouchers.updateOne({ code, active: true, $or: [{ limit: null }, { $expr: { $lt: ['$used', '$limit'] } }] }, { $inc: { used: 1 } });
    if (!modifiedCount) throw new ConflictException('Mã ưu đãi vừa hết lượt dùng');
  }

  giveBack = (code: string | null) => (code ? this.db.vouchers.updateOne({ code, used: { $gt: 0 } }, { $inc: { used: -1 } }) : undefined);
}
