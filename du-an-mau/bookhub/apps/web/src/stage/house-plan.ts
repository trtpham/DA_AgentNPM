import type { Book, Category } from '../lib/types';

/** Mặt bằng nhà sách, đơn vị mét. Trục x sang phải, z về phía cửa ra vào, mỗi tầng cao 4 m. */
export const HALL = { x: 8, z: 7, floor: 4 };
/** Giếng trời giữa nhà; hai vế cầu thang chồng lên nhau nằm trong đó, bước lên từ phía cửa. */
export const HOLE = { x: 3.1, z: 2.7 };
export const STAIR = { x: 0.95, foot: 2.3, top: -2.7 };

export const FLOORS = [
  { name: 'Tầng 1', title: 'Sảnh văn học', line: 'Văn học, bàn sách bán chạy, sách mới và quầy thu ngân.' },
  { name: 'Tầng 2', title: 'Phố thiếu nhi', line: 'Sách thiếu nhi, kỹ năng, kinh tế và tin học.' },
  { name: 'Tầng 3', title: 'Gác đọc', line: 'Lịch sử, triết học, khoa học, ghế đọc và quầy cà phê.' },
] as const;

export interface Spot {
  floor: number;
  x: number;
  z: number;
  /** Hướng mặt của kệ, bàn hoặc góc ngồi. */
  facing: number;
  kind: 'case' | 'table' | 'nook';
  name: string;
  line?: string;
  category?: Category;
  books: Book[];
  /** Đứng cách bao xa thì nhìn vừa. */
  back: number;
  /** Cỡ ô trên sơ đồ. */
  size: [number, number];
}

const LEFT = Math.PI / 2;
const RIGHT = -Math.PI / 2;
const WALL = { x: HALL.x - 0.24, z: HALL.z - 0.24 };

/** Chỗ dựng kệ của từng thể loại. Thể loại đông sách có nhiều chỗ thì chia đều ra. */
const CASES: Record<string, [floor: number, x: number, z: number, facing: number][]> = {
  'van-hoc-nuoc-ngoai': [[0, -WALL.x, 3.2, LEFT], [0, -WALL.x, 0.3, LEFT], [0, -WALL.x, -2.6, LEFT]],
  'van-hoc-viet-nam': [[0, WALL.x, 1.9, RIGHT], [0, WALL.x, -1, RIGHT], [0, WALL.x, -3.9, RIGHT]],
  'thieu-nhi': [[1, 1.45, -WALL.z, 0], [1, 4.35, -WALL.z, 0]],
  'ky-nang': [[1, -1.45, -WALL.z, 0]],
  'kinh-te': [[1, -WALL.x, -2.2, LEFT]],
  'tin-hoc': [[1, -WALL.x, 0.7, LEFT]],
  'lich-su': [[2, -2.9, -WALL.z, 0]],
  'triet-hoc': [[2, 0, -WALL.z, 0]],
  'khoa-hoc': [[2, 2.9, -WALL.z, 0]],
};
/** Thể loại thêm sau này chưa có chỗ riêng thì xếp vào các chỗ còn trống. */
const SPARE: [number, number, number, number][] = [[1, -4.35, -WALL.z, 0], [2, 5.8, -WALL.z, 0], [2, -5.8, -WALL.z, 0], [1, -WALL.x, 3.6, LEFT]];

export function layout(categories: Category[], books: Book[], newest: Book[], perCase: number): Spot[] {
  const spare = [...SPARE];
  const spots: Spot[] = categories.flatMap((category) => {
    const mine = books.filter((book) => book.category.slug === category.slug);
    const at = CASES[category.slug] ?? spare.splice(0, 1);
    const share = Math.ceil(mine.length / at.length);
    return at.map(([floor, x, z, facing], index): Spot => ({ floor, x, z, facing, kind: 'case', name: category.name, category, books: mine.slice(index * share, (index + 1) * share).slice(0, perCase), back: 2.45, size: facing ? [0.6, 2.5] : [2.5, 0.6] }));
  });
  const sold = [...books].sort((a, b) => b.sold - a.sold);
  const case_ = (name: string, line: string, x: number, list: Book[]): Spot => ({ floor: 0, x, z: -WALL.z, facing: 0, kind: 'case', name, line, books: list.slice(0, 10), back: 2.45, size: [2.5, 0.6] });
  spots.push(
    case_('Đang giảm giá', 'Giá đã giảm, còn hàng.', -3.6, books.filter((book) => book.original && book.stock).sort((a, b) => a.price / a.original! - b.price / b.original!)),
    case_('Khách chấm cao', 'Điểm trung bình cao nhất, từ 3 đánh giá trở lên.', 3.6, books.filter((book) => book.rating.count >= 3).sort((a, b) => (b.rating.average ?? 0) - (a.rating.average ?? 0))),
    { floor: 0, x: -4.1, z: 0.9, facing: 0, kind: 'table', name: 'Bàn bán chạy', line: 'Năm cuốn bán nhiều nhất.', books: sold.slice(0, 5), back: 1.95, size: [2.3, 1.1] },
    { floor: 0, x: 4.1, z: 0.9, facing: 0, kind: 'table', name: 'Bàn sách mới', line: 'Năm cuốn vừa về.', books: newest.slice(0, 5), back: 1.95, size: [2.3, 1.1] },
    { floor: 0, x: 5.4, z: 4.9, facing: RIGHT, kind: 'nook', name: 'Quầy thu ngân', line: 'Gói quà miễn phí ở đây.', books: [], back: 3, size: [0.9, 2.4] },
    { floor: 1, x: 5.6, z: 0.6, facing: -0.5, kind: 'nook', name: 'Góc thiếu nhi', line: 'Thảm mềm, ghế thấp, đọc bao lâu cũng được.', books: [], back: 3.9, size: [2.6, 2.6] },
    { floor: 2, x: -5.7, z: 0.4, facing: 0.46, kind: 'nook', name: 'Góc đọc yên tĩnh', line: 'Hai ghế dài, một cây đèn, không ai giục.', books: [], back: 3.9, size: [2.4, 3] },
    { floor: 2, x: 6.6, z: 0.4, facing: -0.95, kind: 'nook', name: 'Quầy cà phê', line: 'Mua một cuốn, tặng một ly.', books: [], back: 3.4, size: [0.9, 3.4] },
    { floor: 2, x: 0, z: 5.1, facing: Math.PI, kind: 'nook', name: 'Bàn đọc bên cửa sổ', line: 'Nhìn ra phố, có đèn cho từng chỗ ngồi.', books: [], back: 2, size: [3.8, 1] },
  );
  return spots;
}

// ---------- đi lại
export interface Step { x: number; y: number; z: number }
type Block = { x: number; from: number; to: number };
/** Chỗ không đi qua được của từng tầng: dưới đất là cầu thang, tầng trên là giếng trời. */
const blockOf = (floor: number): Block => (floor === 0 ? { x: STAIR.x + 0.4, from: STAIR.top - 0.2, to: STAIR.foot + 0.4 } : { x: HOLE.x + 0.35, from: -HOLE.z - 0.3, to: HOLE.z + 0.3 });
const inside = ({ x, from, to }: Block, px: number, pz: number) => Math.abs(px) < x && pz > from && pz < to;
export const canStand = (floor: number, x: number, z: number) => Math.abs(x) < HALL.x - 0.8 && z > -HALL.z + 0.8 && z < HALL.z - 0.7 && !inside(blockOf(floor), x, z);

const clear = (block: Block, a: Step, b: Step) => {
  for (let i = 1; i < 30; i += 1) if (inside(block, a.x + ((b.x - a.x) * i) / 30, a.z + ((b.z - a.z) * i) / 30)) return false;
  return true;
};

/** Đường đi trên một tầng, vòng qua cầu thang hoặc giếng trời nếu bị chắn. */
function around(floor: number, a: Step, b: Step): Step[] {
  const block = blockOf(floor);
  if (clear(block, a, b)) return [b];
  const y = floor * HALL.floor;
  const tries = [a.x || b.x || 1, -(a.x || b.x || 1)].flatMap((side) => {
    const x = Math.sign(side) * (block.x + 0.75);
    const [front, rear] = [{ x, y, z: block.to + 0.7 }, { x, y, z: block.from - 0.7 }];
    const pair = Math.abs(a.z - front.z) < Math.abs(a.z - rear.z) ? [front, rear] : [rear, front];
    return [[pair[0]!], [pair[1]!], pair];
  });
  const good = tries.filter((way) => [a, ...way].every((step, i, all) => clear(block, step, all[i + 1] ?? b)));
  const length = (way: Step[]) => [a, ...way, b].reduce((sum, step, i, all) => (i ? sum + Math.hypot(step.x - all[i - 1]!.x, step.z - all[i - 1]!.z) : 0), 0);
  return [...(good.sort((m, n) => length(m) - length(n))[0] ?? []), b];
}

/** Cả chặng từ chỗ đang đứng tới một điểm ở tầng bất kỳ, qua các vế cầu thang, đã bo tròn các góc. */
export function wayTo(from: Step, to: Step): Step[] {
  const { floor: height } = HALL;
  let floor = Math.round(from.y / height);
  const goal = Math.round(to.y / height);
  const steps: Step[] = [from];
  const last = () => steps.at(-1)!;
  while (floor !== goal) {
    const up = goal > floor;
    const flight = up ? floor : floor - 1;
    const [foot, top] = [{ x: 0, y: flight * height, z: STAIR.foot }, { x: 0, y: (flight + 1) * height, z: STAIR.top }];
    const [ahead, beyond] = [{ ...foot, z: foot.z + 1.1 }, { ...top, z: top.z - 1.1 }];
    if (up) steps.push(...around(floor, last(), ahead), foot, top, beyond);
    else steps.push(...around(floor, last(), beyond), top, foot, ahead);
    floor += up ? 1 : -1;
  }
  steps.push(...around(floor, last(), to));
  let path = steps.filter((step, i) => i === 0 || Math.hypot(step.x - steps[i - 1]!.x, step.y - steps[i - 1]!.y, step.z - steps[i - 1]!.z) > 0.05);
  for (let pass = 0; pass < 3 && path.length > 2; pass += 1) {
    path = path.flatMap((step, i) => {
      const next = path[i + 1];
      if (!next) return [step];
      const mix = (t: number) => ({ x: step.x + (next.x - step.x) * t, y: step.y + (next.y - step.y) * t, z: step.z + (next.z - step.z) * t });
      return i === 0 ? [step, mix(0.75)] : i === path.length - 2 ? [mix(0.25), next] : [mix(0.25), mix(0.75)];
    });
  }
  return path;
}
