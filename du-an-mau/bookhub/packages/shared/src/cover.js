import { PICKS } from './cover-picks.js';

/**
 * Hình bìa vẽ bằng công thức: cùng tên sách và thể loại thì luôn ra cùng một bìa.
 * Worker dùng để tạo ảnh JPEG, web dùng để tô gáy sách và ô thể loại.
 * Ba mươi bộ màu, hơn ba mươi cảnh vẽ; sách mẫu được chọn cảnh theo nội dung, xem cover-picks.js.
 */
const PALETTES = {
  // nền, hai màu hình, màu chữ
  'cham-dem': ['#1d2f4f', '#e3b04b', '#7fa3b5', '#f4ecdc'],
  gach: ['#a8432f', '#f0c98b', '#5c1f1a', '#fbeee0'],
  reu: ['#4c5b3c', '#d9c27a', '#a9b98a', '#f3eedd'],
  ngoc: ['#1f5c5a', '#f0b67f', '#8fc4b7', '#eef4ee'],
  man: ['#4b2a45', '#e58f79', '#b98bb0', '#f7e9ea'],
  cat: ['#e2cfae', '#8a4b32', '#4f6f6a', '#2b2722'],
  suong: ['#c9d5d8', '#35566b', '#e08a5b', '#1f2a33'],
  nghe: ['#d99a2b', '#7a2e1f', '#f6e3b4', '#2d1c12'],
  'san-ho': ['#e07f66', '#35324f', '#f7d6bf', '#2a1d27'],
  khoi: ['#9db1be', '#24384a', '#f2e2c4', '#13222d'],
  than: ['#25272b', '#d8563c', '#8d9499', '#efece6'],
  'oai-huong': ['#a9a3cb', '#3a3560', '#f3d38c', '#1d1936'],
  'bac-ha': ['#a9cdb9', '#1f4c43', '#f0955e', '#17322c'],
  phan: ['#ecc6c0', '#8c2f45', '#5a7f7a', '#3a1520'],
  'ca-phe': ['#4a3328', '#d8a55e', '#a5725a', '#f5e8d8'],
  non: ['#a3b86c', '#2f4a2c', '#f6eecf', '#1c2b18'],
  bien: ['#1c647f', '#f4d58a', '#a8d8dd', '#f3fbfb'],
  'tim-than': ['#2c2a4a', '#e6a4b4', '#7d7bb3', '#f4f0fa'],
  rom: ['#efd98f', '#3f6b5c', '#c8553d', '#2c2a1c'],
  da: ['#b4b8b1', '#2e3532', '#b5583c', '#1b201d'],
  ruou: ['#6d1f2e', '#e9b872', '#b96a6f', '#fbeadf'],
  oliu: ['#6b642d', '#f3e3ab', '#33351a', '#fffbe6'],
  thep: ['#34495c', '#f08a4b', '#9fb6c4', '#f2f5f7'],
  'dat-nung': ['#cd7a4f', '#2f3f3c', '#f5d9b0', '#1f1612'],
  kem: ['#f1e9da', '#1f5c5a', '#d8563c', '#25272b'],
  chieu: ['#f0a868', '#5b3b6b', '#fbe3c0', '#2f1b3a'],
  lam: ['#5bb0a8', '#0f3f45', '#fbe7b2', '#06292d'],
  rung: ['#24463a', '#d7c089', '#6f9a7c', '#f1f0e2'],
  'khoi-tim': ['#c3b3c2', '#4a2d4a', '#d99a2b', '#2a1730'],
  tuyet: ['#e9eef0', '#b23a48', '#2f4858', '#1d2a33'],
};
const NAMES = Object.keys(PALETTES);

export function seedOf(text) {
  let seed = 2_166_136_261;
  for (const char of text) seed = Math.imul(seed ^ char.codePointAt(0), 16_777_619) >>> 0;
  return seed;
}

function random(seed) {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 2 ** 32;
  };
}

const toneFrom = ([ground, first, second, ink]) => ({ ground, first, second, ink });

/** Màu của một cuốn: sách mẫu có màu chọn tay, sách mới chọn theo tên nên lúc nào cũng như nhau. */
export const coverTone = (title) => toneFrom(PALETTES[PICKS[title]?.[1]] ?? PALETTES[NAMES[seedOf(title) % NAMES.length]]);

const n = (value) => Number(value.toFixed(1));
const circle = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const ring = (x, y, r, stroke, width) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;

/** Mỗi họa tiết vẽ trong khung 200 × 190, gốc ở góc trên trái. */
const MOTIFS = {
  // mặt trăng trên sóng nước
  'van-hoc-viet-nam'({ first, second, ink }, next) {
    const x = 50 + next() * 100;
    let out = circle(x, 62, 34 + next() * 14, first);
    for (let row = 0; row < 5; row += 1) {
      const y = 104 + row * 20;
      const shift = row % 2 ? -20 : 0;
      for (let i = 0; i < 7; i += 1) {
        const cx = shift + i * 40;
        out += circle(cx, y + 20, 20, row % 2 ? second : ink) + circle(cx, y + 20, 13, row % 2 ? ink : second) + circle(cx, y + 20, 6, first);
      }
    }
    return out;
  },
  // những vòm cửa lồng nhau
  'van-hoc-nuoc-ngoai'({ ground, first, second }, next) {
    const count = 2 + Math.floor(next() * 2);
    const width = 200 / count;
    let out = '';
    for (let i = 0; i < count; i += 1) {
      const colors = i % 2 ? [second, ground, first] : [first, ground, second];
      const lift = next() * 46;
      for (let layer = 0; layer < 4; layer += 1) {
        const inset = 6 + layer * (width / 9);
        const left = i * width + inset;
        const w = width - inset * 2;
        const top = 24 + lift + layer * 15;
        out += path(`M${n(left)} 190V${n(top + w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(left + w)} ${n(top + w / 2)}V190Z`, colors[layer % 3]);
      }
    }
    return out;
  },
  // diều bay trên đồi
  'thieu-nhi'({ first, second, ink }, next) {
    const x = 70 + next() * 60;
    const tilt = -25 + next() * 50;
    let out = circle(20 + next() * 40, 40, 9, ink) + circle(160 + next() * 20, 74, 6, ink);
    out += circle(30, 230, 90, second) + circle(165, 236, 84, first);
    out += `<g transform="translate(${n(x)} 66) rotate(${n(tilt)})">${path('M0 -46L30 0L0 58L-30 0Z', first)}${path('M0 -46L30 0H-30Z', second)}<path d="M0 -46V58M-30 0H30" stroke="${ink}" stroke-width="2.5"/><path d="M0 58c18 14 -16 26 0 40s-14 24 2 36" fill="none" stroke="${ink}" stroke-width="2.5"/>${path('M-9 78l9 5 9 -5v11l-9 -5 -9 5z', ink)}${path('M-9 106l9 5 9 -5v11l-9 -5 -9 5z', second)}</g>`;
    return out;
  },
  // bậc thang tới mặt trời
  'ky-nang'({ first, second, ink }, next) {
    const steps = 5 + Math.floor(next() * 2);
    const flip = next() > 0.5;
    const w = 200 / steps;
    let out = circle(flip ? 42 : 158, 44, 28, first);
    for (let i = 0; i < steps; i += 1) {
      const h = 24 + (i * 100) / (steps - 1);
      const x = flip ? 200 - (i + 1) * w : i * w;
      out += rect(x, 190 - h, w + 0.4, h, i % 2 ? second : ink) + rect(x, 190 - h, w + 0.4, 5, first);
    }
    return out;
  },
  // mặt trống đồng
  'lich-su'({ first, second, ink }, next) {
    const x = 100;
    const y = 100;
    const points = 12 + Math.floor(next() * 3) * 2;
    let star = '';
    for (let i = 0; i < points * 2; i += 1) {
      const angle = (i * Math.PI) / points;
      const r = i % 2 ? 11 : 30;
      star += `${i ? 'L' : 'M'}${n(x + Math.sin(angle) * r)} ${n(y - Math.cos(angle) * r)}`;
    }
    let out = circle(x, y, 86, first) + circle(x, y, 76, ink) + circle(x, y, 58, second) + circle(x, y, 36, ink) + path(`${star}Z`, first);
    for (let i = 0; i < 36; i += 1) out += `<rect x="98.6" y="16" width="2.8" height="7" fill="${ink}" transform="rotate(${i * 10} ${x} ${y})"/>`;
    for (let i = 0; i < 16; i += 1) out += `<path d="M100 27l5 12h-10z" fill="${first}" transform="rotate(${n(i * 22.5)} ${x} ${y})"/>`;
    return out + ring(x, y, 47, ink, 2.5);
  },
  // quỹ đạo hành tinh
  'khoa-hoc'({ first, second, ink }, next) {
    const turn = next() * 60 - 30;
    let out = '';
    for (let i = 0; i < 26; i += 1) out += circle(next() * 200, next() * 190, 0.8 + next() * 1.6, ink);
    out += `<g transform="rotate(${n(turn)} 100 98)">`;
    for (const [rx, ry, r, color] of [[44, 17, 6, second], [70, 29, 10, first], [94, 42, 7, ink]]) {
      const angle = next() * Math.PI * 2;
      out += `<ellipse cx="100" cy="98" rx="${rx}" ry="${ry}" fill="none" stroke="${ink}" stroke-width="1.8"/>${circle(100 + Math.cos(angle) * rx, 98 + Math.sin(angle) * ry, r, color)}`;
    }
    return `${out}</g>${circle(100, 98, 20, first)}${circle(93, 92, 6, second)}`;
  },
  // ô vuông như bảng mạch
  'tin-hoc'({ first, second, ink }, next) {
    let out = '';
    for (let row = 0; row < 7; row += 1) {
      for (let column = 0; column < 8; column += 1) {
        const pick = next();
        if (pick < 0.42) continue;
        const color = pick < 0.66 ? second : pick < 0.86 ? first : ink;
        const x = 4 + column * 24.4;
        const y = 12 + row * 24.4;
        out += pick > 0.76 ? circle(x + 11, y + 11, 11, color) : rect(x, y, 22, 22, color, pick > 0.6 ? 'rx="11"' : '');
      }
    }
    return out;
  },
  // cột đồng xu
  'kinh-te'({ first, second, ink }, next) {
    let out = '';
    for (let i = 0; i < 4; i += 1) {
      const coins = 2 + i * 2 + Math.floor(next() * 3);
      const x = 28 + i * 48;
      for (let level = 0; level < coins; level += 1) {
        const y = 178 - level * 13;
        out += `<ellipse cx="${x}" cy="${y + 7}" rx="21" ry="8" fill="${ink}"/><rect x="${x - 21}" y="${y}" width="42" height="7" fill="${ink}"/><ellipse cx="${x}" cy="${y}" rx="21" ry="8" fill="${level % 2 ? second : first}"/>`;
      }
      out += rect(x - 4, 178 - (coins - 1) * 13 - 2.5, 8, 5, ink);
    }
    return out;
  },
  // mê cung nửa vòng
  'triet-hoc'({ first, second, ink }, next) {
    const y = 104;
    const shift = 12;
    let out = '';
    for (let i = 7; i > 0; i -= 1) {
      const r = i * 12;
      const color = i % 2 ? first : ink;
      out += path(`M${100 - r} ${y}A${r} ${r} 0 0 1 ${100 + r} ${y}Z`, color) + path(`M${100 - r + shift} ${y}A${r} ${r} 0 0 0 ${100 + r + shift} ${y}Z`, i % 2 ? second : ink);
    }
    return `<g transform="rotate(${n(next() * 90 - 45)} 100 ${y})">${out}</g>`;
  },
  // ---------- cảnh vẽ theo nội dung sách ----------
  nui({ first, second, ink }, next) {
    const x = 50 + next() * 100;
    let out = circle(x, 58, 27, first);
    for (const [base, height, color, opacity] of [[118, 62, second, 0.55], [146, 58, second, 1], [176, 52, ink, 0.9]]) {
      let d = `M0 190V${base}`;
      for (let i = 0; i <= 5; i += 1) d += `L${i * 40 + 20 * (i % 2)} ${n(base - (i % 2 ? height * (0.6 + next() * 0.4) : next() * 12))}`;
      out += path(`${d}L200 190Z`, color, `opacity="${opacity}"`);
    }
    return out;
  },
  thuyen({ first, second, ink }, next) {
    const x = 60 + next() * 70;
    let out = circle(150, 44, 22, first);
    for (let row = 0; row < 6; row += 1) out += `<path d="M-10 ${116 + row * 14}q15 ${row % 2 ? 9 : -9} 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="${second}" stroke-width="${2 + row * 0.9}"/>`;
    return `${out}<g transform="translate(${n(x)} 104)">${path('M-30 0h62q-8 17 -31 17t-31 -17z', ink)}${path('M0 -4V-52L26 -8z', first)}${path('M-4 -4V-40L-20 -8z', ink)}</g>`;
  },
  rung({ first, second, ink }, next) {
    let out = circle(100 + next() * 50, 60, 30, first);
    for (const [color, count, base, wide] of [[second, 9, 190, 5], [ink, 6, 190, 9]]) {
      for (let i = 0; i < count; i += 1) {
        const x = (i + 0.2 + next() * 0.6) * (200 / count);
        out += rect(x, 0, wide * (0.7 + next() * 0.6), base, color, `opacity="${color === ink ? 0.95 : 0.7}"`);
        if (color === ink) out += `<path d="M${n(x + wide / 2)} ${n(50 + next() * 60)}l${next() > 0.5 ? 20 : -20} -22" stroke="${ink}" stroke-width="3"/>`;
      }
    }
    return out;
  },
  pho({ first, second, ink }, next) {
    let out = circle(158, 36, 17, first);
    let x = -4;
    for (let i = 0; x < 200; i += 1) {
      const w = 24 + next() * 16;
      const top = 62 + next() * 58;
      const color = i % 2 ? ink : second;
      out += rect(x, top, w + 0.6, 190 - top, color) + (i % 3 === 0 ? path(`M${n(x)} ${n(top + 0.5)}l${n(w / 2)} -15 ${n(w / 2 + 0.5)} 15z`, color) : '');
      for (let y = top + 10; y < 178; y += 17) for (let column = 0; column < 2; column += 1) if (next() > 0.42) out += rect(x + 5 + column * (w / 2 - 1), y, 6.5, 9, i % 2 ? first : ink, `opacity="${next() > 0.35 ? 1 : 0.5}"`);
      x += w;
    }
    return out;
  },
  sen({ first, second, ink }) {
    const petal = (angle, long, wide, color) => `<path d="M0 0C${-wide} ${-long * 0.4} ${-wide * 0.6} ${-long * 0.85} 0 ${-long}C${wide * 0.6} ${-long * 0.85} ${wide} ${-long * 0.4} 0 0Z" fill="${color}" transform="rotate(${angle})"/>`;
    let out = '<g transform="translate(100 146)">';
    for (const angle of [-74, 74, -50, 50]) out += petal(angle, 92, 26, second);
    for (const angle of [-27, 27]) out += petal(angle, 104, 27, first);
    out += petal(0, 112, 25, ink) + petal(0, 72, 15, first);
    return `${out}</g><path d="M0 158q50 -14 100 0t100 0M0 174q50 -14 100 0t100 0" fill="none" stroke="${second}" stroke-width="3"/>`;
  },
  'mat-nhin'({ first, second, ink, ground }) {
    let out = '';
    for (let i = 0; i < 24; i += 1) out += `<path d="M100 95L${n(100 + Math.cos((i * Math.PI) / 12) * 160)} ${n(95 + Math.sin((i * Math.PI) / 12) * 160)}" stroke="${second}" stroke-width="${i % 2 ? 1.5 : 4}"/>`;
    return `${out}${path('M8 95Q100 12 192 95Q100 178 8 95Z', ink)}${circle(100, 95, 36, first)}${circle(100, 95, 18, ground)}${circle(110, 84, 6, ink)}`;
  },
  chim({ first, second, ink }, next) {
    let out = circle(56, 60, 32, first);
    for (const y of [104, 132, 160]) out += `<path d="M-5 ${y}q105 16 210 -6" fill="none" stroke="${ink}" stroke-width="1.8"/>`;
    for (let i = 0; i < 7; i += 1) {
      const row = i % 3;
      const x = 18 + i * 26 + next() * 8;
      out += `<g transform="translate(${n(x)} ${n(104 + row * 28 + 5)}) scale(${next() > 0.5 ? 1 : -1} 1)">${path('M-9 -4c0 -9 8 -13 14 -10l6 -1 -4 4c1 7 -4 11 -10 11l-9 9z', i % 3 === 1 ? second : ink)}</g>`;
    }
    return out;
  },
  gio({ first, second, ink }, next) {
    let out = '';
    for (let i = 0; i < 11; i += 1) {
      const y = 14 + i * 17;
      const lift = 16 + next() * 20;
      out += `<path d="M-10 ${y}C40 ${n(y - lift)} 80 ${n(y + lift)} 130 ${y}S190 ${n(y - lift)} 214 ${n(y - 4)}" fill="none" stroke="${[second, ink, first][i % 3]}" stroke-width="${n(2 + next() * 6)}" stroke-linecap="round"/>`;
    }
    return out + `<g transform="translate(146 172)">${path('M-3 18V-34h6V18z', ink)}<path d="M0 -30q-34 -6 -44 -30q26 -2 44 20M0 -22q-26 6 -40 -4" fill="none" stroke="${ink}" stroke-width="4"/></g>`;
  },
  sao({ first, second, ink }, next) {
    let out = '';
    for (let i = 0; i < 40; i += 1) out += circle(next() * 200, next() * 130, 0.7 + next() * 1.8, i % 5 ? ink : first);
    out += circle(100, 236, 104, second) + circle(64, 160, 9, ink, 'opacity=".22"') + circle(126, 172, 13, ink, 'opacity=".22"') + circle(98, 148, 5, ink, 'opacity=".22"');
    return `${out}<g transform="translate(112 132)">${path('M-5 0L0 -26L8 0z', first)}${circle(1, -30, 6, ink)}<path d="M2 -24q14 0 24 -9" fill="none" stroke="${first}" stroke-width="4"/></g><g stroke="${first}" stroke-width="2.4"><path d="M46 30v26M33 43h26M37 34l18 18M55 34l-18 18"/></g>`;
  },
  'cua-so'({ first, second, ink }, next) {
    let out = '';
    for (let i = 0; i < 46; i += 1) {
      const x = next() * 210;
      const y = next() * 190;
      out += `<path d="M${n(x)} ${n(y)}l-5 15" stroke="${second}" stroke-width="1.5" opacity=".75"/>`;
    }
    out += rect(58, 34, 84, 122, ink) + rect(65, 41, 70, 108, first) + path('M65 149l70 -108v108z', second, 'opacity=".32"') + rect(97.5, 41, 5, 108, ink) + rect(65, 90, 70, 5, ink) + rect(48, 156, 104, 8, ink);
    return `${out}<g transform="translate(118 149)">${path('M-7 0v-19q0 -5 7 -5t7 5v19z', ink)}${circle(0, -29, 6.5, ink)}</g>`;
  },
  'nhanh-cay'({ first, second, ink }, next) {
    let out = '';
    const grow = (x, y, angle, long, depth) => {
      const ex = x + Math.cos(angle) * long;
      const ey = y + Math.sin(angle) * long;
      out += `<path d="M${n(x)} ${n(y)}L${n(ex)} ${n(ey)}" stroke="${ink}" stroke-width="${n(depth * 1.7)}" stroke-linecap="round"/>`;
      if (depth <= 1) {
        out += circle(ex, ey, 4.4 + next() * 3.4, next() > 0.5 ? first : second);
        return;
      }
      for (const turn of [-1, 1]) grow(ex, ey, angle + turn * (0.32 + next() * 0.28), long * (0.7 + next() * 0.12), depth - 1);
    };
    grow(100, 194, -Math.PI / 2, 50, 6);
    return out;
  },
  'ban-co'({ first, second, ink }) {
    let out = circle(148, 46, 22, first);
    for (let row = 0; row < 6; row += 1) {
      const y0 = 88 + 102 * (row / 6) ** 1.7;
      const y1 = 88 + 102 * ((row + 1) / 6) ** 1.7;
      const w0 = 16 + row * row * 1.5;
      const w1 = 16 + (row + 1) * (row + 1) * 1.5;
      for (let i = -9; i < 9; i += 1) out += path(`M${n(100 + i * w0)} ${n(y0)}L${n(100 + (i + 1) * w0)} ${n(y0)}L${n(100 + (i + 1) * w1)} ${n(y1 + 0.4)}L${n(100 + i * w1)} ${n(y1 + 0.4)}Z`, (i + row) % 2 ? ink : second);
    }
    return `${out}<g transform="translate(62 104)" fill="${ink}"><ellipse cx="0" cy="-4" rx="12" ry="17"/><circle cx="2" cy="-28" r="9"/><ellipse cx="-3" cy="-46" rx="3.500" ry="13" transform="rotate(-9 -3 -46)"/><ellipse cx="7" cy="-46" rx="3.500" ry="13" transform="rotate(12 7 -46)"/></g>`;
  },
  'sa-mac'({ first, second, ink }) {
    return circle(140, 56, 30, first) + path('M-6 150L62 60L130 150Z', ink) + path('M62 60L130 150H84Z', second) + path('M96 150L146 92L196 150Z', ink, 'opacity=".85"') + path('M146 92L196 150H160Z', second) + path('M0 150Q60 128 120 148T200 142V190H0Z', first, 'opacity=".75"') + path('M0 168Q70 150 130 168T200 164V190H0Z', second, 'opacity=".9"') + `<g fill="${ink}"><path d="M30 164l3 -13 3 13zM44 167l3 -13 3 13zM58 166l3 -13 3 13z"/></g>`;
  },
  'banh-rang'({ first, second, ink, ground }, next) {
    const gear = (x, y, r, teeth, color, turn) => {
      let out = `<g transform="translate(${x} ${y}) rotate(${n(turn)})">`;
      for (let i = 0; i < teeth; i += 1) out += `<rect x="-6" y="${-r - 9}" width="12" height="16" rx="2" fill="${color}" transform="rotate(${n((i * 360) / teeth)})"/>`;
      return `${out}${circle(0, 0, r, color)}${circle(0, 0, r * 0.62, ground)}${circle(0, 0, r * 0.3, color)}${[0, 60, 120].map((a) => `<rect x="${n(-r * 0.7)}" y="-3.500" width="${n(r * 1.4)}" height="7" fill="${color}" transform="rotate(${a})"/>`).join('')}</g>`;
    };
    return gear(72, 78, 44, 14, first, next() * 20) + gear(146, 130, 33, 11, ink, next() * 20) + gear(40, 158, 22, 8, second, next() * 20) + gear(158, 48, 18, 7, second, 10);
  },
  'cham-tron'({ first, second, ink }) {
    let out = '';
    for (let row = 0; row < 9; row += 1) for (let column = 0; column < 10; column += 1) out += circle(12 + column * 19.6, 14 + row * 20.4, 1.4 + ((row + column) / 17) ** 1.5 * 9, (row * 3 + column) % 7 === 0 ? first : row + column > 11 ? ink : second);
    return out;
  },
  'duong-ray'({ first, second, ink }) {
    let out = circle(100, 70, 34, first) + path('M0 82Q50 66 100 80T200 74V190H0Z', second);
    for (let i = 0; i < 9; i += 1) {
      const t = (i / 8) ** 1.9;
      out += rect(100 - 7 - t * 78, 82 + t * 104, 14 + t * 156, 2 + t * 9, ink, 'opacity=".55"');
    }
    return `${out}${path('M97 80L22 190H36L99 80Z', ink)}${path('M103 80L178 190H164L101 80Z', ink)}`;
  },
  'luoi-le'({ first, second, ink }, next) {
    let out = circle(100, 66, 38, first) + path('M0 150Q50 132 100 146T200 138V190H0Z', second);
    for (let i = 0; i < 17; i += 1) {
      const x = 6 + i * 11.8;
      const top = 58 + next() * 34;
      out += `<path d="M${n(x)} 190L${n(x + 5)} ${n(top)}" stroke="${ink}" stroke-width="2.6"/>${path(`M${n(x + 3.4)} ${n(top + 2)}l1.8 -17 2.4 17z`, ink)}`;
    }
    return out;
  },
  'dong-muc'({ first, second, ink }, next) {
    let out = '';
    const centers = [[60 + next() * 20, 62], [150, 128 + next() * 14]];
    centers.forEach(([cx, cy], group) => {
      for (let ringAt = 7; ringAt > 0; ringAt -= 1) {
        let d = '';
        for (let i = 0; i <= 24; i += 1) {
          const a = (i / 24) * Math.PI * 2;
          const r = ringAt * 14 * (1 + 0.2 * Math.sin(a * 3 + group * 2) + 0.12 * Math.cos(a * 5 + group));
          d += `${i ? 'L' : 'M'}${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r * 0.8)}`;
        }
        out += `<path d="${d}Z" fill="${ringAt === 1 ? first : 'none'}" stroke="${ringAt % 2 ? ink : second}" stroke-width="2.4" stroke-linejoin="round"/>`;
      }
    });
    return out;
  },
  'non-la'({ first, second, ink }) {
    let out = circle(158, 38, 20, first);
    for (let row = 0; row < 6; row += 1) out += `<path d="M0 ${112 + row * 14}Q100 ${98 + row * 14} 200 ${112 + row * 14}" fill="none" stroke="${second}" stroke-width="3.4"/>`;
    for (const [x, y, k] of [[48, 116, 0.86], [146, 122, 0.8], [98, 146, 1.18]]) out += `<g transform="translate(${x} ${y}) scale(${k})">${path('M-15 6q15 -6 30 0l5 34h-40z', ink)}${path('M-32 6L0 -26L32 6Q0 15 -32 6Z', first)}<path d="M-21 -1q21 7 42 0M-11 -13q11 5 22 0" fill="none" stroke="${ink}" stroke-width="1.6"/></g>`;
    return out;
  },
  'hang-rao'({ first, second, ink }) {
    let out = circle(44, 48, 23, first) + path('M0 128Q100 106 200 128V190H0Z', second);
    out += path('M100 128V74L136 48L172 74V128Z', ink) + path('M94 78L136 46L178 78L174 84L136 56L98 84Z', first) + rect(124, 96, 24, 32, first) + `<path d="M124 96l24 32M148 96l-24 32" stroke="${ink}" stroke-width="2.4"/>`;
    for (let i = 0; i < 9; i += 1) out += path(`M${4 + i * 24} 190V146l6 -8 6 8V190z`, ink);
    return out + rect(0, 156, 200, 5, ink) + rect(0, 172, 200, 5, ink);
  },
  'canh-hoa'({ first, second, ink }, next) {
    let out = `<path d="M-6 172C40 150 84 128 116 78S176 24 206 18" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M96 110Q128 116 158 100M60 142Q62 116 48 96" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round"/>`;
    for (const [x, y, r] of [[44, 90, 12], [160, 98, 13], [118, 74, 15], [82, 126, 11], [172, 36, 13], [140, 142, 8]]) {
      const turn = next() * 72;
      for (let i = 0; i < 5; i += 1) out += circle(x + Math.cos(((i * 72 + turn) * Math.PI) / 180) * r * 0.72, y + Math.sin(((i * 72 + turn) * Math.PI) / 180) * r * 0.72, r * 0.56, first);
      out += circle(x, y, r * 0.3, second);
    }
    for (let i = 0; i < 6; i += 1) out += `<ellipse cx="${n(20 + next() * 170)}" cy="${n(130 + next() * 56)}" rx="4.500" ry="2.600" fill="${first}" transform="rotate(${n(next() * 180)} 100 150)"/>`;
    return out;
  },
  'nam-tay'({ first, second, ink }) {
    // các thanh đứng cao dần, đọc như biểu đồ và cũng như dãy sách
    let out = '';
    [36, 62, 50, 88, 74, 120, 104, 156].forEach((height, i) => (out += rect(8 + i * 24, 190 - height, 18, height, i % 3 === 0 ? first : i % 3 === 1 ? ink : second)));
    return `${out}<path d="M17 142L41 116L65 126L89 88L113 100L137 54L161 70L185 20" fill="none" stroke="${ink}" stroke-width="3"/>`;
  },
};

const FALLBACK = MOTIFS['van-hoc-viet-nam'];

/** Sách mới chưa có hình chọn tay thì lấy một trong các cảnh hợp thể loại. */
const SCENES = {
  'van-hoc-viet-nam': ['van-hoc-viet-nam', 'sen', 'non-la', 'canh-hoa', 'gio'],
  'van-hoc-nuoc-ngoai': ['van-hoc-nuoc-ngoai', 'pho', 'cua-so', 'rung', 'duong-ray', 'nui'],
  'thieu-nhi': ['thieu-nhi', 'sao', 'thuyen', 'ban-co', 'hang-rao'],
  'ky-nang': ['ky-nang', 'banh-rang', 'cham-tron', 'nam-tay'],
  'lich-su': ['lich-su', 'dong-muc', 'luoi-le', 'nui'],
  'khoa-hoc': ['khoa-hoc', 'nhanh-cay', 'sao', 'cham-tron'],
  'tin-hoc': ['tin-hoc', 'banh-rang', 'cham-tron', 'nhanh-cay'],
  'kinh-te': ['kinh-te', 'nam-tay', 'dong-muc', 'cham-tron'],
  'triet-hoc': ['triet-hoc', 'mat-nhin', 'nui', 'cham-tron'],
};

/** Màu riêng của từng thể loại, dùng cho đầu trang và ô thể loại; trầm hơn bìa để sách nổi lên. */
const CATEGORY_TONES = {
  'van-hoc-viet-nam': 'ngoc',
  'van-hoc-nuoc-ngoai': 'ruou',
  'thieu-nhi': 'chieu',
  'ky-nang': 'rom',
  'lich-su': 'ca-phe',
  'khoa-hoc': 'cham-dem',
  'tin-hoc': 'suong',
  'kinh-te': 'reu',
  'triet-hoc': 'man',
  nui: 'bac-ha',
  thuyen: 'bien',
  rung: 'rung',
  pho: 'tim-than',
  sen: 'phan',
  chim: 'khoi',
  'canh-hoa': 'kem',
};

export const categoryTone = (art) => toneFrom(PALETTES[CATEGORY_TONES[art] ?? 'ngoc']);

const picture = (tone, body, width, view, ratio) => `<svg xmlns="http://www.w3.org/2000/svg"${width ? ` width="${width[0]}" height="${width[1]}"` : ''} viewBox="0 0 ${view[0]} ${view[1]}" preserveAspectRatio="${ratio}"><rect width="${view[0]}" height="${view[1]}" fill="${tone.ground}"/>${body}</svg>`;

/** Chỉ riêng cảnh vẽ, dùng làm hình minh họa. Có `title` thì lấy màu theo tên đó. */
export function motifSvg(art, title) {
  const tone = title ? coverTone(title) : categoryTone(art);
  return picture(tone, (MOTIFS[art] ?? FALLBACK)(tone, random(seedOf(title ?? art))), null, [200, 190], 'xMidYMid slice');
}

/** Dải cảnh dài ghép từ nhiều ô cùng màu, nền trùng màu đầu trang nên liền với phần chữ. */
export function bandSvg(art, tiles = 6) {
  const tone = categoryTone(art);
  const next = random(seedOf(art));
  let body = '';
  for (let i = 0; i < tiles; i += 1) {
    const tile = (MOTIFS[art] ?? FALLBACK)(tone, next);
    // ô lẻ lật ngang để sóng, dây và sườn núi của hai ô cạnh nhau nối liền
    body += `<svg x="${i * 200}" width="200" height="190" viewBox="0 0 200 190">${i % 2 ? `<g transform="translate(200 0) scale(-1 1)">${tile}</g>` : tile}</svg>`;
  }
  return picture(tone, body, null, [tiles * 200, 190], 'xMinYMax slice');
}

/** Tên cảnh và tên bộ màu khách chọn được khi tự vẽ bìa. */
export const COVER_PALETTES = Object.entries(PALETTES).map(([name, colors]) => ({ name, ...toneFrom(colors) }));
export const COVER_SCENES = Object.keys(MOTIFS);

/** Bìa theo ý khách: `seed` đổi thì cùng một cảnh ra nét vẽ khác. */
export function customCover({ scene, palette, layout = 'tren', seed = 1, width = 200 }) {
  const tone = toneFrom(PALETTES[palette] ?? PALETTES.ngoc);
  const drawn = (MOTIFS[scene] ?? FALLBACK)(tone, random(seed));
  const body = layout === 'nhan' ? `<svg x="-60" width="320" height="300" viewBox="0 0 200 190" preserveAspectRatio="xMidYMid slice">${drawn}</svg>` : `<svg y="${layout === 'tren' ? 110 : 0}" width="200" height="190" viewBox="0 0 200 190">${drawn}</svg>`;
  return { svg: picture(tone, body, [width, (width * 3) / 2], [200, 300], 'xMidYMid slice'), layout, ...tone };
}

/**
 * Bìa 200 × 300 chưa có chữ. `layout` cho biết chỗ đặt tên sách:
 * `tren` và `duoi` là một khối màu nền ở đầu hoặc cuối bìa, `nhan` là nhãn giấy dán giữa cảnh vẽ kín bìa.
 */
export function coverArt(title, category, width = 200) {
  const tone = coverTone(title);
  const seed = seedOf(title);
  const pool = SCENES[category] ?? SCENES['van-hoc-viet-nam'];
  const [scene, , layout = ['tren', 'duoi', 'tren', 'nhan'][(seed >>> 8) % 4]] = PICKS[title] ?? [pool[(seed >>> 4) % pool.length]];
  const drawn = (MOTIFS[scene] ?? FALLBACK)(tone, random(seed));
  const body = layout === 'nhan' ? `<svg x="-60" width="320" height="300" viewBox="0 0 200 190" preserveAspectRatio="xMidYMid slice">${drawn}</svg>` : `<svg y="${layout === 'tren' ? 110 : 0}" width="200" height="190" viewBox="0 0 200 190">${drawn}</svg>`;
  return { svg: picture(tone, body, [width, (width * 3) / 2], [200, 300], 'xMidYMid slice'), layout, ...tone };
}
