/** 34 tỉnh, thành sau ngày 01/07/2025, kèm vùng dùng để tính phí giao. */
export const PROVINCES = [
  { code: 'HN', name: 'Hà Nội', region: 'north' },
  { code: 'HP', name: 'Hải Phòng', region: 'north' },
  { code: 'QNI', name: 'Quảng Ninh', region: 'north' },
  { code: 'LCH', name: 'Lai Châu', region: 'north' },
  { code: 'DB', name: 'Điện Biên', region: 'north' },
  { code: 'SL', name: 'Sơn La', region: 'north' },
  { code: 'LS', name: 'Lạng Sơn', region: 'north' },
  { code: 'CB', name: 'Cao Bằng', region: 'north' },
  { code: 'TQ', name: 'Tuyên Quang', region: 'north' },
  { code: 'LC', name: 'Lào Cai', region: 'north' },
  { code: 'TN', name: 'Thái Nguyên', region: 'north' },
  { code: 'PT', name: 'Phú Thọ', region: 'north' },
  { code: 'BN', name: 'Bắc Ninh', region: 'north' },
  { code: 'HY', name: 'Hưng Yên', region: 'north' },
  { code: 'NB', name: 'Ninh Bình', region: 'north' },
  { code: 'TH', name: 'Thanh Hóa', region: 'central' },
  { code: 'NA', name: 'Nghệ An', region: 'central' },
  { code: 'HT', name: 'Hà Tĩnh', region: 'central' },
  { code: 'QT', name: 'Quảng Trị', region: 'central' },
  { code: 'HUE', name: 'Huế', region: 'central' },
  { code: 'DN', name: 'Đà Nẵng', region: 'central' },
  { code: 'QNG', name: 'Quảng Ngãi', region: 'central' },
  { code: 'GL', name: 'Gia Lai', region: 'central' },
  { code: 'DL', name: 'Đắk Lắk', region: 'central' },
  { code: 'KH', name: 'Khánh Hòa', region: 'central' },
  { code: 'LD', name: 'Lâm Đồng', region: 'central' },
  { code: 'HCM', name: 'TP. Hồ Chí Minh', region: 'south' },
  { code: 'DNA', name: 'Đồng Nai', region: 'south' },
  { code: 'TNI', name: 'Tây Ninh', region: 'south' },
  { code: 'CT', name: 'Cần Thơ', region: 'south' },
  { code: 'VL', name: 'Vĩnh Long', region: 'south' },
  { code: 'DT', name: 'Đồng Tháp', region: 'south' },
  { code: 'CM', name: 'Cà Mau', region: 'south' },
  { code: 'AG', name: 'An Giang', region: 'south' },
];

const BY_CODE = new Map(PROVINCES.map((province) => [province.code, province]));

export const findProvince = (code) => BY_CODE.get(code) ?? null;

/** Số di động Việt Nam, trả về dạng 0xxxxxxxxx hoặc null. */
export function normalizePhone(raw) {
  const digits = String(raw).replace(/[\s.()-]/g, '').replace(/^\+84/, '0');
  return /^0[35789]\d{8}$/.test(digits) ? digits : null;
}

/** @returns {string[]} danh sách lỗi, rỗng nếu địa chỉ hợp lệ */
export function validateAddress(address) {
  const errors = [];
  if (!address.recipient?.trim()) errors.push('Thiếu tên người nhận');
  if (!normalizePhone(address.phone ?? '')) errors.push('Số điện thoại không hợp lệ');
  if (!findProvince(address.province)) errors.push('Chưa chọn tỉnh, thành');
  if (!address.ward?.trim()) errors.push('Thiếu phường, xã');
  if (!address.street?.trim()) errors.push('Thiếu số nhà, tên đường');
  return errors;
}

export function formatAddress(address) {
  return [address.street, address.ward, findProvince(address.province)?.name].filter(Boolean).join(', ');
}
