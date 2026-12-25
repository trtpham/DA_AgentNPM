import { insideLand } from './map.js';

/**
 * Đường đi của một chuyến: từ nơi khởi hành tới cửa ngõ, rồi qua từng điểm dừng.
 * Phương tiện lấy từ ô "Phương tiện" của tour; đường bộ chạy theo quốc lộ, tàu hỏa theo đường sắt Thống Nhất,
 * ra đảo thì phải qua bến cảng. Tọa độ là [kinh độ, vĩ độ], đủ đúng để vẽ bản đồ, không dùng để dẫn đường.
 */
const TOWNS = {
  hanoi: [105.85, 21.02], viettri: [105.4, 21.32], yenbai: [104.87, 21.7], phorang: [104.47, 22.24], laocai: [103.97, 22.48], sapa: [103.84, 22.34], bacha: [104.29, 22.54],
  tuyenquang: [105.21, 21.82], tanquang: [104.93, 22.48], hoangsuphi: [104.68, 22.74], hagiang: [104.98, 22.82], quanba: [105, 23.05], yenminh: [105.15, 23.12], dongvan: [105.36, 23.28], meovac: [105.41, 23.16], dugia: [105.22, 22.92],
  thainguyen: [105.84, 21.59], backan: [105.83, 22.15], choRa: [105.72, 22.45], babe: [105.61, 22.41], nganson: [106, 22.43], caobang: [106.26, 22.67], trungkhanh: [106.52, 22.83], bangioc: [106.72, 22.85], pacbo: [106.05, 22.98],
  vanchan: [104.7, 21.63], nghialo: [104.51, 21.6], tule: [104.3, 21.79], mucangchai: [104.09, 21.85], tramtau: [104.4, 21.47],
  hoabinh: [105.34, 20.82], tanlac: [105.24, 20.62], maichau: [105.08, 20.66], mocchau: [104.64, 20.85], yenchau: [104.3, 21.05], sonla: [103.91, 21.33], thuanchau: [103.69, 21.44], tuangiao: [103.42, 21.59], dienbien: [103.02, 21.39], thanhson: [105.19, 21.2], phuyen: [104.64, 21.26], bacyen: [104.43, 21.25], tamkhoa: [104.4, 21.05],
  phuly: [105.91, 20.54], ninhbinh: [105.97, 20.25], thanhhoa: [105.78, 19.81], camthuy: [105.47, 20.2], baThuoc: [105.24, 20.33], dienchau: [105.6, 18.98], vinh: [105.68, 18.67], hatinh: [105.9, 18.34], kyanh: [106.28, 18.07], deongang: [106.45, 17.95], badon: [106.42, 17.75], donghoi: [106.6, 17.47], hoxa: [107.02, 17.06], dongha: [107.1, 16.82], hue: [107.59, 16.46], phuloc: [107.86, 16.28], langco: [108.06, 16.25], haivan: [108.13, 16.19], danang: [108.19, 16.05],
  hoian: [108.33, 15.89], thanhmy: [107.84, 15.75], khamduc: [107.8, 15.44], dakglei: [107.74, 15.08], ngochoi: [107.7, 14.7], tamky: [108.47, 15.57], quangngai: [108.8, 15.12], bongson: [109.02, 14.43], annhon: [109.11, 13.88], quynhon: [109.21, 13.78], songcau: [109.22, 13.46], tuyhoa: [109.3, 13.09], vanninh: [109.22, 12.7], ninhhoa: [109.12, 12.49], nhatrang: [109.18, 12.24], camranh: [109.13, 11.93], phanrang: [108.98, 11.57], canA: [108.78, 11.34], phanri: [108.56, 11.2], phanthiet: [108.1, 10.94],
  kontum: [108, 14.35], mangden: [108.28, 14.6], violak: [108.52, 14.75], bato: [108.73, 14.76], pleiku: [108, 13.98], chuse: [108.07, 13.69], eahleo: [108.2, 13.22], buonho: [108.27, 12.91], buonmathuot: [108.04, 12.67], lak: [108.18, 12.42], gianghia: [107.69, 12], daknong: [107.55, 12.15], dongxoai: [106.89, 11.53], budang: [107.25, 11.81],
  hcm: [106.68, 10.78], bienhoa: [106.86, 10.95], daugiay: [107.14, 10.94], hamtan: [107.72, 10.86], dinhquan: [107.35, 11.2], dateh: [107.5, 11.5], madaguoi: [107.53, 11.38], baoloc: [107.8, 11.55], dilinh: [108.07, 11.58], ducTrong: [108.37, 11.73], dalat: [108.44, 11.94], tadung: [108, 11.87],
  cuchi: [106.5, 10.98], trangbang: [106.36, 11.03], tayninh: [106.1, 11.31], binhkhanh: [106.78, 10.66], cangio: [106.89, 10.41], tanan: [106.41, 10.53], mytho: [106.34, 10.4], bentre: [106.37, 10.24], cailay: [106.12, 10.41], myan: [105.86, 10.53], tramchim: [105.55, 10.67], caolanh: [105.63, 10.46], vinhlong: [105.96, 10.25], sadec: [105.76, 10.3], cantho: [105.78, 10.04], longxuyen: [105.43, 10.38], chaudoc: [105.12, 10.7], soctrang: [105.98, 9.6], baclieu: [105.72, 9.29], camau: [105.15, 9.18], namcan: [104.98, 8.76], datmui: [104.75, 8.62],
  halong: [107.07, 20.95], uongbi: [106.77, 21.04], haiduong: [106.33, 20.94], haiphong: [106.67, 20.85], vandon: [107.4, 21.1],
};
/** Mỗi dòng là một tuyến đường, đi qua các nơi theo thứ tự. */
const ROADS = `hanoi viettri yenbai phorang laocai sapa|phorang bacha laocai|viettri tuyenquang tanquang hagiang quanba yenminh dongvan meovac dugia hagiang|dugia yenminh|tanquang hoangsuphi
hanoi thainguyen backan nganson caobang trungkhanh bangioc|backan choRa babe|choRa nganson|caobang pacbo|yenbai vanchan nghialo tule mucangchai|nghialo tramtau bacyen|hanoi hoabinh tanlac maichau mocchau yenchau sonla thuanchau tuangiao dienbien|hanoi thanhson phuyen bacyen sonla|mocchau tamkhoa bacyen|thanhson vanchan
hanoi phuly ninhbinh thanhhoa dienchau vinh hatinh kyanh deongang badon donghoi hoxa dongha hue phuloc langco haivan danang hoian|danang tamky quangngai bongson annhon songcau tuyhoa vanninh ninhhoa nhatrang camranh phanrang canA phanri phanthiet hamtan daugiay bienhoa hcm|annhon quynhon songcau|hoabinh camthuy baThuoc maichau|ninhbinh camthuy thanhhoa
danang thanhmy khamduc dakglei ngochoi kontum pleiku chuse eahleo buonho buonmathuot gianghia daknong budang dongxoai hcm|kontum mangden violak bato quangngai|pleiku annhon|buonmathuot lak dalat|buonho buonmathuot ninhhoa|daugiay dinhquan madaguoi baoloc dilinh ducTrong dalat|madaguoi dateh|gianghia tadung dilinh|dalat phanrang|dalat nhatrang
hcm cuchi trangbang tayninh|hcm binhkhanh cangio|hcm tanan mytho cailay vinhlong cantho soctrang baclieu camau namcan datmui|mytho bentre|cailay myan tramchim|myan caolanh sadec cantho|vinhlong sadec|caolanh longxuyen chaudoc|cantho longxuyen|tramchim caolanh
hanoi haiduong haiphong|haiduong uongbi halong vandon|haiphong uongbi`;
/** Đường sắt Thống Nhất, từ ga Hà Nội tới ga Sài Gòn. */
const RAIL = [['Hà Nội', 105.84, 21.02], ['Phủ Lý', 105.91, 20.54], ['Nam Định', 106.16, 20.42], ['Ninh Bình', 105.97, 20.25], ['Thanh Hóa', 105.77, 19.8], ['Vinh', 105.67, 18.69], ['Hương Khê', 105.7, 18.18], ['Đồng Lê', 106.02, 17.89], ['Đồng Hới', 106.59, 17.47], ['Đông Hà', 107.1, 16.82], ['Huế', 107.58, 16.46], ['Lăng Cô', 108.07, 16.23], ['Đà Nẵng', 108.21, 16.07], ['Tam Kỳ', 108.48, 15.57], ['Quảng Ngãi', 108.79, 15.12], ['Bồng Sơn', 109.01, 14.43], ['Diêu Trì', 109.14, 13.8], ['Tuy Hòa', 109.29, 13.09], ['Nha Trang', 109.18, 12.25], ['Tháp Chàm', 108.95, 11.6], ['Bình Thuận', 108, 10.97], ['Long Khánh', 107.24, 10.93], ['Biên Hòa', 106.83, 10.95], ['Sài Gòn', 106.68, 10.78]].map(([name, lon, lat]) => ({ name, at: [lon, lat] }));
const AIRPORTS = [['Sân bay Điện Biên', 103.01, 21.4], ['Vinh', 105.67, 18.73], ['Đồng Hới', 106.59, 17.51], ['Phú Bài', 107.7, 16.4], ['Đà Nẵng', 108.2, 16.05], ['Chu Lai', 108.7, 15.41], ['Phù Cát', 109.05, 13.95], ['Pleiku', 108, 13.98], ['Buôn Ma Thuột', 108.12, 12.67], ['Tuy Hòa', 109.33, 13.05], ['Cam Ranh', 109.22, 12], ['Liên Khương', 108.37, 11.75], ['Phú Quốc', 103.99, 10.17], ['Cỏ Ống', 106.63, 8.73], ['Cần Thơ', 105.71, 10.08], ['Rạch Giá', 105.13, 9.96], ['Cà Mau', 105.18, 9.18]].map(([name, lon, lat]) => ({ name, at: [lon, lat] }));
const PORTS = [['Cảng Sa Kỳ', 108.92, 15.21], ['Cửa Đại', 108.38, 15.88], ['Cảng Ao Tiên', 107.44, 21.08], ['Bến Đồng Bài', 106.88, 20.81], ['Cảng Tuần Châu', 106.99, 20.93], ['Cảng Rạch Giá', 105.08, 10.01], ['Cảng Vũng Tàu', 107.07, 10.36], ['Cảng Trần Đề', 106.2, 9.5]].map(([name, lon, lat]) => ({ name, at: [lon, lat] }));
/** Đảo lớn: các nơi trong vòng này đi lại bằng đường bộ. */
const LANDS = [[104, 10.2, 0.32], [106.6, 8.7, 0.055], [107, 20.78, 0.085], [107.77, 20.98, 0.03], [108.51, 15.95, 0.04], [109.12, 15.38, 0.03]];
const CITIES = { 'Hà Nội': [105.85, 21.02], 'Đà Nẵng': [108.21, 16.06], 'TP. Hồ Chí Minh': [106.68, 10.78], 'Cần Thơ': [105.78, 10.04], 'Hải Phòng': [106.67, 20.85] };

/** Chặng đặc biệt, đúng như lịch trình đã ghi: số là thứ tự điểm dừng; qua là nơi đổi xe. */
const SPECIAL = {
  'sa-pa-len-dinh-fansipan': { 1: [['cap-treo', 'Cáp treo']] },
  'yen-tu-duong-truc-len-chua-dong': { 1: [['cap-treo', 'Cáp treo']] },
  'nam-cat-tien-dem-xem-thu-rung': { 1: [['jeep', 'Xe jeep']] },
  'mui-ne-doi-cat-trang-luc-binh-minh': { 1: [['jeep', 'Xe jeep']] },
  'hoang-su-phi-san-may-chieu-lau-thi': { 2: [['di-bo', 'Leo bộ hai tiếng']] },
  'dao-ly-son-vuong-quoc-toi': { 1: [['tau', 'Ca nô']] },
  'dao-co-to-ba-ngay-khong-voi': { 1: [['thuyen', 'Thuyền']], 2: [['thuyen', 'Thuyền']] },
  'con-dao-bien-lang-va-rua-ve': { 2: [['tau', 'Tàu', { name: 'Côn Đảo', at: [106.61, 8.69] }], ['di-bo', 'Đi bộ xuyên rừng']] },
  'ca-mau-ra-toi-dat-mui': { 1: [['xe-khach', 'Xe khách', { name: 'Bến vỏ lãi', at: [104.86, 8.7] }], ['thuyen', 'Vỏ lãi']] },
  'cu-chi-va-nui-ba-den-trong-ngay': { 0: [['xe-khach', 'Xe 29 chỗ', { name: 'Địa đạo Củ Chi', at: [106.46, 11.06] }], ['xe-khach', 'Xe 29 chỗ']] },
  'ha-long-va-lan-ha-mot-dem-tren-vinh': { 0: [['xe-khach', 'Xe 29 chỗ', { name: 'Cảng Tuần Châu', at: [106.99, 20.93] }], ['tau', 'Tàu ngủ đêm']], 1: [['tau', 'Tàu ngủ đêm']] },
  'cat-ba-di-bo-rung-va-cheo-kayak': { 0: [['xe-khach', 'Xe 29 chỗ', { name: 'Bến Đồng Bài', at: [106.88, 20.81] }], ['tau', 'Phà', { name: 'Cái Viềng', at: [106.92, 20.8] }], ['xe-khach', 'Xe 29 chỗ']], 1: [['di-bo', 'Đi bộ xuyên rừng']], 2: [['xe-khach', 'Xe 29 chỗ', { name: 'Bến Bèo', at: [107.05, 20.73] }], ['thuyen', 'Thuyền và kayak']] },
};

const KINDS = [[/máy bay/i, 'bay'], [/tàu (đêm|hỏa|lửa)/i, 'tau-hoa'], [/cáp treo/i, 'cap-treo'], [/jeep/i, 'jeep'], [/limousine|\b(4|7|9|16) chỗ/i, 'xe'], [/^xe (?!đạp)/i, 'xe-khach'], [/thuyền|xuồng|đò|tắc ráng|vỏ lãi|kayak/i, 'thuyen'], [/tàu|ca nô|phà/i, 'tau'], [/đi bộ/i, 'di-bo']];
/** "Tàu đêm, xe 16 chỗ" thành danh sách phương tiện có loại và tên. */
export function vehiclesOf(transport = '') {
  return transport.split(',').map((text) => text.trim()).filter(Boolean).flatMap((text) => {
    const kind = KINDS.find(([pattern]) => pattern.test(text))?.[1];
    return kind ? [{ kind, label: text[0].toUpperCase() + text.slice(1) }] : [];
  });
}

const far = (a, b) => Math.hypot((a[0] - b[0]) * 0.96, a[1] - b[1]);
const nearest = (list, at) => list.reduce((best, item) => (far(item.at, at) < far(best.at, at) ? item : best));
const islandOf = ([lon, lat]) => LANDS.findIndex(([x, y, r]) => Math.hypot(lon - x, lat - y) < r);
const atSea = (point) => islandOf(point) >= 0 || !insideLand(point, 0.05);

const LINKS = new Map(Object.keys(TOWNS).map((name) => [name, new Set()]));
for (const road of ROADS.split(/[|\n]/)) road.split(' ').forEach((name, i, all) => { if (i) { LINKS.get(all[i - 1]).add(name); LINKS.get(name).add(all[i - 1]); } });

/** Đoạn không theo quốc lộ thì tính đắt hơn; cắt ngang biển thì gần như cấm. */
function rough(a, b) {
  let wet = 0;
  for (let i = 1; i < 10; i += 1) if (!insideLand([a[0] + ((b[0] - a[0]) * i) / 10, a[1] + ((b[1] - a[1]) * i) / 10], 0.03)) wet += 1;
  return far(a, b) * (1.4 + wet * 2);
}

/** Đường bộ ngắn nhất theo quốc lộ (Dijkstra). */
export function roadPath(from, to) {
  if (atSea(from) || far(from, to) < 0.12) return [from, to];
  const cost = new Map([['from', 0]]);
  const back = new Map();
  const done = new Set();
  const hop = (name) => (name === 'from' ? from : name === 'to' ? to : TOWNS[name]);
  for (;;) {
    const here = [...cost.keys()].filter((name) => !done.has(name)).sort((a, b) => cost.get(a) - cost.get(b))[0];
    if (!here || here === 'to') break;
    done.add(here);
    const at = hop(here);
    const next = here === 'from' ? Object.keys(TOWNS).filter((name) => far(at, TOWNS[name]) < 0.7).map((name) => [name, rough(at, TOWNS[name])]) : [...LINKS.get(here)].map((name) => [name, far(at, TOWNS[name])]);
    if (far(at, to) < 0.7) next.push(['to', rough(at, to)]);
    for (const [name, step] of next) {
      const total = cost.get(here) + step;
      if (total < (cost.get(name) ?? Number.POSITIVE_INFINITY)) { cost.set(name, total); back.set(name, here); }
    }
  }
  if (!back.has('to')) return [from, to];
  const path = [];
  for (let name = 'to'; name; name = back.get(name)) path.unshift(hop(name));
  return path.filter((point, i) => i === 0 || i === path.length - 1 || (far(point, path[i - 1]) > 0.03 && far(point, to) > 0.03));
}

function railPath(from, to) {
  const [a, b] = [RAIL.indexOf(nearest(RAIL, from)), RAIL.indexOf(nearest(RAIL, to))];
  const points = RAIL.slice(Math.min(a, b), Math.max(a, b) + 1).map((stop) => stop.at);
  return a < b ? points : points.reverse();
}

/**
 * Các chặng của chuyến, theo thứ tự đi. stop là số thứ tự điểm dừng mà chặng này đang hướng tới;
 * bằng số điểm dừng nghĩa là chặng bay về. main đánh dấu đoạn đường dài từ nơi khởi hành.
 */
export function journeyOf({ slug = '', from, transport, stops }) {
  if (!stops?.length) return [];
  const start = { name: from, at: CITIES[from] ?? stops[0].at };
  const vehicles = vehiclesOf(transport);
  const first = vehicles[0] ?? { kind: 'xe-khach', label: 'Xe du lịch' };
  const rides = vehicles.filter(({ kind }) => kind === 'xe' || kind === 'xe-khach');
  // xe giường nằm chỉ chạy đường dài, tới nơi thì đổi xe nhỏ
  const ride = rides.findLast(({ label }) => !/giường nằm/i.test(label)) ?? { kind: 'xe', label: 'Xe đưa đón' };
  const water = vehicles.find(({ kind }) => kind === 'tau') ?? { kind: 'tau', label: 'Tàu' };
  const small = vehicles.find(({ kind }) => kind === 'thuyen') ?? vehicles.find(({ kind }) => kind === 'tau') ?? { kind: 'thuyen', label: 'Thuyền' };
  const legs = [];
  let here = start;
  const go = ({ kind, label }, to, stop, main = false) => {
    if (far(here.at, to.at) < 0.02) { here = { name: to.name, at: here.at }; return; }
    const path = kind === 'tau-hoa' ? railPath(here.at, to.at) : kind === 'xe' || kind === 'xe-khach' || kind === 'jeep' ? roadPath(here.at, to.at) : [here.at, to.at];
    legs.push({ mode: kind, label, from: here, to, path, stop, main });
    here = to;
  };
  stops.forEach((stop, index) => {
    const to = { name: stop.place, at: stop.at };
    const main = index === 0;
    const special = SPECIAL[slug]?.[index];
    if (special) return special.forEach(([kind, label, hub]) => go({ kind, label }, hub ?? to, index, main && kind.startsWith('xe') && here === start));
    if (main && first.kind === 'bay') {
      go(first, nearest(AIRPORTS, to.at), index, true);
      return go(ride, to, index);
    }
    if (main && first.kind === 'tau-hoa') {
      const station = nearest(RAIL, to.at);
      const near = far(station.at, to.at) < 0.05;
      go(first, near ? { name: to.name, at: station.at } : { name: `Ga ${station.name}`, at: station.at }, index, true);
      return near ? undefined : go(ride, to, index);
    }
    const [dry, wet] = [!atSea(here.at), atSea(to.at)];
    const car = main ? (rides[0] ?? ride) : ride;
    if (dry && wet) {
      const port = nearest(PORTS, to.at);
      go(car, port, index, main);
      return go(water, to, index);
    }
    if (!dry && !wet) {
      go(water, nearest(PORTS, here.at), index);
      return go(ride, to, index);
    }
    // cùng ở ngoài đảo: chung một đảo thì đi xe, khác đảo thì đi thuyền nhỏ
    if (!dry && (islandOf(here.at) < 0 || islandOf(here.at) !== islandOf(to.at))) return go(small, to, index);
    return go(car, to, index, main);
  });
  // có máy bay nhưng lượt đi bằng đường khác thì lượt về bay
  const plane = vehicles.find(({ kind }) => kind === 'bay');
  if (plane && first !== plane) {
    const airport = nearest(AIRPORTS, here.at);
    go(ride, airport, stops.length);
    go(plane, start, stops.length);
  }
  return legs;
}
