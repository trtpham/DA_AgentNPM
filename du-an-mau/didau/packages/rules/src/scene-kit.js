/** Bộ cọ vẽ áp phích: núi, nước, mây, cây, thuyền. Cùng một tên thì luôn ra cùng một tranh. */
export const W = 1600;
export const H = 1000;

export const n = (value) => Math.round(value * 10) / 10;

function random(text) {
  let state = 2_166_136_261;
  for (const char of text) state = Math.imul(state ^ char.codePointAt(0), 16_777_619) >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 2 ** 32;
  };
}

/** Chuyển động đặt ngay trong ảnh, nên trang web không phải chạy thêm mã. */
const MOTION = `<style>
.troi{animation:t 38s ease-in-out infinite alternate}.troi2{animation:t 61s ease-in-out infinite alternate-reverse}.nhap,.nhap2{transform-box:fill-box;transform-origin:50% 90%;animation:b 5s ease-in-out infinite}.nhap2{animation-duration:6.5s;animation-delay:-2s}.lac{transform-box:fill-box;transform-origin:50% 0;animation:s 4.5s ease-in-out infinite}.lac:nth-child(2n){animation-delay:-1.6s;animation-duration:5.4s}.gio{transform-box:fill-box;transform-origin:50% 100%;animation:s 6s ease-in-out infinite}.lap{animation:l 2.8s ease-in-out infinite}.lap:nth-child(3n){animation-delay:-1.1s}.lap:nth-child(3n+1){animation-delay:-2s}.bay{animation:f 46s linear infinite}.do{stroke-dasharray:26 34;animation:d 1.1s linear infinite}.cap{animation:c 24s linear infinite}
@keyframes t{from{transform:translateX(-70px)}to{transform:translateX(70px)}}@keyframes b{0%,100%{transform:translateY(0) rotate(-1.3deg)}50%{transform:translateY(7px) rotate(1.3deg)}}@keyframes s{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes l{0%,100%{opacity:1}50%{opacity:.35}}@keyframes f{from{transform:translate(-260px,60px)}to{transform:translate(420px,-90px)}}@keyframes d{to{stroke-dashoffset:-60}}@keyframes c{from{transform:translate(0,0)}to{transform:translate(var(--dx),var(--dy))}}
</style>`;

export function kit(seed, live) {
  const next = random(seed);
  const defs = [];
  const between = (min, max) => min + next() * (max - min);
  const def = (body) => {
    const id = `g${defs.length}`;
    defs.push(body.replace('@', id));
    return `url(#${id})`;
  };
  const stops = (colors) => colors.map((color, index) => {
    const [hex, alpha] = color.split('/');
    return `<stop offset="${n(index / (colors.length - 1))}" stop-color="${hex}"${alpha ? ` stop-opacity="${alpha}"` : ''}/>`;
  }).join('');
  /** Dải màu từ trên xuống. Viết "#ffffff/0" để có màu trong suốt. */
  const fade = (...colors) => def(`<linearGradient id="@" x1="0" y1="0" x2="0" y2="1">${stops(colors)}</linearGradient>`);
  const side = (...colors) => def(`<linearGradient id="@">${stops(colors)}</linearGradient>`);
  const glow = (...colors) => def(`<radialGradient id="@">${stops(colors)}</radialGradient>`);
  const noise = () => {
    const values = Array.from({ length: 64 }, next);
    return (x) => {
      const i = Math.floor(x);
      const f = x - i;
      const s = f * f * (3 - 2 * f);
      return values[i & 63] * (1 - s) + values[(i + 1) & 63] * s;
    };
  };
  const repeat = (count, draw) => Array.from({ length: count }, (_, index) => draw(index)).join('');
  const at = (x, y, body, scale = 1, extra = '') => `<g transform="translate(${n(x)} ${n(y)})${scale === 1 ? '' : ` scale(${scale})`}${extra}">${body}</g>`;

  const sky = (...colors) => `<rect width="${W}" height="${H}" fill="${fade(...colors)}"/>`;
  const sun = (x, y, r, color, halo = color) => `<circle cx="${x}" cy="${y}" r="${r * 4.2}" fill="${glow(`${halo}/.75`, `${halo}/.22`, `${halo}/0`)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const stars = (count, bottom) => repeat(count, () => `<circle class="lap" cx="${n(next() * W)}" cy="${n(next() * bottom)}" r="${n(between(1.2, 3.4))}" fill="#fff" opacity="${n(between(0.4, 1))}"/>`);
  const mist = (y, height, color, strength = 0.8) => `<rect y="${y}" width="${W}" height="${height}" fill="${fade(`${color}/0`, `${color}/${strength}`, `${color}/0`)}"/>`;

  /** Dãy núi xa: đường sống núi theo nhiễu nhiều tầng. */
  const ridge = (base, height, scale, fill, rough = 0.3) => {
    const [big, small] = [noise(), noise()];
    let d = `M0 ${H}`;
    for (let x = 0; x <= W; x += 16) d += `L${x} ${n(base - height * (big(x / scale) * (1 - rough) + small((x / scale) * 4.3) * rough))}`;
    return `<path d="${d}V${H}Z" fill="${fill}"/>`;
  };

  /** Đỉnh núi có mặt sáng và mặt khuất, kiểu tranh in nhiều bản màu. */
  const peak = (x, top, half, base, lit, dark, side = 1) => {
    const steps = 9;
    const edge = (direction) => Array.from({ length: steps + 1 }, (_, i) => [x + direction * half * (i / steps) + (i && i < steps ? between(-9, 9) : 0), top + (base - top) * (i / steps) ** 0.86 + (i && i < steps ? between(-12, 12) : 0)]);
    const [left, right] = [edge(-1), edge(1)];
    const spine = Array.from({ length: steps + 1 }, (_, i) => [x + side * half * 0.34 * (i / steps) + (i ? between(-half * 0.13, half * 0.13) : 0), top + (base - top) * (i / steps)]);
    const path = (points) => points.map(([px, py]) => `${n(px)} ${n(py)}`).join('L');
    const face = side > 0 ? left : right;
    return `<path d="M${path([...left].reverse())}L${path(right)}Z" fill="${dark}"/><path d="M${path([...face].reverse())}L${path(spine)}Z" fill="${lit}"/>`;
  };

  /** Núi đá vôi dựng đứng, đầu tròn, có vệt cây bám. */
  const karst = (x, base, width, height, lit, dark, leaf) => {
    const w = width / 2;
    const body = `M${n(x - w)} ${base}C${n(x - w * 0.96)} ${n(base - height * 0.55)} ${n(x - w * 0.72)} ${n(base - height * 0.98)} ${n(x - w * 0.12)} ${n(base - height)}S${n(x + w * 0.86)} ${n(base - height * 0.62)} ${n(x + w)} ${base}Z`;
    const shade = `M${n(x + w * 0.1)} ${n(base - height * 0.985)}C${n(x + w * 0.62)} ${n(base - height * 0.86)} ${n(x + w * 0.9)} ${n(base - height * 0.5)} ${n(x + w)} ${base}H${n(x + w * 0.2)}C${n(x + w * 0.42)} ${n(base - height * 0.4)} ${n(x - w * 0.02)} ${n(base - height * 0.62)} ${n(x + w * 0.1)} ${n(base - height * 0.985)}Z`;
    const tufts = repeat(9, () => {
      const t = next();
      const px = x + between(-0.7, 0.6) * w * (0.35 + 0.65 * t);
      return `<ellipse cx="${n(px)}" cy="${n(base - height * (1 - t) * 0.9)}" rx="${n(w * between(0.1, 0.24))}" ry="${n(height * between(0.018, 0.045))}"/>`;
    });
    return `<path d="${body}" fill="${lit}"/><path d="${shade}" fill="${dark}"/><g fill="${leaf}" opacity=".55">${tufts}</g>`;
  };

  /** Mây tầng: nhiều vệt bo tròn xếp lệch nhau. */
  const streaks = (x, y, width, color, opacity = 0.8, klass = 'troi') => `<g class="${klass}" fill="${color}" opacity="${opacity}">${repeat(4, (i) => { const w = width * between(0.42, 1) * (i === 1 ? 1 : 0.7); return `<rect x="${n(x - w / 2 + between(-0.2, 0.2) * width)}" y="${n(y + i * 17)}" width="${n(w)}" height="17" rx="8.500"/>`; })}</g>`;
  /** Biển mây: hàng cụm tròn, chân tan dần. */
  const billow = (y, size, top, bottom, klass = 'troi') => {
    let d = '';
    for (let x = -160; x < W + 200; x += size * 0.95) {
      const r = size * between(0.6, 1.05);
      const cy = y + between(-0.2, 0.25) * size;
      d += `M${n(x - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 1 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-r * 2)} 0Z`;
    }
    return `<g class="${klass}" fill="${fade(top, bottom)}"><path d="${d}M-200 ${n(y)}H1800V${n(y + size * 2.2)}H-200Z"/></g>`;
  };

  const water = (y, top, bottom, glint = '#fff') => `<rect y="${y}" width="${W}" height="${H - y}" fill="${fade(top, bottom)}"/><g fill="${glint}">${repeat(46, () => { const t = next() ** 0.7; const w = 20 + t * 120 * next(); return `<rect class="lap" x="${n(next() * W)}" y="${n(y + 8 + t * (H - y - 20))}" width="${n(w)}" height="${n(1.5 + t * 3)}" rx="2" opacity="${n(between(0.12, 0.42))}"/>`; })}</g>`;
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
  const line = (d, stroke, width, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${extra}/>`;

  const pine = (x, y, s, lit, dark) => {
    let [a, b] = ['', ''];
    for (let i = 0; i < 5; i += 1) {
      const top = -210 + i * 34;
      const w = 20 + i * 14;
      a += `M0 ${top}L${n(-w * between(0.9, 1.1))} ${top + 60}L0 ${top + 50}Z`;
      b += `M0 ${top}L${n(w * between(0.9, 1.1))} ${top + 60}L0 ${top + 50}Z`;
    }
    return at(x, y, `<path d="M-5 0V-40H5V0Z" fill="#3a2a22"/><path d="${a}" fill="${lit}"/><path d="${b}" fill="${dark}"/>`, n(s * 100) / 100);
  };

  const frond = (angle, length, fill) => {
    const steps = 9;
    const spine = (t) => [length * t, -length * 0.42 * Math.sin(t * Math.PI * 0.72) + length * 0.44 * t * t];
    let upper = 'M0 0';
    let lower = '';
    for (let i = 1; i <= steps; i += 1) {
      const [x, y] = spine(i / steps);
      upper += `L${n(x)} ${n(y - 5)}`;
      const [bx, by] = spine((i - 0.6) / steps);
      lower = `L${n(x - 4)} ${n(y + length * 0.17 * Math.sin((i / steps) * Math.PI) + 8)}L${n(bx)} ${n(by + 4)}${lower}`;
    }
    return `<path d="${upper}${lower}Z" fill="${fill}" transform="${angle}"/>`;
  };
  const palm = (x, y, height, lean, s, lit, dark, trunk) => at(x, y, `<path d="M-9 0C${n(lean * 0.1 - 6)} ${n(-height * 0.4)} ${n(lean * 0.5 - 5)} ${n(-height * 0.8)} ${lean - 4} ${-height}h8C${n(lean * 0.5 + 7)} ${n(-height * 0.8)} ${n(lean * 0.1 + 9)} ${n(-height * 0.4)} 12 0Z" fill="${trunk}"/><g transform="translate(${lean} ${-height})"><g class="gio">${['rotate(-62)', 'scale(-1 1) rotate(-58)', 'rotate(-34)', 'scale(-1 1) rotate(-30)', 'rotate(-6)', 'scale(-1 1) rotate(-2)', 'rotate(24)', 'scale(-1 1) rotate(28)'].map((turn, i) => frond(turn, 130 - (i % 3) * 14, i % 2 ? dark : lit)).join('')}<circle r="8" cx="-5" cy="8" fill="${trunk}"/><circle r="8" cx="8" cy="10" fill="${trunk}"/></g></g>`, s);

  const birds = (x, y, s = 1, color = '#23292f') => `<g class="bay"><g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}" stroke-width="3.500" stroke-linecap="round">${[[0, 0], [46, 20], [88, 6], [30, 44], [120, 34]].map(([a, b]) => `<path d="M${a} ${b}q9 -11 17 0q8 -11 17 0"/>`).join('')}</g></g>`;

  /** Người đội nón lá: đứng, hoặc ngồi chèo khi có mái chèo. */
  const person = (x, y, s, coat, legs = '#23292f') => at(x, y, `<path d="M-7 0L-5 -24H5L8 0H3L0 -16L-3 0Z" fill="${legs}"/><path d="M-9 -22C-10 -44 -6 -52 0 -52S10 -44 9 -22Z" fill="${coat}"/><circle cy="-57" r="6" fill="#d9a77c"/><path d="M-15 -57L0 -71L15 -57Z" fill="#f3dfa8"/>`, s);
  const sampan = (x, y, s, coat, klass = 'nhap') => `<g class="${klass}">${at(x, y, `<ellipse cy="14" rx="104" ry="9" fill="#0b2a30" opacity=".22"/><path d="M-112 -20C-70 4 70 4 112 -20C96 14 60 20 0 20S-96 14 -112 -20Z" fill="#4a2c20"/><path d="M-112 -20C-70 4 70 4 112 -20C70 -4 -70 -4 -112 -20Z" fill="#7a4d34"/><path d="M34 -36L74 26" stroke="#3a2118" stroke-width="4" stroke-linecap="round"/><path d="M12 -4C8 -34 14 -48 24 -48S40 -34 38 -4Z" fill="${coat}"/><circle cx="24" cy="-54" r="7" fill="#d9a77c"/><path d="M6 -54L24 -72L42 -54Z" fill="#f3dfa8"/><path d="M-52 -3C-56 -24 -50 -36 -42 -36S-28 -26 -30 -3Z" fill="#f3efe4"/><circle cx="-41" cy="-42" r="6.500" fill="#d9a77c"/><path d="M-57 -42L-41 -57L-25 -42Z" fill="#e8c98a"/>`, s)}</g>`;

  const cable = (x1, y1, x2, y2, color) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="3"/>${[0, 0.33, 0.66].map((t) => `<g class="cap" style="--dx:${n((x2 - x1) * 0.33)}px;--dy:${n((y2 - y1) * 0.33)}px"><g transform="translate(${n(x1 + (x2 - x1) * t)} ${n(y1 + (y2 - y1) * t)})"><path d="M0 0V13" stroke="${color}" stroke-width="3"/><rect x="-14" y="12" width="28" height="22" rx="6" fill="#d9352b"/><rect x="-10" y="16" width="20" height="8" rx="2" fill="#dff1f4"/></g></g>`).join('')}`;

  const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${live ? MOTION : ''}<defs>${defs.join('')}</defs>${body}</svg>`;
  return { next, between, repeat, at, fade, side, glow, noise, sky, sun, stars, mist, ridge, peak, karst, streaks, billow, water, path, line, pine, palm, frond, birds, person, sampan, cable, wrap };
}
