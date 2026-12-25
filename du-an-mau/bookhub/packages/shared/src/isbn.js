/** Kiểm chữ số cuối của ISBN-13: tổng có trọng số 1, 3 chia hết cho 10. */
export function isValidIsbn13(raw) {
  const digits = String(raw).replace(/[-\s]/g, '');
  if (!/^97[89]\d{10}$/.test(digits)) return false;
  const sum = [...digits].reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return sum % 10 === 0;
}
