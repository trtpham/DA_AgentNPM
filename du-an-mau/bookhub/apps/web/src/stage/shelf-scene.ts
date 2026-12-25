import { coverTone } from '@bookhub/shared';
import { measureSpine } from '../components/Spine';
import type { ShelfBook } from '../lib/types';
import { fontsReady, photoCover, plainCover, spineArt } from './art';
import { calm, runLoop } from './loop';
import { ease, hexColor, nearAngle } from './math';
import { Stage, type Thing } from './stage';

const TUONG = hexColor('#4b6d62');
const GO = hexColor('#a37a54');
const DONG = hexColor('#96733a');
const GOM = hexColor('#a25d40');
const LA = hexColor('#3b7350');
const SU = hexColor('#f1ede2');

interface Item {
  thing: Thing;
  thick: number;
  tall: number;
  wide: number;
  release: number;
}

export interface ShelfHandle {
  choose(index: number): void;
  stop(): void;
}

/** Kệ sách ở trang chủ: các cuốn rơi xuống kệ, bấm gáy nào thì cuốn đó bước ra và xoay bìa về phía khách. `frame` là vùng dành cho sách; mép dưới của nó là mặt kệ. */
export function openShelf(host: HTMLElement, frame: HTMLElement, books: ShelfBook[], first: number, onChoose: (index: number) => void): ShelfHandle {
  const canvas = document.createElement('canvas');
  canvas.className = 'absolute inset-0 h-full w-full touch-pan-y';
  host.append(canvas);
  const stage = new Stage(
    canvas,
    { sun: [-0.5, 0.72, 0.8], sunColor: [1.25, 1.06, 0.78], sky: [0.56, 0.58, 0.6], ground: [0.36, 0.33, 0.28], center: [0, 0.7, 0], reach: 4.4, soft: 5, lamps: [[2.75, 1.05, 0.5, 0.55]] },
    { books: books.length, cover: [400, 600] },
  );
  const still = calm();
  let chosen = first;
  let hovered = -1;
  let turn = 0;
  let turnGoal = 0;
  let pan = 0;
  let sway = 0;
  let swaySpeed = 0.9;
  let pointer = { x: 0, y: 0 };
  let look = { x: 0, y: 0 };
  const opened = performance.now();

  stage.things.push(
    { x: 0, y: 1, z: -0.75, w: 30, h: 14, d: 0.1, kind: 'wall', color: TUONG },
    { x: 0, y: -0.05, z: 0, w: 30, h: 0.1, d: 1.24, kind: 'wood', color: GO },
    // khung cửa sổ ở ngoài khung hình, chỉ để nắng hắt thành ô lên tường và sách
    ...[[-6.3, 3.6, 6, 9], [4.7, 3.6, 6, 9], [-0.8, 6.6, 6, 3], [-0.8, 0.2, 6, 2.6]].map(([x, y, w, h]): Thing => ({ x: x!, y: y!, z: 2.7, w: w!, h: h!, d: 0.06, kind: 'paint', color: SU, seen: false })),
    ...[-1.95, -0.8, 0.35].map((x): Thing => ({ x, y: 3.6, z: 2.7, w: 0.09, h: 6, d: 0.06, kind: 'paint', color: SU, seen: false })),
    ...[2.4, 3.3, 4.2].map((y): Thing => ({ x: -0.8, y, z: 2.7, w: 6, h: 0.08, d: 0.06, kind: 'paint', color: SU, seen: false })),
  );

  const items: Item[] = books.map((book, index) => {
    const { spine, height } = measureSpine(book);
    const tall = height / 268;
    const thick = spine / 268;
    const wide = tall * 0.667;
    const thing: Thing = { x: 0, y: tall / 2 + (still ? 0 : 1.7), z: 0.32 - wide / 2, ry: Math.PI / 2, rz: still ? 0 : (index % 2 ? 0.16 : -0.12), w: wide, h: tall, d: thick, kind: 'book', color: hexColor(coverTone(book.title).ground), layer: index };
    stage.things.push(thing);
    plainCover(stage, index, book.title);
    return { thing, thick, tall, wide, release: still ? 0 : 120 + index * 42 };
  });
  const width = items.reduce((sum, item) => sum + item.thick + 0.008, 0);
  const room = Math.max(...items.map((item) => item.wide)) + 0.16;
  const edge = (width + room) / 2;

  // đồ bày hai đầu kệ
  const flat = (x: number, y: number, z: number, ry: number, title: string, thick: number): Thing => ({ x, y, z, ry, rx: -Math.PI / 2, w: 0.44, h: 0.64, d: thick, kind: 'paint', color: hexColor(coverTone(title).ground) });
  stage.things.push(
    flat(-edge - 0.42, 0.05, 0.05, 0.25, 'Số đỏ', 0.1),
    flat(-edge - 0.4, 0.14, 0.05, -0.12, 'Mắt biếc', 0.08),
    { shape: 'tube', x: -edge - 0.4, y: 0.19, z: 0.08, w: 0.32, h: 0.02, d: 0.32, kind: 'paint', color: SU },
    { shape: 'tube', x: -edge - 0.4, y: 0.28, z: 0.08, w: 0.2, h: 0.17, d: 0.2, kind: 'paint', color: SU },
    { shape: 'tube', x: -edge - 0.4, y: 0.285, z: 0.08, w: 0.204, h: 0.05, d: 0.204, kind: 'paint', color: hexColor('#2f5f5a') },
    { shape: 'tube', x: -edge - 0.4, y: 0.364, z: 0.08, w: 0.17, h: 0.006, d: 0.17, kind: 'paint', color: hexColor('#7a3d12') },
    { shape: 'tube', x: edge + 0.4, y: 0.16, z: 0, w: 0.34, h: 0.32, d: 0.34, kind: 'paint', color: GOM },
    { shape: 'tube', x: edge + 0.4, y: 0.31, z: 0, w: 0.38, h: 0.06, d: 0.38, kind: 'paint', color: GOM },
  );
  for (let leaf = 0; leaf < 9; leaf += 1) {
    const a = (leaf / 9) * Math.PI * 2;
    const lean = 0.25 + (leaf % 3) * 0.24;
    stage.things.push({ shape: 'ball', x: edge + 0.4 + Math.cos(a) * lean * 0.36, y: 0.62 + (leaf % 3) * 0.05 - lean * 0.12, z: Math.sin(a) * lean * 0.36, ry: -a, rz: -lean * 1.4, w: 0.09, h: 0.62, d: 0.17, kind: 'paint', color: leaf % 2 ? LA : hexColor('#568a5c') });
  }
  // đèn thả chao đồng, đung đưa mỗi khi khách rút sách
  const lantern: Thing[] = [
    { x: 0, y: 0, z: 0, w: 0.01, h: 1.4, d: 0.01, kind: 'paint', color: hexColor('#2a2a28') },
    { shape: 'tube', x: 0, y: 0, z: 0, w: 0.09, h: 0.13, d: 0.09, kind: 'paint', color: DONG },
    { shape: 'ball', x: 0, y: 0, z: 0, w: 0.46, h: 0.3, d: 0.46, kind: 'paint', color: DONG },
    { shape: 'ball', x: 0, y: 0, z: 0, w: 0.2, h: 0.2, d: 0.2, kind: 'glow', color: hexColor('#fff3d0'), casts: false },
    { shape: 'tube', x: 0, y: 0, z: 0, w: 0.47, h: 0.025, d: 0.47, kind: 'paint', color: DONG },
  ];
  const drops = [0.45, 1.2, 1.33, 1.42, 1.34];
  stage.things.push(...lantern);

  const place = () => {
    let left = -(width + room) / 2;
    return items.map((item, index) => {
      const open = index === chosen;
      const span = open ? room + item.thick : item.thick + 0.008;
      const center = left + span / 2;
      left += span;
      return center;
    });
  };

  place().forEach((center, index) => (items[index]!.thing.x = center));

  const loop = runLoop(host, (seconds, now) => {
    // số điểm ảnh cho một đơn vị cảnh: vừa cả kệ theo bề ngang, nhưng sách không nhỏ quá trên màn hình hẹp
    const area = frame.getBoundingClientRect();
    const box = host.getBoundingClientRect();
    const whole = width + room + 1.75;
    const unit = Math.max(box.width / whole, area.height / 1.32);
    const over = Math.max(0, whole - box.width / unit);
    const centers = place();
    const goalPan = over ? Math.max(-over / 2, Math.min(over / 2, centers[chosen] ?? 0)) : 0;
    let moving = stage.pending;
    const to = (from: number, goal: number, speed: number) => {
      const next = still ? goal : ease(from, goal, speed, seconds);
      if (Math.abs(next - goal) > 0.0004) moving = true;
      return next;
    };
    pan = to(pan, goalPan, 5);
    look = { x: to(look.x, pointer.x, 4), y: to(look.y, pointer.y, 4) };
    turn = to(turn, turnGoal, 9);
    items.forEach((item, index) => {
      const { thing } = item;
      if (now - opened < item.release) {
        moving = true;
        return;
      }
      const open = index === chosen;
      const raised = index === hovered && !open;
      thing.x = to(thing.x, centers[index]!, 8);
      thing.y = to(thing.y, item.tall / 2 + (open ? 0.075 : 0), 9);
      thing.z = to(thing.z, open ? 0.62 : 0.32 - item.wide / 2 + (raised ? 0.13 : 0), open ? 10 : 6);
      thing.ry = to(thing.ry!, open ? turn + look.x * 0.2 : nearAngle(thing.ry!, Math.PI / 2), open ? 6 : 8);
      thing.rx = to(thing.rx ?? 0, open ? -look.y * 0.1 : raised ? 0.05 : 0, 7);
      thing.rz = to(thing.rz ?? 0, 0, 7);
    });
    if (!still) {
      swaySpeed += (-sway * 14 - swaySpeed * 0.7) * seconds;
      sway += swaySpeed * seconds;
      if (Math.abs(sway) > 0.002 || Math.abs(swaySpeed) > 0.004) moving = true;
    }
    const hang = { x: edge + 0.4, y: 2.5, z: -0.15 };
    lantern.forEach((part, index) => {
      part.x = hang.x + Math.sin(sway) * drops[index]!;
      part.y = hang.y - Math.cos(sway) * drops[index]!;
      part.z = hang.z;
      part.rz = sway;
    });
    const distance = 7;
    const tallView = box.height / unit;
    const level = (area.bottom - box.top - box.height / 2) / unit - 0.03;
    stage.camera = { eye: [pan + look.x * 0.5, level + 0.5 + look.y * 0.2, distance], target: [pan, level, 0], fov: 2 * Math.atan(tallView / 2 / distance) };
    stage.draw(now);
    return moving;
  });

  const index = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    const hit = stage.pick(x - box.left, y - box.top, (thing) => thing.kind === 'book');
    return hit ? items.findIndex((item) => item.thing === hit) : -1;
  };
  let press: { x: number; y: number; from: number; onBook: boolean; moved: boolean } | null = null;
  const onDown = (event: PointerEvent) => {
    press = { x: event.clientX, y: event.clientY, from: turnGoal, onBook: index(event.clientX, event.clientY) === chosen, moved: false };
  };
  const onMove = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    pointer = { x: ((event.clientX - box.left) / box.width) * 2 - 1, y: ((event.clientY - box.top) / box.height) * 2 - 1 };
    if (press) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) press.moved = true;
      if (press.onBook && press.moved) {
        canvas.setPointerCapture(event.pointerId);
        turnGoal = press.from + (event.clientX - press.x) * 0.011;
      }
    } else if (event.pointerType === 'mouse') {
      hovered = index(event.clientX, event.clientY);
      canvas.style.cursor = hovered < 0 ? '' : hovered === chosen ? 'grab' : 'pointer';
      canvas.title = hovered < 0 ? '' : `${books[hovered]!.title}, ${books[hovered]!.author}`;
    }
    loop.wake();
  };
  const onUp = (event: PointerEvent) => {
    const was = press;
    press = null;
    if (was && !was.moved) {
      const hit = index(event.clientX, event.clientY);
      if (hit >= 0 && hit !== chosen) onChoose(hit);
    }
  };
  const onLeave = () => {
    pointer = { x: 0, y: 0 };
    hovered = -1;
    loop.wake();
  };
  canvas.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', () => (press = null));

  const refresh = () => loop.wake();
  void fontsReady().then(() => {
    books.forEach((book, layer) => spineArt(stage, layer, book.title, items[layer]!.thick, items[layer]!.tall));
    refresh();
  });
  const sharpen = (layer: number) => {
    const { cover } = books[layer]!;
    if (cover) void photoCover(stage, layer, cover.replace('/320.', '/640.')).then(refresh, () => undefined);
  };
  sharpen(first);
  // các bìa còn lại tải sau khi kệ đã xếp xong
  const later = setTimeout(() => books.forEach((book, layer) => layer !== chosen && book.cover && void photoCover(stage, layer, book.cover).then(refresh, () => undefined)), 900);

  return {
    choose(next) {
      if (next === chosen) return;
      chosen = next;
      turn = Math.PI / 2;
      turnGoal = 0;
      swaySpeed += next % 2 ? 0.55 : -0.55;
      sharpen(next);
      refresh();
    },
    stop() {
      clearTimeout(later);
      loop.stop();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      stage.dispose();
      canvas.remove();
    },
  };
}
