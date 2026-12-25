import { ageOn } from './dates.js';

export const KINDS = { adult: 'Người lớn', child: 'Trẻ em', infant: 'Em bé' };
const ID_REQUIRED_FROM = 14;

/** Dưới 5 tuổi là em bé, từ 5 đến 11 là trẻ em, tính theo ngày khởi hành chứ không theo ngày đặt. */
export function kindOf(birthday, startDate) {
  const age = ageOn(birthday, startDate);
  if (age < 0) throw new RangeError('Ngày sinh ở sau ngày khởi hành');
  return age < 5 ? 'infant' : age < 12 ? 'child' : 'adult';
}

/** @returns {string[]} các lỗi của danh sách khách, rỗng nếu hợp lệ */
export function checkPassengers(passengers, party, startDate) {
  const errors = [];
  const counts = { adult: 0, child: 0, infant: 0 };
  const papers = new Set();
  passengers.forEach((person, index) => {
    const who = person.name?.trim() || `Khách ${index + 1}`;
    if (!/^\p{L}[\p{L}\s'.-]+$/u.test(person.name?.trim() ?? '')) errors.push(`${who}: họ tên không hợp lệ`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(person.birthday ?? '') || Number.isNaN(Date.parse(person.birthday))) {
      errors.push(`${who}: thiếu ngày sinh`);
      return;
    }
    if (person.birthday > startDate) {
      errors.push(`${who}: ngày sinh ở sau ngày khởi hành`);
      return;
    }
    counts[kindOf(person.birthday, startDate)] += 1;
    if (ageOn(person.birthday, startDate) >= ID_REQUIRED_FROM) {
      if (!/^\d{12}$/.test(person.idNumber ?? '')) errors.push(`${who}: số căn cước gồm 12 chữ số`);
      else if (papers.has(person.idNumber)) errors.push(`${who}: số căn cước bị trùng`);
      papers.add(person.idNumber);
    }
  });
  for (const kind of Object.keys(counts)) {
    if (counts[kind] !== (party[kind] ?? 0)) errors.push(`${KINDS[kind]}: đã đặt ${party[kind] ?? 0} chỗ nhưng danh sách có ${counts[kind]} người`);
  }
  return errors;
}

/** Em bé ngồi cùng người lớn nên không chiếm chỗ trên xe. */
export const seatsOf = (party) => (party.adult ?? 0) + (party.child ?? 0);

export function checkParty({ adult = 0, child = 0, infant = 0 }) {
  if (![adult, child, infant].every((value) => Number.isInteger(value) && value >= 0)) return 'Số khách không hợp lệ';
  if (adult < 1) return 'Đoàn cần ít nhất một người lớn';
  if (infant > adult) return 'Mỗi người lớn chỉ kèm được một em bé';
  if (adult + child > 20) return 'Đoàn trên 20 khách, vui lòng gửi yêu cầu báo giá riêng';
  return null;
}
