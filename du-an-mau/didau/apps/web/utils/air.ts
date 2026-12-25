import { plain, sceneFor } from '@didau/rules';

/** Thứ bay trong không khí của từng nơi, vẽ bằng canvas đè lên bìa. Con trỏ lướt qua thì chúng dạt đi. */
type Kind = 'petal' | 'lantern' | 'firefly' | 'spark' | 'spray' | 'sand' | 'glint' | 'meteor';
type Air = [kind: Kind, count: number, colors: string[]];

const AIR: Record<string, Air[]> = {
  hagiang: [['petal', 46, ['#f7b2cb', '#f38cb1', '#ffe0ea']]], sapa: [['petal', 26, ['#ffd76a', '#f2b233', '#fff0b8']]], halong: [['glint', 26, ['#ffffff']]], ninhbinh: [['petal', 20, ['#ffd3e2', '#ffffff']], ['glint', 14, ['#ffffff']]],
  taxua: [['petal', 46, ['#ffffff', '#fff1f4', '#ffe3ea']]], bangioc: [['spray', 60, ['#ffffff']]], hoian: [['lantern', 22, ['#ffb14a', '#ff8a5c', '#ffd36e']]], phongnha: [['firefly', 26, ['#fff3b0']], ['glint', 10, ['#fff3cf']]],
  lyson: [['glint', 12, ['#ffe9b0']], ['petal', 18, ['#e9ddff', '#ffffff']]], gandadia: [['spray', 54, ['#ffffff']]], phanrang: [['sand', 44, ['#ffe2ad', '#ffd08a']]], dalat: [['petal', 40, ['#ffb7cf', '#ff9dbd', '#ffe2ec']]],
  yokdon: [['spark', 30, ['#ffd08a', '#ffb052']]], mangden: [['spark', 24, ['#ffb14a', '#ff8a3c']], ['firefly', 18, ['#d9ff9e']]], cairang: [['petal', 28, ['#ffe04d', '#ffcf1f']]], datmui: [['petal', 18, ['#cfe8a0', '#f3d06a']], ['glint', 14, ['#ffffff']]],
  phuquoc: [['glint', 34, ['#ffffff']]], condao: [['firefly', 20, ['#bfeaff', '#fff3b0']], ['meteor', 2, ['#ffffff']]], baden: [['petal', 30, ['#ffc4d3', '#ffe9ef']]],
};
export const airOf = (slug: string): Air[] => AIR[sceneFor(plain(slug))] ?? [];

interface Bit { kind: Kind; color: string; x: number; y: number; depth: number; size: number; phase: number; pace: number; vx: number; vy: number; life: number }

/** Vẽ sẵn một đốm sáng hoặc một chiếc đèn, mỗi khung hình chỉ việc dán lại. */
function sprite(kind: Kind, color: string): HTMLCanvasElement {
  const art = document.createElement('canvas');
  art.width = 96;
  art.height = 96;
  const pen = art.getContext('2d')!;
  const glow = pen.createRadialGradient(48, 48, 0, 48, 48, 48);
  glow.addColorStop(0, `${color}${kind === 'lantern' ? '88' : 'ff'}`);
  glow.addColorStop(kind === 'lantern' ? 0.45 : 0.16, `${color}${kind === 'lantern' ? '44' : 'aa'}`);
  glow.addColorStop(1, `${color}00`);
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 96, 96);
  if (kind === 'lantern') {
    const body = pen.createLinearGradient(0, 28, 0, 68);
    body.addColorStop(0, '#d9562b');
    body.addColorStop(0.55, color);
    body.addColorStop(1, '#fff6d5');
    pen.fillStyle = body;
    pen.beginPath();
    pen.moveTo(36, 34);
    pen.quadraticCurveTo(48, 24, 60, 34);
    pen.lineTo(57, 66);
    pen.quadraticCurveTo(48, 70, 39, 66);
    pen.closePath();
    pen.fill();
  }
  return art;
}

export interface AirSky { run(on: boolean): void; stop(): void }

export function createAir(canvas: HTMLCanvasElement, slug: string): AirSky {
  const pen = canvas.getContext('2d')!;
  const sprites = new Map<string, HTMLCanvasElement>();
  const bits: Bit[] = [];
  const wind = { x: -999, y: -999, push: 0 };
  let [w, h] = [1, 1];
  let frame = 0;
  let last = 0;
  let on = false;

  const place = (bit: Bit, fresh: boolean) => {
    bit.life = 0;
    bit.vx = 0;
    bit.vy = 0;
    bit.x = Math.random() * w;
    if (bit.kind === 'glint') bit.y = h * (0.6 + Math.random() * 0.3);
    else if (bit.kind === 'firefly') bit.y = h * (0.45 + Math.random() * 0.5);
    else if (bit.kind === 'spray') [bit.x, bit.y] = [w * (0.28 + Math.random() * 0.44), h * (0.55 + Math.random() * 0.35)];
    else if (bit.kind === 'meteor') [bit.x, bit.y, bit.life] = [w * (0.35 + Math.random() * 0.6), h * Math.random() * 0.25, -2 - Math.random() * 9];
    else if (bit.kind === 'sand') bit.y = h * (0.55 + Math.random() * 0.42);
    else if (bit.kind === 'petal') bit.y = fresh ? Math.random() * h : -20;
    else bit.y = fresh ? h * (0.2 + Math.random() * 0.8) : h + 40;
  };
  const fit = () => {
    const box = canvas.getBoundingClientRect();
    const dense = Math.min(window.devicePixelRatio || 1, 1.5);
    [w, h] = [box.width || 1, box.height || 1];
    canvas.width = Math.round(w * dense);
    canvas.height = Math.round(h * dense);
    pen.setTransform(dense, 0, 0, dense, 0, 0);
  };
  fit();
  // màn hình hẹp thì thả thưa hơn cho đỡ rối
  const share = Math.min(1, 0.4 + w / 2_400);
  for (const [kind, count, colors] of airOf(slug)) {
    for (let i = 0; i < Math.ceil(count * share); i++) {
      const depth = 0.45 + Math.random() * 0.95;
      const bit: Bit = { kind, color: colors[i % colors.length]!, x: 0, y: 0, depth, size: (4 + Math.random() * 5) * depth, phase: Math.random() * 6.283, pace: 0.7 + Math.random() * 0.7, vx: 0, vy: 0, life: 0 };
      place(bit, true);
      bits.push(bit);
    }
    for (const color of colors) sprites.set(kind + color, sprite(kind, color));
  }
  bits.sort((a, b) => a.depth - b.depth);

  const paste = (bit: Bit, size: number, alpha: number) => {
    pen.globalAlpha = Math.max(0, Math.min(1, alpha));
    pen.drawImage(sprites.get(bit.kind + bit.color)!, bit.x - size / 2, bit.y - size / 2, size, size);
  };
  const DRAW: Record<Kind, (bit: Bit, dt: number, t: number) => void> = {
    petal(bit, dt, t) {
      bit.x += (18 + Math.sin(t * 0.9 * bit.pace + bit.phase) * 34) * bit.depth * dt;
      bit.y += (26 + 12 * bit.pace) * bit.depth * dt;
      const turn = t * 1.7 * bit.pace + bit.phase;
      pen.save();
      pen.translate(bit.x, bit.y);
      pen.rotate(turn * 0.7);
      pen.scale(1, 0.35 + Math.abs(Math.cos(turn)) * 0.65);
      pen.globalAlpha = 0.55 + bit.depth * 0.32;
      pen.fillStyle = bit.color;
      pen.beginPath();
      pen.moveTo(-bit.size, 0);
      pen.quadraticCurveTo(-bit.size * 0.2, -bit.size * 0.95, bit.size, -bit.size * 0.12);
      pen.quadraticCurveTo(bit.size * 0.1, bit.size * 0.9, -bit.size, 0);
      pen.fill();
      pen.restore();
      if (bit.y > h + 20 || bit.x > w + 30) place(bit, false);
    },
    lantern(bit, dt, t) {
      bit.y -= (13 + 9 * bit.pace) * bit.depth * dt;
      bit.x += Math.sin(t * 0.5 * bit.pace + bit.phase) * 9 * dt;
      paste(bit, 62 * bit.depth, (0.86 + Math.sin(t * 5 * bit.pace + bit.phase) * 0.1) * Math.min(1, bit.y / (h * 0.22)));
      if (bit.y < -30) place(bit, false);
    },
    firefly(bit, dt, t) {
      bit.x += Math.sin(t * 0.7 * bit.pace + bit.phase) * 26 * dt;
      bit.y += Math.cos(t * 0.9 * bit.pace + bit.phase * 2) * 20 * dt;
      paste(bit, 20 * bit.depth, 0.5 + Math.sin(t * 1.9 * bit.pace + bit.phase) * 0.5);
    },
    spark(bit, dt, t) {
      bit.y -= (34 + 40 * bit.pace) * bit.depth * dt;
      bit.x += Math.sin(t * 2.2 * bit.pace + bit.phase) * 24 * dt;
      paste(bit, 13 * bit.depth, (0.6 + Math.sin(t * 9 + bit.phase) * 0.3) * Math.min(1, bit.y / (h * 0.55)));
      if (bit.y < h * 0.1) place(bit, false);
    },
    spray(bit, dt, t) {
      bit.life += dt * 0.32 * bit.pace;
      bit.y -= 24 * bit.depth * dt;
      bit.x += Math.sin(t * 0.8 + bit.phase) * 16 * dt;
      paste(bit, 16 * bit.depth * (1 + bit.life * 1.6), Math.sin(Math.min(1, bit.life) * Math.PI) * 0.5);
      if (bit.life >= 1) place(bit, false);
    },
    sand(bit, dt, t) {
      bit.x += (190 + 150 * bit.pace) * bit.depth * dt;
      bit.y += Math.sin(t * 2 * bit.pace + bit.phase) * 14 * dt;
      pen.globalAlpha = 0.14 + 0.2 * bit.depth;
      pen.strokeStyle = bit.color;
      pen.lineWidth = 1.2 * bit.depth;
      pen.beginPath();
      pen.moveTo(bit.x, bit.y);
      pen.lineTo(bit.x - 46 * bit.depth, bit.y + 2);
      pen.stroke();
      if (bit.x > w + 60) [bit.x, bit.y] = [-20, h * (0.55 + Math.random() * 0.42)];
    },
    glint(bit, _dt, t) {
      const shine = Math.sin(t * 1.3 * bit.pace + bit.phase);
      if (shine < 0.1) return;
      const r = 9 * bit.depth * shine;
      pen.globalAlpha = shine * 0.9;
      pen.fillStyle = bit.color;
      pen.beginPath();
      pen.moveTo(bit.x - r * 1.5, bit.y);
      pen.quadraticCurveTo(bit.x, bit.y, bit.x, bit.y - r);
      pen.quadraticCurveTo(bit.x, bit.y, bit.x + r * 1.5, bit.y);
      pen.quadraticCurveTo(bit.x, bit.y, bit.x, bit.y + r);
      pen.quadraticCurveTo(bit.x, bit.y, bit.x - r * 1.5, bit.y);
      pen.fill();
    },
    meteor(bit, dt) {
      bit.life += dt;
      if (bit.life < 0) return;
      bit.x -= 620 * dt;
      bit.y += 260 * dt;
      const trail = pen.createLinearGradient(bit.x, bit.y, bit.x + 150, bit.y - 63);
      trail.addColorStop(0, '#ffffff');
      trail.addColorStop(1, 'rgb(255 255 255 / 0)');
      pen.globalAlpha = Math.max(0, 1 - bit.life / 0.9);
      pen.strokeStyle = trail;
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(bit.x, bit.y);
      pen.lineTo(bit.x + 150, bit.y - 63);
      pen.stroke();
      if (bit.life > 0.9) place(bit, false);
    },
  };

  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1_000);
    last = now;
    pen.clearRect(0, 0, w, h);
    for (const bit of bits) {
      const [dx, dy] = [bit.x - wind.x, bit.y - wind.y];
      const near = Math.hypot(dx, dy);
      if (near < 130 && wind.push > 0.02 && bit.kind !== 'glint' && bit.kind !== 'meteor') {
        const force = (1 - near / 130) * wind.push * 900 * dt;
        bit.vx += (dx / (near || 1)) * force;
        bit.vy += (dy / (near || 1)) * force;
      }
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vx *= 1 - 1.8 * dt;
      bit.vy *= 1 - 1.8 * dt;
      DRAW[bit.kind](bit, dt, now / 1_000);
    }
    pen.globalAlpha = 1;
    wind.push *= 1 - 3 * dt;
    if (on) frame = requestAnimationFrame(step);
  };
  const blow = (event: PointerEvent) => {
    if (!on || event.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    [wind.x, wind.y] = [event.clientX - box.left, event.clientY - box.top];
    wind.push = Math.min(1, wind.push + Math.hypot(event.movementX, event.movementY) / 60);
  };
  window.addEventListener('pointermove', blow, { passive: true });
  const watcher = new ResizeObserver(fit);
  watcher.observe(canvas);

  return {
    run(next) {
      if (next === on) return;
      on = next;
      cancelAnimationFrame(frame);
      if (on) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
    stop() {
      on = false;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener('pointermove', blow);
    },
  };
}
