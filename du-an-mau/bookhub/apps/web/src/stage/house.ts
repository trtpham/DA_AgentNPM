import { FLOORS, HALL, HOLE, STAIR } from './house-plan';
import { type Vec3, hexColor } from './math';
import type { Thing } from './stage';

export const VOI = hexColor('#ece7da');
export const XANH = hexColor('#35584f');
export const XANH_DAM = hexColor('#1c3732');
export const RUOU = hexColor('#7d3036');
export const DONG = hexColor('#96733a');
export const GOM = hexColor('#a25d40');
export const SU = hexColor('#f1ede2');
export const SOI = hexColor('#a37a54');
export const OC = hexColor('#7f583b');
const LA = hexColor('#3b7350');
const LA_NON = hexColor('#568a5c');
const VANG = hexColor('#d9a441');
const CAM = hexColor('#d9704a');
const TROI = hexColor('#6f9fae');
const HONG = hexColor('#d8929a');
const BONG = hexColor('#fff2cf');
const NGAY = hexColor('#e9f1ee');
export const GAY = ['#6b5b4a', '#7a5148', '#5f6a58', '#8f7c58', '#565b5c', '#806a5f', '#a08c6b'].map(hexColor);

const dice = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
const tint = (color: Vec3, by: number) => color.map((value) => value * by) as Vec3;

/** Đèn của từng tầng: [x, y, z, độ mạnh]. */
export const LAMPS = FLOORS.map((_, floor) => [[-5.4, 2.4, -1.6], [5.4, 2.4, -1.6], [-4.4, 2.4, 4.3], [4.4, 2.4, 4.3]].map(([x, y, z]) => [x!, y! + floor * HALL.floor, z!, 1.5] as [number, number, number, number]));

interface Made {
  things: Thing[];
  /** Bấm vào sàn thì đi tới đó. */
  floors: Set<Thing>;
  /** Bấm vào cầu thang thì đổi tầng; số là vế thang. */
  stairs: Map<Thing, number>;
  /** Việc chuyển động mỗi khung hình. */
  animate(time: number): void;
}

/** Dựng ngôi nhà ba tầng: tường, sàn, cầu thang, giếng trời, đèn và đồ đạc. board cấp một biển chữ, view cấp một khung tranh. */
export function buildHouse(board: (text: string, tone?: 'xanh' | 'kem') => number, picture: (name: string) => number): Made {
  const things: Thing[] = [];
  const floors = new Set<Thing>();
  const stairs = new Map<Thing, number>();
  const { x: X, z: Z, floor: H } = HALL;
  const put = (thing: Thing) => { things.push(thing); return thing; };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, kind: Thing['kind'], color: Vec3, more: Partial<Thing> = {}) => put({ x, y, z, w, h, d, kind, color, ...more });
  const tube = (x: number, y: number, z: number, w: number, h: number, kind: Thing['kind'], color: Vec3, more: Partial<Thing> = {}) => put({ shape: 'tube', x, y, z, w, h, d: w, kind, color, ...more });
  const ball = (x: number, y: number, z: number, w: number, h: number, d: number, kind: Thing['kind'], color: Vec3, more: Partial<Thing> = {}) => put({ shape: 'ball', x, y, z, w, h, d, kind, color, ...more });

  // ---------- vỏ nhà
  floors.add(box(0, -0.06, 0, X * 2, 0.12, Z * 2, 'tiles', SU));
  const roof = H * 3 - 0.2;
  box(0, roof / 2, -Z - 0.05, X * 2 + 0.2, roof + 0.2, 0.1, 'wall', VOI);
  for (const side of [-1, 1]) box(side * (X + 0.05), roof / 2, 0, 0.1, roof + 0.2, Z * 2 + 0.2, 'wall', VOI);
  /** Một tấm sàn hoặc trần có lỗ ở giữa. */
  const ring = (y: number, h: number, kind: Thing['kind'], color: Vec3, more: Partial<Thing> = {}) => [
    box(0, y, (Z + HOLE.z) / 2, X * 2, h, Z - HOLE.z, kind, color, more), box(0, y, -(Z + HOLE.z) / 2, X * 2, h, Z - HOLE.z, kind, color, more),
    box((X + HOLE.x) / 2, y, 0, X - HOLE.x, h, HOLE.z * 2, kind, color, more), box(-(X + HOLE.x) / 2, y, 0, X - HOLE.x, h, HOLE.z * 2, kind, color, more),
  ];
  ring(roof, 0.12, 'wall', SU, { casts: false });
  // mái kính trên giếng trời
  box(0, roof + 0.7, 0, HOLE.x * 2 + 1.4, 0.05, HOLE.z * 2 + 1.4, 'glow', hexColor('#dcebea'), { casts: false });
  for (const side of [-1, 1]) {
    box(side * (HOLE.x + 0.05), roof + 0.35, 0, 0.1, 0.8, HOLE.z * 2, 'wall', SU, { casts: false });
    box(0, roof + 0.35, side * (HOLE.z + 0.05), HOLE.x * 2, 0.8, 0.1, 'wall', SU, { casts: false });
  }
  for (const x of [-2.05, -1.02, 0, 1.02, 2.05]) box(x, roof + 0.62, 0, 0.07, 0.12, HOLE.z * 2, 'paint', XANH_DAM, { casts: false });
  for (const z of [-1.8, -0.9, 0, 0.9, 1.8]) box(0, roof + 0.62, z, HOLE.x * 2, 0.1, 0.05, 'paint', XANH_DAM, { casts: false });

  FLOORS.forEach((_, floor) => {
    const base = floor * H;
    if (floor) {
      ring(base - 0.14, 0.24, 'wall', SU);
      for (const slab of ring(base - 0.01, 0.02, 'plank', SOI)) floors.add(slab);
      // mép giếng trời ốp gỗ sẫm, rồi tới lan can
      for (const side of [-1, 1]) {
        box(side * (HOLE.x + 0.02), base - 0.13, 0, 0.06, 0.3, HOLE.z * 2 + 0.1, 'wood', OC);
        box(0, base - 0.13, side * (HOLE.z + 0.02), HOLE.x * 2, 0.3, 0.06, 'wood', OC);
      }
      const rail = (x1: number, z1: number, x2: number, z2: number) => {
        const [long, alongX] = [Math.hypot(x2 - x1, z2 - z1), z1 === z2];
        const [cx, cz] = [(x1 + x2) / 2, (z1 + z2) / 2];
        box(cx, base + 1.02, cz, alongX ? long : 0.075, 0.055, alongX ? 0.075 : long, 'wood', OC);
        box(cx, base + 0.1, cz, alongX ? long : 0.03, 0.03, alongX ? 0.03 : long, 'paint', XANH_DAM);
        const count = Math.round(long / 0.19);
        for (let i = 0; i <= count; i += 1) {
          const t = i / count;
          const thick = i === 0 || i === count ? 0.07 : 0.02;
          box(x1 + (x2 - x1) * t, base + 0.52, z1 + (z2 - z1) * t, thick, 1, thick, 'paint', XANH_DAM);
        }
      };
      const [hx, hz, gap] = [HOLE.x + 0.12, HOLE.z + 0.12, STAIR.x + 0.08];
      rail(-hx, -hz, -hx, hz);
      rail(hx, -hz, hx, hz);
      for (const side of [-1, 1]) {
        rail(Math.min(side * gap, side * hx), -hz, Math.max(side * gap, side * hx), -hz);
        if (floor === 1) rail(Math.min(side * gap, side * hx), hz, Math.max(side * gap, side * hx), hz);
      }
      if (floor === 2) rail(-hx, hz, hx, hz);
    }
    // chân tường ốp gỗ sơn xanh, dầm trần
    box(0, base + 0.5, -Z + 0.015, X * 2, 1, 0.03, 'paint', XANH);
    box(0, base + 1.02, -Z + 0.03, X * 2, 0.05, 0.06, 'wood', SOI);
    for (const side of [-1, 1]) {
      box(side * (X - 0.015), base + 0.5, 0, 0.03, 1, Z * 2, 'paint', XANH);
      box(side * (X - 0.03), base + 1.02, 0, 0.06, 0.05, Z * 2, 'wood', SOI);
    }
    const under = base + H - 0.34;
    for (const z of [-5.9, -4.3, 4.3, 5.9]) box(0, under, z, X * 2, 0.17, 0.17, 'wood', OC, { casts: false });
    for (const side of [-1, 1]) for (const z of [-1.6, 0, 1.6]) box(side * ((X + HOLE.x) / 2), under, z, X - HOLE.x, 0.17, 0.17, 'wood', OC, { casts: false });
    // cột bốn góc giếng trời
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      tube(sx * (HOLE.x + 0.42), base + H / 2 - 0.1, sz * (HOLE.z + 0.42), 0.26, H, 'paint', SU);
      tube(sx * (HOLE.x + 0.42), base + 0.1, sz * (HOLE.z + 0.42), 0.36, 0.2, 'wood', OC);
      tube(sx * (HOLE.x + 0.42), base + H - 0.34, sz * (HOLE.z + 0.42), 0.36, 0.1, 'wood', OC);
    }
    // đèn thả
    for (const [index, [lx, , lz]] of LAMPS[floor]!.entries()) {
      const color = [DONG, XANH, RUOU][(index + floor) % 3]!;
      const y = base + 2.72;
      box(lx, y + 0.56, lz, 0.014, 0.85, 0.014, 'paint', XANH_DAM);
      tube(lx, y + 0.14, lz, 0.1, 0.12, 'paint', DONG);
      ball(lx, y, lz, 0.72, 0.42, 0.72, 'paint', color, { casts: false });
      tube(lx, y - 0.01, lz, 0.73, 0.03, 'paint', color, { casts: false });
      ball(lx, y - 0.1, lz, 0.3, 0.3, 0.3, 'glow', BONG, { casts: false });
    }
  });

  // ---------- mặt tiền
  const front = Z + 0.05;
  const wall = (x: number, y: number, w: number, h: number) => box(x, y, front, w, h, 0.1, 'wall', VOI);
  const frame = (x: number, y: number, w: number, h: number, cols: number, rows: number, d = 0.08) => {
    for (let i = 0; i <= cols; i += 1) box(x - w / 2 + (w * i) / cols, y, front - 0.03, 0.06, h, d, 'wood', XANH_DAM);
    for (let i = 0; i <= rows; i += 1) box(x, y - h / 2 + (h * i) / rows, front - 0.03, w, 0.055, d, 'wood', XANH_DAM);
  };
  box(0, H / 2, front + 0.35, X * 2 + 2, H, 0.05, 'glow', NGAY, { casts: false });
  // tầng 1: cửa giữa, bốn cửa sổ
  wall(0, 3.35, 2.4, 1.1);
  for (const side of [-1, 1]) {
    wall(side * 1.55, 1.9, 0.7, 4);
    for (const x of [3.05, 5.95]) { wall(side * x, 0.35, 2.3, 0.9); wall(side * x, 3.35, 2.3, 1.1); frame(side * x, 1.8, 2.3, 2, 3, 3); }
    wall(side * 4.5, 1.9, 0.6, 4);
    wall(side * 7.55, 1.9, 0.9, 4);
  }
  frame(0, 1.4, 2.4, 2.8, 4, 1, 0.1);
  box(0, 0.35, front - 0.03, 2.35, 0.7, 0.07, 'paint', XANH_DAM);
  box(0, 0.014, Z - 0.75, 2.2, 0.028, 1, 'paint', GAY[1]!);
  // tầng 2, 3: ba khung cửa lớn, nhìn ra phố
  [1, 2].forEach((floor) => {
    const base = floor * H;
    wall(0, base + 0.25, X * 2 + 0.2, 0.74);
    wall(0, base + 3.45, X * 2 + 0.2, 1);
    for (const x of [-7.6, -2.45, 2.45, 7.6]) wall(x, base + 1.8, x === -7.6 || x === 7.6 ? 0.9 : 0.6, 2.6);
    [-5, 0, 5].forEach((x, index) => {
      frame(x, base + 1.8, 4.4, 2.4, 6, 3);
      box(x, base + 1.8, front + 0.5, 5, 3, 0.05, 'picture', NGAY, { ry: Math.PI, layer: picture(`pho-${index}-${floor}`), glow: 0.85, casts: false });
      box(x, base + 0.66, front - 0.22, 4.4, 0.06, 0.42, 'wood', SOI);
    });
  });

  // ---------- cầu thang: hai vế chồng nhau, bậc gỗ, tay vịn đồng
  [0, 1].forEach((flight) => {
    const base = flight * H;
    const [count, run] = [20, (STAIR.foot - STAIR.top) / 20];
    const rise = H / count;
    const slope = Math.atan2(H, STAIR.foot - STAIR.top);
    const long = Math.hypot(H, STAIR.foot - STAIR.top);
    const middle = (STAIR.foot + STAIR.top) / 2;
    if (flight) box(0, base - 0.12, (HOLE.z + STAIR.foot) / 2 + 0.02, STAIR.x * 2 + 0.2, 0.24, HOLE.z - STAIR.foot + 0.1, 'wood', OC);
    for (let i = 0; i < count; i += 1) {
      const [y, z] = [base + (i + 1) * rise, STAIR.foot - (i + 0.5) * run];
      stairs.set(box(0, y - 0.025, z, STAIR.x * 2, 0.05, run + 0.04, 'wood', tint(SOI, 0.92 + dice(i) * 0.16)), flight);
      stairs.set(box(0, y - rise / 2 - 0.03, z + run / 2 - 0.02, STAIR.x * 2, rise, 0.025, 'paint', SU), flight);
    }
    for (const side of [-1, 1]) {
      const x = side * (STAIR.x + 0.03);
      box(x, base + H / 2 - 0.06, middle, 0.07, 0.34, long, 'paint', XANH, { rx: slope });
      box(x, base + H / 2 + 0.98, middle, 0.075, 0.055, long, 'wood', OC, { rx: slope });
      for (let i = 0; i <= 20; i += 1) box(x, base + (i / 20) * H + 0.52, STAIR.foot - (i / 20) * (STAIR.foot - STAIR.top), 0.02, 0.98, 0.02, 'paint', XANH_DAM);
      for (const end of [0, 1]) { tube(x, base + end * H + 0.56, end ? STAIR.top : STAIR.foot, 0.1, 1.12, 'wood', OC); ball(x, base + end * H + 1.17, end ? STAIR.top : STAIR.foot, 0.14, 0.14, 0.14, 'paint', DONG); }
    }
    // biển chỉ tầng trên đầu vế thang
    const y = base + 2.78;
    box(0, y, STAIR.foot - 0.1, 1.24, 0.31, 0.04, 'sign', XANH, { layer: board(`Lên ${FLOORS[flight + 1]!.name.toLowerCase()}`) });
    for (const side of [-1, 1]) box(side * 0.5, y + 0.6, STAIR.foot - 0.1, 0.015, 0.92, 0.015, 'paint', XANH_DAM);
  });

  // ---------- chùm đèn buông giữa giếng trời, hai bên cầu thang
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 ? 1 : -1;
    const [x, z] = [side * (1.75 + dice(i * 3) * 0.8), (dice(i * 7 + 2) - 0.5) * 3.6];
    const y = 3 + (i / 12) * 7.4 + dice(i) * 0.4;
    box(x, (y + roof + 0.6) / 2, z, 0.01, roof + 0.6 - y, 0.01, 'paint', XANH_DAM, { casts: false });
    tube(x, y + 0.13, z, 0.07, 0.1, 'paint', DONG, { casts: false });
    ball(x, y, z, 0.2, 0.2, 0.2, 'glow', BONG, { casts: false });
  }

  // ---------- đồ đạc
  const plant = (x: number, y: number, z: number, size: number, pot = GOM) => {
    tube(x, y + 0.137 * size, z, 0.274 * size, 0.274 * size, 'paint', pot);
    for (let leaf = 0; leaf < 9; leaf += 1) {
      const a = (leaf / 9) * Math.PI * 2 + size;
      const lean = 0.25 + (leaf % 3) * 0.24;
      ball(x + Math.cos(a) * lean * 0.36 * size, y + (0.56 + (leaf % 3) * 0.05 - lean * 0.12) * size, z + Math.sin(a) * lean * 0.36 * size, 0.09 * size, 0.62 * size, 0.17 * size, 'paint', leaf % 2 ? LA : LA_NON, { ry: -a, rz: -lean * 1.4 });
    }
  };
  FLOORS.forEach((_, floor) => { for (const [x, z] of [[-7.4, -6.4], [7.4, -6.4], [-7.4, 6.3], [7.4, 6.3]] as const) plant(x, floor * H, z, 1.75 + dice(x * z + floor) * 0.5, floor % 2 ? XANH_DAM : GOM); });
  const rug = (x: number, y: number, z: number, w: number, d: number, color: Vec3, trim: Vec3) => { box(x, y + 0.012, z, w, 0.016, d, 'paint', color); box(x, y + 0.016, z, w - 0.28, 0.02, d - 0.28, 'paint', trim); box(x, y + 0.02, z, w - 0.4, 0.024, d - 0.4, 'paint', color); };
  const stool = (x: number, y: number, z: number, color: Vec3, h = 0.42) => { tube(x, y + h - 0.04, z, 0.36, 0.08, 'paint', color); for (const [sx, sz] of [[-1, -1], [1, -1], [0, 1.2]] as const) box(x + sx * 0.1, y + h / 2 - 0.03, z + sz * 0.1, 0.03, h - 0.06, 0.03, 'wood', SOI); };
  const picture_ = (name: string, x: number, y: number, z: number, ry: number, w = 0.62) => { box(x, y, z, w + 0.08, w * 1.5 + 0.08, 0.03, 'wood', OC, { ry }); box(x + Math.sin(ry) * 0.012, y, z + Math.cos(ry) * 0.012, w, w * 1.5, 0.03, 'picture', SU, { ry, layer: picture(name) }); };

  // tầng 1: quầy thu ngân cạnh cửa
  rug(-4.1, 0, 0.9, 3.4, 2.5, RUOU, hexColor('#c9b48a'));
  rug(4.1, 0, 0.9, 3.4, 2.5, XANH, hexColor('#c9b48a'));
  box(5.4, 0.5, 4.9, 0.7, 1, 2.4, 'paint', XANH);
  for (let i = 0; i < 5; i += 1) box(5.04, 0.5, 4 + i * 0.45, 0.02, 0.8, 0.36, 'paint', tint(XANH, 1.22));
  box(5.4, 1.03, 4.9, 0.86, 0.07, 2.56, 'wood', SOI);
  box(5.5, 1.2, 5.5, 0.3, 0.28, 0.36, 'paint', XANH_DAM);
  box(5.42, 1.46, 5.5, 0.03, 0.26, 0.38, 'paint', XANH_DAM, { rz: 0.25 });
  box(5.402, 1.46, 5.5, 0.012, 0.2, 0.32, 'glow', hexColor('#bfe0d6'), { rz: 0.25, casts: false });
  for (let i = 0; i < 4; i += 1) box(5.45, 1.09 + i * 0.035, 4.2, 0.27, 0.035, 0.4, 'paint', GAY[i + 2]!, { ry: 0.15 * (i % 2 ? 1 : -1) });
  tube(5.3, 1.1, 4.75, 0.1, 0.05, 'paint', DONG);
  ball(5.3, 1.13, 4.75, 0.1, 0.07, 0.1, 'paint', DONG);
  box(5.4, 2.72, 4.9, 1.72, 0.43, 0.05, 'sign', XANH, { ry: -Math.PI / 2, layer: board('Thu ngân') });
  picture_('sen', -1.05, 2.05, -Z + 0.03, 0, 0.9);
  picture_('chim', 0, 2.15, -Z + 0.03, 0, 1);
  picture_('thuyen', 1.1, 2.05, -Z + 0.03, 0, 0.9);
  box(0, 0.24, -5.95, 2.4, 0.14, 0.7, 'wood', SOI);
  box(0, 0.38, -5.95, 2.3, 0.16, 0.64, 'paint', RUOU);
  for (const x of [-1.05, 1.05]) box(x, 0.1, -5.95, 0.08, 0.2, 0.6, 'wood', OC);

  // tầng 2: góc thiếu nhi
  {
    const [cx, cz, y] = [5.6, 0.6, H];
    for (const [size, color, n] of [[3.4, HONG, 0], [2.7, SU, 1], [2.1, TROI, 2], [1.4, SU, 3], [0.8, VANG, 4]] as const) tube(cx, y + 0.012 + n * 0.004, cz, size, 0.02, 'paint', color);
    [[-1.15, -0.9, CAM], [-1.35, 0.55, TROI], [0.2, 1.45, VANG], [1.1, -1.15, LA_NON]].forEach(([dx, dz, color]) => stool(cx + (dx as number), y, cz + (dz as number), color as Vec3, 0.34));
    ball(cx + 1.15, y + 0.24, cz + 0.5, 0.95, 0.56, 0.95, 'paint', HONG);
    ball(cx + 0.95, y + 0.24, cz - 0.35, 0.85, 0.5, 0.85, 'paint', VANG);
    [[0, 0, CAM], [0.22, 0.1, TROI], [0.1, 0.02, VANG], [-0.36, 0.3, LA_NON]].forEach(([dx, dz, color], i) => box(cx + (dx as number), y + (i === 2 ? 0.31 : 0.12), cz + (dz as number), 0.19, 0.19, 0.19, 'paint', color as Vec3, { ry: i * 0.5 }));
    [CAM, TROI, VANG, HONG, LA_NON].forEach((color, i) => { const [lx, lz, ly] = [cx - 1.3 + i * 0.68, cz - 1 + ((i * 1.7) % 2.2), y + 2.75 - (i % 3) * 0.3]; box(lx, (ly + y + H - 0.4) / 2, lz, 0.01, y + H - 0.4 - ly, 0.01, 'paint', XANH_DAM, { casts: false }); ball(lx, ly, lz, 0.44, 0.38, 0.44, 'paint', color, { glow: 0.5, casts: false }); });
    picture_('canh-hoa', X - 0.04, y + 1.95, cz - 1.25, -Math.PI / 2, 0.8);
    picture_('thieu-nhi', X - 0.04, y + 2.05, cz, -Math.PI / 2, 0.9);
    picture_('gio', X - 0.04, y + 1.95, cz + 1.25, -Math.PI / 2, 0.8);
    // bệ ngồi cạnh cửa sổ
    for (const x of [-5, 5]) { box(x, y + 0.24, Z - 0.42, 4, 0.48, 0.62, 'paint', XANH); box(x, y + 0.53, Z - 0.42, 3.9, 0.12, 0.58, 'paint', x < 0 ? VANG : CAM); [-1.4, -0.2, 1.3].forEach((dx, i) => box(x + dx, y + 0.72, Z - 0.26, 0.42, 0.34, 0.14, 'paint', [RUOU, TROI, SU][i]!, { rx: 0.28, ry: 0.1 * (i - 1) })); }
  }

  // tầng 3: góc đọc bên trái, quầy cà phê bên phải, bàn dài cạnh cửa sổ
  {
    const y = H * 2;
    const sofa = (x: number, z: number, ry: number, color: Vec3) => {
      const at = (dx: number, dy: number, dz: number, w: number, h: number, d: number, tone: Vec3, more: Partial<Thing> = {}) => box(x + Math.cos(ry) * dx + Math.sin(ry) * dz, y + dy, z - Math.sin(ry) * dx + Math.cos(ry) * dz, w, h, d, 'paint', tone, { ry, ...more });
      at(0, 0.24, 0, 2, 0.24, 0.8, color);
      for (const side of [-0.48, 0.48]) at(side, 0.42, 0.04, 0.93, 0.16, 0.7, tint(color, 1.16));
      at(0, 0.62, -0.34, 2, 0.62, 0.18, color, { rx: -0.12 });
      for (const side of [-1, 1]) at(side * 1.02, 0.42, 0, 0.18, 0.46, 0.82, color);
      at(-0.62, 0.62, -0.12, 0.42, 0.36, 0.13, VANG, { rx: -0.35 });
      at(0.66, 0.62, -0.12, 0.4, 0.34, 0.13, SU, { rx: -0.35 });
    };
    rug(-5.6, y, 0.4, 3.2, 3.6, XANH, hexColor('#c9b48a'));
    sofa(-5.7, -1.15, 0, RUOU);
    sofa(-5.7, 1.95, Math.PI, tint(XANH, 1.3));
    tube(-5.6, y + 0.4, 0.4, 0.95, 0.05, 'wood', SOI);
    tube(-5.6, y + 0.2, 0.4, 0.12, 0.38, 'wood', OC);
    for (let i = 0; i < 3; i += 1) box(-5.75, y + 0.45 + i * 0.04, 0.45, 0.27, 0.04, 0.38, 'paint', GAY[i]!, { ry: 0.4 - i * 0.3 });
    tube(-5.32, y + 0.47, 0.25, 0.09, 0.09, 'paint', SU);
    tube(-7.3, y + 0.02, 0.4, 0.34, 0.04, 'paint', DONG);
    box(-7.3, y + 0.85, 0.4, 0.025, 1.65, 0.025, 'paint', DONG);
    ball(-7.3, y + 1.7, 0.4, 0.5, 0.36, 0.5, 'paint', VANG, { glow: 0.8, casts: false });
    picture_('nui', -X + 0.04, y + 2.05, -0.9, Math.PI / 2, 0.9);
    picture_('sao', -X + 0.04, y + 2.05, 1.7, Math.PI / 2, 0.9);
    // cà phê
    box(6.55, y + 0.52, 0.4, 0.66, 1.04, 3.4, 'wood', OC);
    box(6.5, y + 1.07, 0.4, 0.84, 0.07, 3.56, 'wood', SOI);
    box(X - 0.2, y + 1.5, 0.4, 0.34, 0.05, 3.2, 'wood', SOI);
    box(X - 0.2, y + 2, 0.4, 0.34, 0.05, 3.2, 'wood', SOI);
    for (let i = 0; i < 11; i += 1) for (const shelf of [1.52, 2.02]) tube(X - 0.2, y + shelf + 0.055, -1 + i * 0.28, 0.1 + dice(i + shelf) * 0.05, 0.1 + dice(i * 3 + shelf) * 0.1, 'paint', [SU, GOM, XANH, VANG][(i + Math.round(shelf)) % 4]!);
    box(6.6, y + 1.36, -0.55, 0.42, 0.42, 0.7, 'paint', hexColor('#c7ccca'));
    box(6.36, y + 1.42, -0.55, 0.1, 0.08, 0.6, 'paint', XANH_DAM);
    for (const z of [-0.72, -0.4]) tube(6.34, y + 1.15, z, 0.09, 0.09, 'paint', SU);
    ball(6.55, y + 1.25, 1.35, 0.5, 0.42, 0.5, 'paint', hexColor('#e7ddc4'), { casts: false });
    [0, 1, 2].forEach((i) => { tube(6.3 + i * 0.13, y + 1.14, 1.02 + i * 0.04, 0.12, 0.05, 'wood', VANG); stool(5.75, y, -0.55 + i * 0.95, [RUOU, XANH, DONG][i]!, 0.68); });
    box(X - 0.05, y + 2.72, 0.4, 1.72, 0.43, 0.05, 'sign', XANH, { ry: -Math.PI / 2, layer: board('Cà phê') });
    // bàn dài
    box(0, y + 0.75, 5.1, 3.8, 0.07, 1, 'wood', SOI);
    for (const x of [-1.75, 1.75]) for (const z of [4.72, 5.48]) box(x, y + 0.36, z, 0.08, 0.72, 0.08, 'wood', OC);
    [-1.2, 0, 1.2].forEach((x, i) => {
      tube(x, y + 0.8, 5.3, 0.16, 0.03, 'paint', DONG);
      box(x, y + 0.95, 5.3, 0.02, 0.3, 0.02, 'paint', DONG);
      box(x, y + 1.12, 5.24, 0.36, 0.09, 0.17, 'paint', LA, { glow: 0.5, casts: false });
      box(x + 0.02, y + 0.795, 4.95, 0.42, 0.02, 0.28, 'paint', SU, { ry: 0.12 * (i - 1) });
      stool(x, y, 4.35, [XANH, RUOU, VANG][i]!, 0.46);
    });
  }

  // ---------- đàn sách bay lượn hai bên cầu thang, trong giếng trời: mỗi con là một cuốn mở, hai trang vỗ như cánh
  const FLOCK = 13;
  const birds = Array.from({ length: FLOCK }, (_, i) => {
    const color = [SU, hexColor('#f7e7c0'), hexColor('#dfeae4'), hexColor('#f3d9cf')][i % 4]!;
    return [-1, 1].map((side) => ({ side, i, wing: box(0, -9, 0, 0.21, 0.012, 0.28, 'paint', color, { casts: false, glow: 0.18 }), cover: box(0, -9, 0, 0.225, 0.008, 0.3, 'paint', [RUOU, XANH, DONG, TROI, CAM][i % 5]!, { casts: false }) }));
  }).flat();
  const animate = (time: number) => {
    for (const { side, i, wing, cover } of birds) {
      const lap = (i / FLOCK + time * 0.013) % 1;
      const a = i * 2.4 + time * (0.22 + dice(i) * 0.08);
      const size = Math.min(1, lap * 12, (1 - lap) * 12);
      const way = i % 2 ? 1 : -1; // bên trái bay ngược chiều với bên phải
      const [turnX, turnZ] = [0.68, 1.75 + Math.sin(time * 0.4 + i) * 0.2];
      const [x, z] = [way * 2.08 + Math.cos(a) * turnX, Math.sin(a) * turnZ * way];
      const heading = Math.atan2(-Math.sin(a) * turnX, Math.cos(a) * turnZ * way);
      const flap = Math.sin(time * 5.2 + i * 1.9) * 0.5 * (0.55 + 0.45 * Math.sin(time * 0.8 + i)) + 0.24;
      const y = 1.9 + lap * 8.6 + Math.sin(time * 1.3 + i) * 0.12;
      for (const [part, drop, wide] of [[wing, 0, 0.21], [cover, -0.012, 0.225]] as const) {
        const half = (wide / 2) * size;
        const out = Math.cos(flap) * half * side;
        Object.assign(part, { x: x + Math.cos(heading) * out, y: y + Math.sin(flap) * half + drop, z: z - Math.sin(heading) * out, ry: heading, rz: flap * side, w: wide * size, d: (part === wing ? 0.28 : 0.3) * size });
      }
    }
  };
  animate(0);
  return { things, floors, stairs, animate };
}
