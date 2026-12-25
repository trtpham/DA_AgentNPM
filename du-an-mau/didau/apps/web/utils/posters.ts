import { plain, sceneFor } from '@didau/rules';

interface Place {
  name: string;
  line: string;
  /** Mùa đẹp: [các tháng, vì sao nên đi lúc đó] */
  seasons: [number[], string][];
}

const PLACES: Record<string, Place> = {
  hagiang: { name: 'Hà Giang', line: 'Con đường lên trời', seasons: [[[10, 11], 'Hoa tam giác mạch nở kín triền đá'], [[5, 6], 'Mùa nước đổ, ruộng loang loáng như gương']] },
  sapa: { name: 'Sa Pa', line: 'Ruộng vàng, đỉnh mây', seasons: [[[9], 'Lúa chín vàng khắp thung lũng'], [[3, 4, 5], 'Trời mát, hoa đỗ quyên trên Fansipan'], [[12, 1], 'Rét đậm, có khi gặp băng trên đỉnh']] },
  halong: { name: 'Hạ Long', line: 'Ngủ một đêm giữa vịnh', seasons: [[[3, 4, 5, 9, 10, 11], 'Nắng nhẹ, biển lặng, ít khi hoãn tàu']] },
  ninhbinh: { name: 'Ninh Bình', line: 'Đò chèo tay qua chín hang', seasons: [[[5, 6], 'Lúa Tam Cốc chín hai bên sông'], [[1, 2, 3], 'Tiết xuân, mùa lễ hội']] },
  taxua: { name: 'Tà Xùa', line: 'Đứng trên biển mây', seasons: [[[12, 1, 2, 3], 'Mùa săn mây, hoa mận trắng đồi Mộc Châu'], [[11], 'Trời khô, bắt đầu có mây sớm']] },
  bangioc: { name: 'Bản Giốc', line: 'Thác nước nơi biên cương', seasons: [[[8, 9, 10], 'Thác đầy nước nhất năm']] },
  hoian: { name: 'Hội An', line: 'Phố đèn lồng bên sông', seasons: [[[2, 3, 4, 5, 6, 7, 8], 'Ít mưa, tắm biển được cả ngày']] },
  phongnha: { name: 'Phong Nha', line: 'Dòng sông trong lòng núi', seasons: [[[3, 4, 5, 6, 7, 8], 'Mùa khô, thuyền vào hang được']] },
  lyson: { name: 'Lý Sơn', line: 'Đảo tỏi trên miệng núi lửa', seasons: [[[4, 5, 6, 7, 8], 'Biển êm, nước trong để lặn']] },
  gandadia: { name: 'Gành Đá Đĩa', line: 'Sóng vỗ vào đá lục lăng', seasons: [[[3, 4, 5, 6, 7, 8], 'Nắng đều, biển xanh nhất năm']] },
  phanrang: { name: 'Phan Rang', line: 'Nắng, cát và tháp Chăm', seasons: [[[1, 2, 3, 4, 5, 6, 7, 8], 'Gần như không mưa']] },
  dalat: { name: 'Đà Lạt', line: 'Tàu cũ qua rừng thông', seasons: [[[11], 'Dã quỳ vàng dọc đường'], [[12, 1, 2, 3], 'Khô ráo, se lạnh, mai anh đào nở']] },
  yokdon: { name: 'Yok Đôn', line: 'Đi bộ cùng đàn voi', seasons: [[[12, 1, 2, 4], 'Mùa khô, dễ gặp voi gần bìa rừng'], [[3], 'Hoa cà phê nở trắng cao nguyên']] },
  mangden: { name: 'Măng Đen', line: 'Đêm lửa dưới mái nhà rông', seasons: [[[11, 12, 1, 2, 3], 'Trời khô, đêm lạnh và nhiều sao']] },
  cairang: { name: 'Cái Răng', line: 'Chợ họp trên sông', seasons: [[[9, 10, 11], 'Mùa nước nổi, bông điên điển'], [[1, 2], 'Làng hoa Sa Đéc vào vụ Tết']] },
  datmui: { name: 'Đất Mũi', line: 'Cột mốc cuối đường', seasons: [[[12, 1, 2, 3, 4], 'Mùa khô, đường ra mũi dễ đi']] },
  phuquoc: { name: 'Phú Quốc', line: 'Biển lặng cả mùa đông', seasons: [[[11, 12, 1, 2, 3, 4], 'Biển lặng, nước trong']] },
  condao: { name: 'Côn Đảo', line: 'Đêm rùa về bãi', seasons: [[[4, 5, 6, 7, 8, 9], 'Biển lặng và đúng mùa rùa lên bãi']] },
  hanoi: { name: 'Hà Nội', line: 'Mỗi con phố một nghề', seasons: [[[9, 10, 11], 'Thu Hà Nội, trời khô và mát'], [[2, 3], 'Mưa bụi, hoa sưa trắng phố']] },
  hue: { name: 'Huế', line: 'Kinh thành bên dòng Hương', seasons: [[[2, 3, 4], 'Trời mát, ít mưa, lăng tẩm vắng khách'], [[5, 6, 7], 'Sen nở quanh Đại Nội']] },
  myson: { name: 'Mỹ Sơn', line: 'Tháp gạch trong thung lũng', seasons: [[[2, 3, 4, 5], 'Cỏ xanh, chưa nắng gắt']] },
  tramchim: { name: 'Tràm Chim', line: 'Chiều chim về kín trời', seasons: [[[8, 9, 10, 11], 'Mùa nước nổi, bông súng và cá linh'], [[12, 1, 2, 3, 4], 'Nước rút, chim về nhiều nhất']] },
  puluong: { name: 'Pù Luông', line: 'Guồng nước quay cả ngày', seasons: [[[5, 6], 'Lúa vụ xuân chín vàng'], [[9, 10], 'Lúa vụ mùa chín, suối đầy nước']] },
  cattien: { name: 'Cát Tiên', line: 'Đêm trong rừng già', seasons: [[[12, 1, 2, 3, 4], 'Mùa khô, đường rừng dễ đi, thú ra bãi cỏ'], [[5, 6], 'Mùa bướm bay kín đường mòn']] },
  tadung: { name: 'Tà Đùng', line: 'Vịnh ở độ cao 600 mét', seasons: [[[9, 10, 11, 12, 1], 'Hồ đầy nước, sáng sớm có mây']] },
  yentu: { name: 'Yên Tử', line: 'Đường trúc lên chùa Đồng', seasons: [[[1, 2, 3], 'Mùa lễ hội, hoa mai vàng nở'], [[10, 11, 12], 'Trời quang, vắng khách']] },
  muine: { name: 'Mũi Né', line: 'Bình minh trên đồi cát', seasons: [[[11, 12, 1, 2, 3, 4], 'Khô ráo, gió đều']] },
  baden: { name: 'Bà Đen', line: 'Nóc nhà Nam Bộ', seasons: [[[12, 1, 2, 3, 4], 'Trời quang, nhìn được rất xa']] },
};

/** Nơi dùng chung cảnh vẽ với nơi khác nhưng có tên và mùa riêng. */
const NEARBY: [RegExp, Place][] = [
  [/mu cang chai/, { name: 'Mù Cang Chải', line: 'Đồi Mâm Xôi lúc sáu giờ sáng', seasons: [[[9, 10], 'Lúa chín vàng cả sườn núi'], [[5, 6], 'Mùa nước đổ']] }],
  [/cat ba/, { name: 'Cát Bà', line: 'Nửa rừng, nửa biển', seasons: [[[4, 5, 6, 7, 8, 9], 'Biển ấm, chèo kayak được cả ngày']] }],
  [/co to/, { name: 'Cô Tô', line: 'Biển vắng, hải đăng trắng', seasons: [[[4, 5, 6], 'Nước trong nhất năm']] }],
  [/hoang su phi/, { name: 'Hoàng Su Phì', line: 'Trên mây hai nghìn mét', seasons: [[[9, 10], 'Lúa chín'], [[11, 12, 1, 2], 'Mùa săn mây']] }],
  [/dien bien/, { name: 'Điện Biên', line: 'Qua đèo Pha Đin', seasons: [[[2, 3], 'Hoa ban trắng núi'], [[9, 10, 11], 'Trời khô, đường dễ đi']] }],
  [/cu lao cham/, { name: 'Cù Lao Chàm', line: 'Đảo không túi ni lông', seasons: [[[3, 4, 5, 6, 7, 8], 'Biển lặng, san hô rõ']] }],
  [/nha vuon/, { name: 'Đà Lạt', line: 'Sáng cắt hoa, chiều hái dâu', seasons: [[[12, 1, 2, 3], 'Dâu ngọt nhất, trời khô']] }],
  [/pleiku/, { name: 'Pleiku', line: 'Hoa trong miệng núi lửa', seasons: [[[11], 'Dã quỳ nở kín Chư Đăng Ya'], [[12, 1, 2, 3], 'Trời khô, hồ xanh']] }],
  [/ben tre/, { name: 'Bến Tre', line: 'Xuồng ba lá dưới tán dừa', seasons: [[[5, 6, 7, 8], 'Mùa trái cây chín']] }],
  [/can gio/, { name: 'Cần Giờ', line: 'Rừng đước sát thành phố', seasons: [[[12, 1, 2, 3, 4], 'Mùa khô, ca nô đi êm']] }],
];

/** Tên lớn trên áp phích. Tour chưa có tranh riêng thì lấy cụm đầu của tên tour. */
export function placeOf(slug: string, title = ''): Place {
  const text = plain(slug);
  const near = NEARBY.find(([pattern]) => pattern.test(text));
  if (near) return near[1];
  const known = PLACES[sceneFor(text)];
  const first = known && plain(known.name).split(' ')[0]!;
  if (known && (text.includes(first!) || /hue|cuu long|quy nhon|moc chau|cao bang|buon ma thuot|kon tum|mien tay|ca mau|cu chi|ha noi|co do hue|nam cat tien/.test(text))) return known;
  return { name: title.split(/[,(]/)[0]!.trim(), line: '', seasons: [] };
}
export const seasonIn = (slug: string, month: number) => placeOf(slug).seasons.find(([months]) => months.includes(month))?.[1] ?? null;

/** Nghiêng theo con trỏ; trên màn hình chạm thì đứng yên. */
export function tilt(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return;
  const element = event.currentTarget as HTMLElement;
  const box = element.getBoundingClientRect();
  const [x, y] = [(event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5];
  element.style.setProperty('--ny', `${x * 16}deg`);
  element.style.setProperty('--nx', `${y * -12}deg`);
  element.style.setProperty('--px', String(x));
  element.style.setProperty('--py', String(y));
  element.style.setProperty('--sx', `${(x + 0.5) * 100}%`);
  element.style.setProperty('--sy', `${(y + 0.5) * 100}%`);
}
export function untilt(event: PointerEvent) {
  const element = event.currentTarget as HTMLElement;
  for (const name of ['--nx', '--ny']) element.style.setProperty(name, '0deg');
  for (const name of ['--px', '--py']) element.style.setProperty(name, '0');
}
