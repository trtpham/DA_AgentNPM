import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { addDays, ageOn, can, canMove, cancelBooking, checkParty, checkPassengers, daysBetween, inTheme, insideLand, journeyOf, kindOf, pickFromWaitlist, quote, reachesMinimum, seatsOf, today, tripsClash, voucherAmount } from './index.js';

const trip = { price: 4_000_000, singleSupplement: 900_000, today: '2026-12-25' };

describe('ngày tháng', () => {
  test('lấy ngày theo giờ Việt Nam', () => assert.equal(today(new Date('2026-12-24T17:30:00Z')), '2026-12-25'));
  test('qua năm nhuận', () => {
    assert.equal(addDays('2028-02-28', 1), '2028-02-29');
    assert.equal(daysBetween('2026-12-25', '2027-01-04'), 10);
  });
  test('tuổi tính tới ngày đi', () => {
    assert.equal(ageOn('2015-01-10', '2027-01-09'), 11);
    assert.equal(ageOn('2015-01-10', '2027-01-10'), 12);
  });
});

describe('khách trong đoàn', () => {
  test('xếp loại theo ngày khởi hành', () => {
    assert.equal(kindOf('2022-01-02', '2027-01-01'), 'infant');
    assert.equal(kindOf('2022-01-02', '2027-01-02'), 'child');
    assert.equal(kindOf('2015-01-01', '2027-01-01'), 'adult');
  });
  test('em bé không chiếm chỗ', () => assert.equal(seatsOf({ adult: 2, child: 1, infant: 2 }), 3));
  test('giới hạn đoàn', () => {
    assert.match(checkParty({ adult: 0, child: 2 }), /người lớn/);
    assert.match(checkParty({ adult: 1, infant: 2 }), /một em bé/);
    assert.match(checkParty({ adult: 21 }), /báo giá/);
    assert.equal(checkParty({ adult: 2, child: 1 }), null);
  });
  test('kiểm danh sách khách', () => {
    const ok = [{ name: 'Trần Thu Hà', birthday: '1990-05-01', idNumber: '079190000001' }, { name: 'Trần Bảo An', birthday: '2018-03-02' }];
    assert.deepEqual(checkPassengers(ok, { adult: 1, child: 1 }, '2027-02-01'), []);
    assert.match(checkPassengers(ok, { adult: 2 }, '2027-02-01').join(), /danh sách có 1 người/);
    assert.match(checkPassengers([ok[0], { ...ok[0], name: 'Lê Văn B' }], { adult: 2 }, '2027-02-01').join(), /bị trùng/);
    assert.match(checkPassengers([{ ...ok[0], idNumber: '123' }], { adult: 1 }, '2027-02-01').join(), /12 chữ số/);
  });
});

describe('giá tour', () => {
  test('người lớn, trẻ em, phòng đơn', () => {
    const result = quote({ ...trip, startDate: '2027-01-15', party: { adult: 2, child: 1, infant: 1 }, singleRooms: 1 });
    assert.equal(result.total, 8_000_000 + 3_000_000 + 900_000);
    assert.equal(result.deposit, 3_570_000);
    assert.equal(result.balanceDue, '2027-01-08');
  });
  test('đặt sớm và đi đông không cộng dồn, không giảm phụ thu', () => {
    const result = quote({ ...trip, startDate: '2027-03-01', party: { adult: 6 }, singleRooms: 1 });
    assert.equal(result.discount.amount, 1_680_000);
    assert.equal(result.total, 24_000_000 - 1_680_000 + 900_000);
  });
  test('còn 7 ngày thì trả đủ ngay', () => {
    const result = quote({ ...trip, startDate: '2027-01-01', party: { adult: 1 } });
    assert.equal(result.payInFull, true);
    assert.equal(result.deposit, 4_000_000);
  });
  test('mã ưu đãi có trần và mức tối thiểu', () => {
    assert.equal(voucherAmount({ type: 'percent', value: 10, cap: 300_000 }, 8_000_000), 300_000);
    assert.equal(voucherAmount({ type: 'fixed', value: 200_000, minimum: 5_000_000 }, 4_000_000), 0);
    assert.equal(quote({ ...trip, startDate: '2027-01-15', party: { adult: 1 }, voucher: { type: 'fixed', value: 9_000_000 } }).total, 0);
  });
});

describe('hủy chuyến', () => {
  const booking = { total: 10_000_000, startDate: '2027-01-15' };
  test('phí tăng dần khi gần ngày đi', () => {
    assert.equal(cancelBooking({ ...booking, paid: 10_000_000, today: '2026-12-20' }).refund, 9_000_000);
    assert.equal(cancelBooking({ ...booking, paid: 10_000_000, today: '2027-01-05' }).refund, 7_000_000);
    assert.equal(cancelBooking({ ...booking, paid: 10_000_000, today: '2027-01-14' }).refund, 0);
  });
  test('mới cọc thì không phải nộp thêm', () => assert.deepEqual(cancelBooking({ ...booking, paid: 3_000_000, today: '2027-01-09' }), { fee: 3_000_000, refund: 0, rate: 0.5 }));
  test('đơn vị tổ chức hủy thì hoàn đủ', () => assert.equal(cancelBooking({ ...booking, paid: 3_000_000, today: '2027-01-14', byOperator: true }).refund, 3_000_000));
});

describe('điều hành', () => {
  test('hướng dẫn viên cần một ngày nghỉ giữa hai chuyến', () => {
    const first = { startDate: '2027-01-10', days: 3 };
    assert.equal(tripsClash(first, { startDate: '2027-01-13', days: 2 }), true);
    assert.equal(tripsClash(first, { startDate: '2027-01-14', days: 2 }), false);
  });
  test('đủ khách thì chắc chắn đi', () => {
    assert.equal(reachesMinimum({ status: 'open', minGuests: 8 }, 8), true);
    assert.equal(reachesMinimum({ status: 'confirmed', minGuests: 8 }, 12), false);
  });
  test('hàng chờ bỏ qua đoàn quá đông', () => assert.deepEqual(pickFromWaitlist([{ id: 1, seats: 4 }, { id: 2, seats: 2 }, { id: 3, seats: 1 }], 3).map((entry) => entry.id), [2, 3]));
  test('trạng thái và quyền', () => {
    assert.equal(canMove('open', 'departed'), false);
    assert.equal(canMove('confirmed', 'departed'), true);
    assert.equal(can('guide', 'tour:write'), false);
    assert.equal(can('admin', 'tour:write'), true);
  });
});

describe('đường đi của chuyến', () => {
  const modes = (legs) => legs.map((leg) => `${leg.mode}:${leg.to.name}`);
  test('bay tới Pleiku rồi đi xe qua từng điểm', () => {
    const legs = journeyOf({ from: 'TP. Hồ Chí Minh', transport: 'Máy bay, xe 16 chỗ', stops: [{ place: 'Biển Hồ', at: [108, 14.05] }, { place: 'Thác Phú Cường', at: [108.13, 13.72] }] });
    assert.deepEqual(modes(legs), ['bay:Pleiku', 'xe:Biển Hồ', 'xe:Thác Phú Cường']);
    assert.deepEqual(legs.map((leg) => leg.main), [true, false, false]);
  });
  test('tàu hỏa chạy theo đường sắt, xuống ga rồi mới lên xe', () => {
    const legs = journeyOf({ from: 'TP. Hồ Chí Minh', transport: 'Tàu hỏa, xe 16 chỗ', stops: [{ place: 'Quy Nhơn', at: [109.22, 13.77] }] });
    assert.deepEqual(modes(legs), ['tau-hoa:Ga Diêu Trì', 'xe:Quy Nhơn']);
    assert.ok(legs[0].path.length > 6);
  });
  test('ra đảo thì qua bến cảng, về cũng vậy', () => {
    const legs = journeyOf({ from: 'Đà Nẵng', transport: 'Xe 16 chỗ, tàu cao tốc', stops: [{ place: 'Lý Sơn', at: [109.12, 15.38] }, { place: 'Quảng Ngãi', at: [108.8, 15.12] }] });
    assert.deepEqual(modes(legs), ['xe:Cảng Sa Kỳ', 'tau:Lý Sơn', 'tau:Cảng Sa Kỳ', 'xe:Quảng Ngãi']);
  });
  test('đi xe, về máy bay', () => {
    const legs = journeyOf({ from: 'Hà Nội', transport: 'Xe 16 chỗ, máy bay', stops: [{ place: 'Điện Biên Phủ', at: [103.02, 21.39] }] });
    assert.deepEqual([legs.at(-1).mode, legs.at(-1).to.name, legs.at(-1).stop], ['bay', 'Hà Nội', 1]);
  });
  test('đường bộ không cắt ngang biển', () => {
    for (const [from, at] of [['Hà Nội', [108.3, 10.94]], ['Hà Nội', [108.13, 15.76]], ['TP. Hồ Chí Minh', [109.2, 11.72]], ['TP. Hồ Chí Minh', [104.98, 8.76]]]) {
      const [leg] = journeyOf({ from, transport: 'Xe du lịch', stops: [{ place: 'Nơi đến', at }] });
      for (let i = 1; i < leg.path.length; i += 1) for (let part = 0; part <= 6; part += 1) {
        const point = [0, 1].map((axis) => leg.path[i - 1][axis] + ((leg.path[i][axis] - leg.path[i - 1][axis]) * part) / 6);
        assert.ok(insideLand(point, 0.08), `${from}: ${point}`);
      }
    }
  });
  test('tour thiếu dữ liệu vẫn không vỡ', () => {
    assert.deepEqual(journeyOf({ from: 'Hà Nội', transport: '', stops: [] }), []);
    assert.equal(journeyOf({ from: 'Nơi lạ', transport: '', stops: [{ place: 'Huế', at: [107.59, 16.46] }] }).length, 0);
  });
});

test('đi theo sở thích: xếp tour vào đúng kiểu', () => {
  assert.ok(inTheme('bien', { title: 'Đảo Cô Tô, ba ngày không vội', place: 'Quảng Ninh' }));
  assert.ok(!inTheme('bien', { title: 'Mù Cang Chải mùa lúa chín', place: 'Lào Cai' }));
  for (const title of ['Điện Biên và đèo Pha Đin', 'Pleiku, Biển Hồ và núi lửa Chư Đăng Ya', 'Tà Đùng, vịnh trên núi']) assert.ok(!inTheme('bien', { title }), title);
  assert.ok(!inTheme('bien', { title: 'Bến Tre, xứ dừa trong ngày', place: 'Vĩnh Long' }));
  assert.ok(inTheme('nhe', { title: 'Bến Tre', level: 1 }) && !inTheme('nhe', { title: 'Yên Tử', level: 3 }));
  assert.ok(inTheme('cuoi-tuan', { title: 'Mũi Né', days: 2 }) && !inTheme('cuoi-tuan', { title: 'Huế', days: 3 }));
  assert.equal(inTheme('khong-co', { title: 'Huế' }), false);
});
