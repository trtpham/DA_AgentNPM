import type { Ride } from '@didau/rules';

/** Hình phương tiện của từng chặng. Khung 24 x 24, vẽ bằng nét. */
export const RIDE_SIGNS: Record<Ride, string> = {
  bay: 'M3 13l7-1.500L15 3l2 .5-2 8 5 .5a1.500 1.500 0 0 1 0 3H9L5 18l-1.500-.5L4.500 15z',
  'tau-hoa': 'M6 3h12a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM4 11h16M8 21l2-3M16 21l-2-3M8 14.500h.01M16 14.500h.01',
  'xe-khach': 'M4 5h14a2 2 0 0 1 2 2v9H3V6a1 1 0 0 1 1-1zM3 11h17M10 5v6M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  xe: 'M3 16V7.500a1 1 0 0 1 1-1h10.500l4 5 2.500.8V16zM3 11.500h15.500M10.500 6.500v5M7.500 18.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.500 18.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  jeep: 'M3 15.500v-4.500h5.500l1-5M3 11V8M8.500 11H21v4.500zM7 19a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM17 19a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  tau: 'M2 13.500h20L18.500 18.500h-13zM6 13.500L8 9h7l3 4.500M11 9V5l3.500 1.200L11 7.500M2 21.500q2.500-1.500 5 0t5 0 5 0 5 0',
  thuyen: 'M2 12.500c5 3 15 3 20 0-1.500 4-4 6-10 6s-8.500-2-10-6zM8.500 9.500L12 6l3.500 3.500zM12 9.500v4M18.500 5l-3 13',
  'cap-treo': 'M2 5l20-2M12 4v4M6.500 8h11A1.500 1.500 0 0 1 19 9.500V17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9.500A1.500 1.500 0 0 1 6.500 8zM5 14h14M12 8v6',
  'di-bo': 'M12.500 5.500a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400zM12 8l-2 6 3.500 2.500 1 5M10 14l-2.500 7.500M12 8L8.500 10l-1 3M12 8l2.500 3.500 3 .8M18.500 9v12.500',
};

/** Hình nét nhỏ đi kèm từng mốc giờ, chọn theo việc ghi trong câu. Khung 24 x 24, vẽ bằng nét. */
const SIGNS: [RegExp, string][] = [
  [/lên tàu ở ga|tới ga|lên tàu về|khoang/i, 'M6 3h12a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM4 11h16M8 21l2-3M16 21l-2-3M8 14.500h.01M16 14.500h.01'],
  [/sân bay|(^| )bay |phú bài|cỏ ống/i, 'M3 13l7-1.500L15 3l2 .5-2 8 5 .5a1.500 1.500 0 0 1 0 3H9L5 18l-1.500-.5L4.500 15z'],
  [/thuyền|kayak|ca nô|(^| )(đò|ghe|bè) |xuồng|tắc ráng|vỏ lãi|tàu/i, 'M3 14h18l-2.500 5h-13zM11 14V4l7 8M9 14V7l-4 5M2 21.500q2.500-1.500 5 0t5 0 5 0 5 0'],
  [/^(nghỉ rồi )?ăn|ăn (sáng|trưa|tối|bún|phở|bánh|cháo|hủ|lẩu|mì)| uống|cà phê|pha trà/i, 'M3 11h18a9 9 0 0 1-6 8v1H9v-1a9 9 0 0 1-6-8zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4'],
  [/mặt trời|hoàng hôn|bình minh|đón nắng|xem sao/i, 'M3 18h18M7 18a5 5 0 0 1 10 0M12 4v4M4.500 9.500l2 2M19.500 9.500l-2 2M6 21.500h12'],
  [/tắm|lặn|bơi|biển|thác/i, 'M2 9q2.500-2.500 5 0t5 0 5 0 5 0M2 14q2.500-2.500 5 0t5 0 5 0 5 0M2 19q2.500-2.500 5 0t5 0 5 0 5 0'],
  [/đi bộ|leo|dạo|bậc|đu dây|trượt cát|đạp xe/i, 'M8 3v9l-4 1.500V18h16v-2.500c0-2-2-2.500-4-3L13 9V3zM4 18v2.500h16V18M13 6h-2M13.500 9.500l-2.500.5'],
  [/chợ|mua/i, 'M3 9h18l-2 11H5zM8 9l3-6M16 9l-3-6M9 13v4M12 13v4M15 13v4'],
  [/phòng|nghỉ|ngủ/i, 'M3 19V6M3 15h18v4M3 11h8a4 4 0 0 1 4 4M18 11a4 4 0 0 1 3 4'],
  [/lên xe|xe |đón ở|đèo|chạy|về tới|tới (hà nội|tp\.|đà nẵng)|rời/i, 'M4 5h14a2 2 0 0 1 2 2v9H3V6a1 1 0 0 1 1-1zM3 11h17M10 5v6M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  [/thăm|bảo tàng|lăng|tháp|nhà|chùa|động|đại nội|cố đô|miếu|tượng/i, 'M3 9q5-1 9-6 4 5 9 6M5 9v11M19 9v11M3 20h18M9.500 20v-6h5v6M8 9h8'],
];
const PIN = 'M12 21s-6.500-6.500-6.500-11.500a6.500 6.500 0 0 1 13 0C18.500 14.500 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z';
export const signOf = (text: string): string => SIGNS.find(([pattern]) => pattern.test(`${text} `))?.[1] ?? PIN;

/** Hình món ăn: tô, đĩa nướng, hải sản, ly, đĩa cuốn. */
export function dishOf(name: string): 'bowl' | 'grill' | 'sea' | 'cup' | 'plate' {
  if (/cà phê|chè shan|rượu/i.test(name)) return 'cup';
  if (/bún|phở|mì quảng|hủ tiếu|cháo|bánh canh|lẩu|cao lầu|thắng|tiềm/i.test(name)) return 'bowl';
  if (/nướng|quay|gác bếp|trui|bê chao/i.test(name)) return 'grill';
  if (/cá|ốc|ghẹ|cua|vọp|ngán|mực|sứa/i.test(name)) return 'sea';
  return 'plate';
}

/** Kiểu chỗ ngủ, để vẽ đúng ngôi nhà. */
export function roofOf(name: string): 'train' | 'boat' | 'stilt' | 'house' | 'hotel' {
  if (/^trên tàu/i.test(name)) return 'train';
  if (/tàu/i.test(name)) return 'boat';
  if (/nhà sàn|nhà dân (tà xùa|trong)/i.test(name)) return 'stilt';
  if (/^nhà (dân|gỗ|trình|đá|vườn)/i.test(name)) return 'house';
  return 'hotel';
}
