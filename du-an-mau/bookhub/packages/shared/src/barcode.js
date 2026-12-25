const LEFT_ODD = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const flip = (bits) => [...bits].map((bit) => (bit === '1' ? '0' : '1')).join('');
const mirror = (bits) => [...bits].reverse().join('');

/** Mã vạch EAN-13 của ISBN: 95 vạch, 1 là vạch đen. Máy quét đọc được. */
export function barcode13(isbn) {
  const digits = [...isbn].map(Number);
  if (digits.length !== 13 || digits.some(Number.isNaN)) throw new RangeError('Mã vạch cần đúng 13 chữ số');
  const left = digits.slice(1, 7).map((digit, index) => (PARITY[digits[0]][index] === 'L' ? LEFT_ODD[digit] : mirror(flip(LEFT_ODD[digit]))));
  const right = digits.slice(7).map((digit) => flip(LEFT_ODD[digit]));
  return `101${left.join('')}01010${right.join('')}101`;
}
