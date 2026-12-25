import { categoryTone, coverTone } from '@bookhub/shared';
import { measureSpine } from '../components/Spine';
import type { Book } from '../lib/types';
import { boardArt, fontsReady, loadImage, motifPicture, photoCover, plainCover, signArt, spineArt, streetView } from './art';
import { DONG, GAY, LAMPS, OC, SOI, buildHouse } from './house';
import { FLOORS, HALL, STAIR, type Spot, type Step, canStand, wayTo } from './house-plan';
import { calm, runLoop } from './loop';
import { type Vec3, ease, hexColor, nearAngle } from './math';
import { Stage, type Thing } from './stage';

const CASE = { w: 2.5, h: 2.56, d: 0.44 };
const ROWS = [0.12, 0.72, 1.3, 1.88];
const EYE = 1.55;

interface Item {
  book: Book;
  thing: Thing;
  home: { x: number; y: number; z: number; ry: number; rx: number };
  layer: number;
  spot: number;
}

export interface RoomState {
  /** Kệ, bàn hoặc góc đang đứng trước; -1 khi ở giữa sảnh. */
  spot: number;
  floor: number;
  yaw: number;
  x: number;
  z: number;
  /** Đang đi trên đường tới nơi vừa chọn. */
  walking: boolean;
}

export interface RoomHandle {
  goTo(spot: number): void;
  goFloor(floor: number): void;
  take(bookId: string | null): void;
  turn(step: number): void;
  walk(step: number): void;
  stop(): void;
}

/** Nhà sách 3D ba tầng: mỗi thể loại một dãy kệ, sách bán chạy quay bìa ra, sách còn lại xếp gáy; đi bộ và leo cầu thang được. */
export function openRoom(host: HTMLElement, spots: Spot[], on: { take(book: Book | null): void; move(state: RoomState): void }): RoomHandle {
  const canvas = document.createElement('canvas');
  canvas.className = 'absolute inset-0 h-full w-full touch-none';
  host.append(canvas);
  const narrow = host.clientWidth < 700;
  const still = calm();

  // một cuốn có thể nằm ở vài chỗ (kệ của nó, bàn bán chạy) nhưng chỉ giữ một lớp ảnh
  const layers = new Map<string, number>();
  for (const spot of spots) for (const book of spot.books) if (!layers.has(book.id)) layers.set(book.id, layers.size);
  const pictures: string[] = [];
  const boards: string[] = [];
  const house = buildHouse(
    (text) => { const at = boards.indexOf(text); return spots.length + (at >= 0 ? at : boards.push(text) - 1); },
    (name) => { const at = pictures.indexOf(name); return layers.size + (at >= 0 ? at : pictures.push(name) - 1); },
  );

  const light = {
    sun: [0.32, 0.46, 0.84] as Vec3, sunColor: [2.2, 1.85, 1.35] as Vec3, sky: [0.68, 0.69, 0.7] as Vec3, ground: [0.5, 0.46, 0.4] as Vec3, center: [0, HALL.floor * 1.4, 0] as Vec3, reach: 11, soft: 2.4,
    lamps: [] as [number, number, number, number][],
  };
  const stage = new Stage(canvas, light, { books: layers.size, pictures: pictures.length, signs: spots.length + boards.length, cover: [192, 288], spine: [64, 512] });
  const { things } = stage;
  things.push(...house.things);

  // ---------- kệ, bàn và sách
  const items: Item[] = [];
  const spotOf = new Map<Thing, number>();
  spots.forEach((spot, index) => {
    const base = spot.floor * HALL.floor;
    const [cos, sin] = [Math.cos(spot.facing), Math.sin(spot.facing)];
    /** Từ tọa độ của kệ sang tọa độ ngôi nhà. */
    const at = (x: number, y: number, z: number) => ({ x: spot.x + cos * x + sin * z, y: base + y, z: spot.z - sin * x + cos * z });
    const put = (thing: Thing) => { things.push(thing); spotOf.set(thing, index); return thing; };
    const wood = (x: number, y: number, z: number, w: number, h: number, d: number, color = OC, more: Partial<Thing> = {}) => put({ ...at(x, y, z), ry: spot.facing, w, h, d, kind: 'wood', color, ...more });
    const shade = (color: Vec3, by: number) => color.map((value) => value * by) as Vec3;
    const add = (book: Book, home: Item['home'], tall: number, thick: number) => {
      const layer = layers.get(book.id)!;
      const thing: Thing = { ...home, w: tall * 0.667, h: tall, d: thick, kind: 'book', color: hexColor(coverTone(book.title).ground), layer };
      things.push(thing);
      items.push({ book, thing, home, layer, spot: index });
    };
    const measure = (book: Book, front: boolean) => { const { spine, height } = measureSpine(book); return { tall: (height / 268) * 0.46, thick: Math.max(0.055, (spine / 268) * (front ? 0.44 : 0.62)) }; };

    if (spot.kind === 'case') {
      for (const side of [-1, 1]) wood((side * CASE.w) / 2, CASE.h / 2, 0, 0.07, CASE.h, CASE.d);
      wood(0, CASE.h / 2, -CASE.d / 2, CASE.w, CASE.h, 0.03, shade(OC, 0.6));
      wood(0, CASE.h, 0, CASE.w + 0.16, 0.07, CASE.d + 0.06);
      wood(0, 0.05, 0, CASE.w, 0.1, CASE.d);
      for (const y of ROWS) wood(0, y, 0, CASE.w, 0.045, CASE.d);
      put({ ...at(0, CASE.h + 0.27, 0.14), ry: spot.facing, rx: 0.12, w: 1.72, h: 0.43, d: 0.05, kind: 'sign', color: spot.category ? hexColor(categoryTone(spot.category.slug).ground) : DONG, layer: index });
      const upper = Math.min(5, Math.ceil(spot.books.length / 2));
      [spot.books.slice(0, upper), spot.books.slice(upper, upper + 5)].forEach((list, row) => list.forEach((book, i) => {
        const { tall, thick } = measure(book, true);
        add(book, { ...at((i - (list.length - 1) / 2) * (2.28 / Math.max(4, list.length)), ROWS[3 - row]! + 0.025 + tall / 2, 0.06), ry: spot.facing, rx: -0.16 }, tall, thick);
      }));
      const dice = (n: number) => Math.abs(Math.sin(n * 12.9898 + index * 78.233) * 43758.5453) % 1;
      // hàng dưới cùng là ngăn kéo gỗ, tay nắm đồng
      for (let box = 0; box < 4; box += 1) {
        wood((box - 1.5) * 0.6, ROWS[0]! + 0.27, 0.02, 0.57, 0.5, 0.38, SOI);
        put({ ...at((box - 1.5) * 0.6, ROWS[0]! + 0.3, 0.225), ry: spot.facing, w: 0.13, h: 0.025, d: 0.03, kind: 'paint', color: DONG });
      }
      // các cuốn còn lại xếp gáy ở hàng ba; chỗ trống có sách trang trí tối màu, không bấm được
      let x = -CASE.w / 2 + 0.08;
      const end = CASE.w / 2 - 0.08;
      for (const book of spot.books.slice(upper + 5)) {
        const { tall, thick } = measure(book, false);
        if (x + thick > end) break;
        add(book, { ...at(x + thick / 2, ROWS[1]! + 0.025 + tall / 2, CASE.d / 2 - (tall * 0.667) / 2 - 0.05), ry: spot.facing + Math.PI / 2, rx: 0 }, tall, thick);
        x += thick + 0.004;
      }
      for (let n = 0; x < end - 0.1 - dice(4) * 0.4; n += 1) {
        const [thick, tall] = [0.045 + dice(n + 31) * 0.05, 0.36 + dice(n * 3 + 1) * 0.09];
        if (dice(n * 7 + 5) > 0.06) put({ ...at(x + thick / 2, ROWS[1]! + 0.025 + tall / 2, 0.02), ry: spot.facing, w: thick, h: tall, d: 0.29, kind: 'paint', color: GAY[Math.floor(dice(n + 17) * GAY.length)]! });
        x += thick + 0.004;
      }
    } else if (spot.kind === 'table') {
      wood(0, 0.8, 0, 2.3, 0.07, 1.1, SOI);
      for (const side of [-1, 1]) for (const deep of [-1, 1]) wood(side * 1.03, 0.385, deep * 0.44, 0.08, 0.77, 0.08, SOI);
      wood(0, 0.88, -0.16, 2.1, 0.09, 0.3, OC);
      put({ ...at(0, 1.62, -0.42), ry: spot.facing, w: 1.3, h: 0.325, d: 0.04, kind: 'sign', color: DONG, layer: index });
      for (const side of [-0.55, 0.55]) wood(side, 1.15, -0.42, 0.03, 0.75, 0.03, OC);
      spot.books.forEach((book, i) => { const { thick } = measure(book, true); add(book, { ...at((i - (spot.books.length - 1) / 2) * 0.43, i % 2 ? 1.03 : 1.09, i % 2 ? 0.2 : -0.08), ry: spot.facing, rx: -0.42 }, 0.4, thick); });
    }
  });

  // ---------- hình vẽ: biển tên, gáy, bìa tạm, tranh treo và phố ngoài cửa sổ
  const drawSigns = () => {
    spots.forEach((spot, index) => { if (spot.category) signArt(stage, index, spot.name, spot.category.slug); else boardArt(stage, index, spot.name); });
    boards.forEach((text, index) => boardArt(stage, spots.length + index, text));
  };
  drawSigns();
  const firstOf = new Map<number, Item>();
  for (const item of items) if (!firstOf.has(item.layer)) firstOf.set(item.layer, item);
  for (const { book, layer } of firstOf.values()) plainCover(stage, layer, book.title);
  pictures.forEach((name, index) => {
    if (name.startsWith('pho-')) streetView(stage, layers.size + index, index + 1);
    else void motifPicture(stage, layers.size + index, name, 'BookHub').then(() => loop.wake(), () => undefined);
  });

  // ---------- đi lại
  const start = { x: 0, y: EYE, z: HALL.z - 1.7, yaw: 0, pitch: 0.1 };
  const eye = { ...start, z: still ? start.z : HALL.z - 0.5, pitch: still ? start.pitch : -0.12 };
  const goal = { ...start };
  let spot = -1;
  let route: { steps: Step[]; marks: number[]; length: number; at: number; took: number; seconds: number } | null = null;
  let taken: Item | null = null;
  let hovered: Item | null = null;
  let spin = 0;
  let spinGoal = 0;
  let heroOf: Item | null = null;
  let told = '';
  let skip = false;
  const FACE = narrow ? 1.14 : 0.96;
  const floorOf = (y: number) => Math.max(0, Math.min(2, Math.round((y - EYE) / HALL.floor)));

  const seenFloors = new Set<number>();
  /** Bìa của tầng nào chỉ tải khi khách tới tầng đó; tầng còn lại tải dần lúc rảnh. */
  const loadFloor = (floor: number) => {
    if (seenFloors.has(floor)) return;
    seenFloors.add(floor);
    for (const item of firstOf.values()) {
      const place = spots[item.spot]!;
      const front = items.some((other) => other.layer === item.layer && Math.abs(other.home.ry - spots[other.spot]!.facing) < 0.01 && spots[other.spot]!.floor === floor);
      if ((front || (place.floor === floor && item.home.ry === place.facing)) && item.book.cover) void photoCover(stage, item.layer, item.book.cover.replace('/640.', '/320.')).then(() => loop.wake(), () => undefined);
    }
  };

  const loop = runLoop(host, (seconds, now) => {
    let moving = stage.pending;
    const to = (from: number, end: number, speed: number) => {
      const next = still ? end : ease(from, end, speed, seconds);
      if (Math.abs(next - end) > 0.0005) moving = true;
      return next;
    };
    let bob = 0;
    if (route) {
      moving = true;
      route.took += seconds;
      const t = Math.min(1, route.took / route.seconds);
      const smooth = t * t * (3 - 2 * t);
      const reach = smooth * route.length;
      const sample = (distance: number) => {
        const { steps, marks } = route!;
        const i = Math.max(1, marks.findIndex((mark) => mark >= distance));
        const [a, b, from, end] = [steps[i - 1]!, steps[i]!, marks[i - 1]!, marks[i]!];
        const part = Math.min(1, Math.max(0, (distance - from) / (end - from || 1)));
        return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part, z: a.z + (b.z - a.z) * part };
      };
      const [here, ahead] = [sample(Math.min(reach, route.length - 0.001)), sample(Math.min(reach + 1.3, route.length - 0.001))];
      Object.assign(eye, { x: here.x, y: ease(eye.y, here.y + EYE, 12, seconds), z: here.z });
      const [dx, dy, dz] = [ahead.x - here.x, ahead.y - here.y, ahead.z - here.z];
      const flat = Math.hypot(dx, dz);
      // gần tới nơi thì quay người dần về phía kệ
      const arrive = Math.min(1, Math.max(0, (reach - route.length + 2.6) / 2.4));
      const heading = flat > 0.05 ? Math.atan2(-dx, -dz) : goal.yaw;
      const wanted = arrive > 0.35 ? goal.yaw : heading;
      eye.yaw = ease(eye.yaw, nearAngle(eye.yaw, wanted), 3.4, seconds);
      eye.pitch = ease(eye.pitch, arrive > 0.35 ? goal.pitch : Math.max(-0.42, Math.min(0.3, (dy / Math.max(0.4, flat)) * 0.42)), 3, seconds);
      bob = Math.sin(reach * 4.6) * 0.016 * Math.sin(Math.PI * t);
      if (t >= 1) { route = null; goal.yaw = nearAngle(eye.yaw, goal.yaw); }
    } else {
      eye.x = to(eye.x, goal.x, 3.2);
      eye.y = to(eye.y, goal.y, 5);
      eye.z = to(eye.z, goal.z, 3.2);
      eye.yaw = to(eye.yaw, goal.yaw, 4);
      eye.pitch = to(eye.pitch, goal.pitch, 3);
    }
    spin = to(spin, spinGoal, 9);
    const view: Vec3 = [-Math.sin(eye.yaw) * Math.cos(eye.pitch), Math.sin(eye.pitch), -Math.cos(eye.yaw) * Math.cos(eye.pitch)];
    const right: Vec3 = [Math.cos(eye.yaw), 0, -Math.sin(eye.yaw)];
    const from: Vec3 = [eye.x, eye.y + bob, eye.z];
    stage.camera = { eye: from, target: [from[0] + view[0], from[1] + view[1], from[2] + view[2]], fov: FACE };
    // đèn của tầng đang đứng sáng hết, tầng khác tắt dần khi rời đi
    light.lamps = LAMPS.flatMap((list, floor) => { const near = Math.max(0, Math.min(1, 1.25 - Math.abs(eye.y - EYE - floor * HALL.floor) / 3.6)); return near > 0.02 ? list.map(([x, y, z, power]): [number, number, number, number] => [x, y, z, power * near]) : []; }).slice(0, 8);
    for (const item of items) {
      const { thing, home } = item;
      if (item === taken) {
        const away = 1.02;
        const side = narrow ? 0 : -0.24;
        thing.x = to(thing.x, from[0] + view[0] * away + right[0] * side, route ? 9 : 5);
        thing.y = to(thing.y, from[1] + view[1] * away + (narrow ? 0.14 : 0.01), route ? 9 : 5);
        thing.z = to(thing.z, from[2] + view[2] * away + right[2] * side, route ? 9 : 5);
        thing.ry = to(thing.ry!, nearAngle(thing.ry!, eye.yaw + spin + 0.14), 5);
        thing.rx = to(thing.rx!, 0, 5);
        thing.glow = heroOf === item ? 0.34 : 0.29;
      } else {
        thing.glow = 0;
        const lift = item === hovered && !taken ? 0.07 : 0;
        if (!lift && thing.x === home.x && thing.y === home.y && thing.z === home.z && thing.ry === home.ry) continue;
        const { facing } = spots[item.spot]!;
        thing.x = to(thing.x, home.x + Math.sin(facing) * lift, 7);
        thing.y = to(thing.y, home.y + lift * 0.25, 7);
        thing.z = to(thing.z, home.z + Math.cos(facing) * lift, 7);
        thing.ry = to(thing.ry!, nearAngle(thing.ry!, home.ry), 7);
        thing.rx = to(thing.rx!, home.rx, 7);
        if (!lift && Math.hypot(thing.x - home.x, thing.y - home.y, thing.z - home.z) < 0.001 && Math.abs(nearAngle(thing.ry, home.ry) - thing.ry) < 0.001) Object.assign(thing, home);
      }
    }
    if (!still) house.animate(now / 1000);
    // chỉ có đàn sách bay thì vẽ một nửa số khung hình cho đỡ tốn máy
    skip = !moving && !skip;
    if (moving || !skip) stage.draw(now);
    const floor = floorOf(eye.y);
    const key = `${spot}|${floor}|${eye.yaw.toFixed(2)}|${eye.x.toFixed(1)}|${eye.z.toFixed(1)}|${Boolean(route)}`;
    if (key !== told) {
      told = key;
      loadFloor(floor);
      on.move({ spot, floor, yaw: eye.yaw, x: eye.x, z: eye.z, walking: Boolean(route) });
    }
    return moving || !still;
  });

  /** Đi bộ tới một điểm, vòng qua vật chắn và leo cầu thang nếu khác tầng. */
  const travel = (x: number, floor: number, z: number, yaw: number, pitch = -0.03) => {
    const here = { x: eye.x, y: eye.y - EYE, z: eye.z };
    const end = { x, y: floor * HALL.floor, z };
    Object.assign(goal, { x, y: end.y + EYE, z, yaw, pitch });
    loadFloor(floor);
    const inStair = Math.abs(here.y - Math.round(here.y / HALL.floor) * HALL.floor) > 0.2;
    const steps = still || inStair ? [] : wayTo({ ...here, y: Math.round(here.y / HALL.floor) * HALL.floor }, end);
    const marks = [0];
    for (let i = 1; i < steps.length; i += 1) marks.push(marks[i - 1]! + Math.hypot(steps[i]!.x - steps[i - 1]!.x, steps[i]!.y - steps[i - 1]!.y, steps[i]!.z - steps[i - 1]!.z));
    const length = marks.at(-1)!;
    // quãng ngắn thì lướt tới, quãng dài mới bước theo đường
    route = length > 2.2 ? { steps, marks, length, at: 0, took: 0, seconds: Math.max(1.3, Math.min(7.5, 0.7 + length / 4.6)) } : null;
    if (!route) goal.yaw = nearAngle(eye.yaw, yaw);
    loop.wake();
  };
  const goTo = (next: number) => {
    spot = next;
    if (next < 0) {
      const floor = floorOf(eye.y);
      return floor ? goFloor(floor) : travel(start.x, 0, start.z, start.yaw, start.pitch);
    }
    const { x, z, facing, floor, back } = spots[next]!;
    const away = narrow ? back * 1.34 : back;
    travel(x + Math.sin(facing) * away, floor, z + Math.cos(facing) * away, facing, spots[next]!.kind === 'case' ? -0.03 : -0.24);
  };
  const goFloor = (floor: number) => {
    spot = -1;
    // lên tới nơi thì ra góc phía cửa, đứng nhìn chéo qua giếng trời thấy cả tầng
    if (floor) travel(-3, floor, 5.7, -0.4, -0.07);
    else travel(start.x, 0, start.z, start.yaw, start.pitch);
  };
  const take = (item: Item | null) => {
    if (item === taken) return;
    taken = item;
    spin = 0;
    spinGoal = 0;
    heroOf = null;
    if (item?.book.cover) void loadImage(item.book.cover.replace('/320.', '/640.')).then((image) => { if (taken !== item) return; stage.paintHero(image); heroOf = item; loop.wake(); }, () => undefined);
    on.take(item?.book ?? null);
    loop.wake();
  };

  let press: { x: number; y: number; yaw: number; pitch: number; spin: number; moved: boolean } | null = null;
  const local = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };
  const solid = (thing: Thing) => thing !== undefined && thing.kind !== 'glow' && thing.casts !== false;
  const under = (event: PointerEvent) => {
    const hit = stage.pick(...local(event), solid);
    return { item: items.find((item) => item.thing === hit) ?? null, thing: hit, spot: hit ? spotOf.get(hit) : undefined, flight: hit ? house.stairs.get(hit) : undefined, floor: Boolean(hit && house.floors.has(hit)) };
  };
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    press = { x: event.clientX, y: event.clientY, yaw: goal.yaw, pitch: goal.pitch, spin: spinGoal, moved: false };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (press) {
      const [dx, dy] = [event.clientX - press.x, event.clientY - press.y];
      if (Math.hypot(dx, dy) > 6 && !press.moved) { press.moved = true; if (!route) Object.assign(press, { yaw: goal.yaw, pitch: goal.pitch }); }
      if (!press.moved) return;
      if (taken) spinGoal = press.spin + dx * 0.012;
      else if (!route) {
        goal.yaw = press.yaw + dx * 0.0042;
        goal.pitch = Math.max(-0.7, Math.min(0.9, press.pitch + dy * 0.003));
      }
      canvas.style.cursor = 'grabbing';
    } else if (event.pointerType === 'mouse') {
      const over = under(event);
      hovered = over.item;
      canvas.style.cursor = over.item || over.spot !== undefined || over.flight !== undefined || over.floor ? 'pointer' : 'grab';
      canvas.title = over.item && over.item !== taken ? `${over.item.book.title}, ${over.item.book.author}` : over.flight !== undefined ? `Đi cầu thang tới ${FLOORS[floorOf(eye.y) > over.flight ? over.flight : over.flight + 1]!.name.toLowerCase()}` : '';
    }
    loop.wake();
  });
  const release = (event: PointerEvent) => {
    const was = press;
    press = null;
    // đang đi giữa đường thì bỏ qua, gần tới nơi thì nhận luôn cú bấm
    if (!was || was.moved || (route && route.took < route.seconds * 0.6)) return;
    const over = under(event);
    if (taken) {
      if (over.item !== taken) take(null);
      return;
    }
    if (over.item) {
      // đứng xa thì bước lại gần kệ trước, đứng gần thì lấy sách xuống
      if (spot !== over.item.spot) goTo(over.item.spot);
      take(over.item);
    } else if (over.spot !== undefined) goTo(over.spot);
    else if (over.flight !== undefined) goFloor(floorOf(eye.y) > over.flight ? over.flight : over.flight + 1);
    else if (over.floor) {
      const floor = floorOf(eye.y);
      const point = stage.onPlane(...local(event), floor * HALL.floor);
      if (point && canStand(floor, ...point)) { spot = -1; travel(point[0], floor, point[1], eye.yaw, 0); }
    }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', () => (press = null));

  void fontsReady().then(() => {
    drawSigns();
    for (const { book, layer, thing } of firstOf.values()) spineArt(stage, layer, book.title, thing.d, thing.h);
    loop.wake();
  });
  const idle = [1, 2].map((floor) => setTimeout(() => loadFloor(floor), 2_500 + floor * 1_500));

  return {
    goTo,
    goFloor,
    take: (id) => {
      const item = id ? (items.find((entry) => entry.book.id === id && entry.spot === spot) ?? items.find((entry) => entry.book.id === id) ?? null) : null;
      if (item && item.spot !== spot) goTo(item.spot);
      take(item);
    },
    turn: (step) => {
      if (route) return;
      goal.yaw += step;
      loop.wake();
    },
    walk: (step) => {
      if (route) return;
      const floor = floorOf(eye.y);
      const [x, z] = [goal.x - Math.sin(goal.yaw) * step, goal.z - Math.cos(goal.yaw) * step];
      // bước thẳng vào chân hoặc đầu cầu thang thì đi luôn sang tầng kia
      if (Math.abs(x) < STAIR.x + 0.2 && floor < 2 && goal.z > STAIR.foot && z < STAIR.foot + 0.55) return goFloor(floor + 1);
      if (Math.abs(x) < STAIR.x + 0.2 && floor > 0 && goal.z < STAIR.top && z > STAIR.top - 0.35) return goFloor(floor - 1);
      if (canStand(floor, x, z)) Object.assign(goal, { x, z });
      else if (canStand(floor, x, goal.z)) goal.x = x;
      else if (canStand(floor, goal.x, z)) goal.z = z;
      spot = -1;
      loop.wake();
    },
    stop: () => {
      idle.forEach(clearTimeout);
      loop.stop();
      stage.dispose();
      canvas.remove();
    },
  };
}
