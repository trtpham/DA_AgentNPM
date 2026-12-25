/**
 * Áp phích phong cảnh. Mỗi cảnh trả về 5 lớp từ xa tới gần để trang web dịch từng lớp khi cuộn.
 * Chủ thể luôn nằm giữa khung (x từ 430 tới 1170) nên cắt dọc làm thẻ hay cắt ngang làm bìa đều đủ hình.
 */
import { kit } from './scene-kit.js';

const FLAG = '<path d="M0 0C24 -9 46 9 74 -2V44C46 55 24 37 0 46Z" fill="#d9352b"/><path d="M37 11l4 11h11l-9 7 3 11-9-7-9 7 3-11-9-7h11z" fill="#ffd84d"/>';

const DRAW = {
  hagiang(k) {
    const { sky, sun, ridge, peak, streaks, mist, line, path, repeat, between, at, fade, birds, next } = k;
    const road = 'M1130 1000C1010 930 760 940 700 884S940 812 1010 770S800 716 742 684S900 634 912 600S826 560 806 520';
    return [
      sky('#2c7391', '#7dbdbf', '#fbe3b2', '#f8cf94') + sun(1120, 330, 54, '#fff3cf', '#ffe9b0') + streaks(420, 210, 420, '#fff', 0.55) + streaks(1260, 150, 360, '#fff', 0.4, 'troi2'),
      ridge(620, 170, 120, fade('#7fa9ad', '#bcd3c6', '#e6e0c2'), 0.42) + [90, 330, 560, 1080, 1290, 1510].map((x) => peak(x, between(360, 430), between(130, 180), 1000, '#86aeb0', '#62919a', -1)).join('') + mist(600, 200, '#f4e6c4', 0.9),
      peak(420, 430, 330, 1000, '#5f8f86', '#3f6f6d') + peak(1230, 400, 340, 1000, '#5f8f86', '#3a6967') + mist(720, 240, '#dfe6cd', 0.65) + birds(300, 380, 1.1),
      peak(800, 392, 560, 1040, '#4f8265', '#2c5a4c') + line(road, '#274f43', 30, ' opacity=".5"') + line(road, '#efe0ba', 19) + line(road, '#c9b88b', 2, ' stroke-dasharray="14 14"')
        + at(800, 398, `<path d="M-15 0L-11 -92H11L15 0Z" fill="#e9dcc0"/><path d="M2 0V-92H11L15 0Z" fill="#c4b18d"/><path d="M-19 -92H19V-101H-19Z" fill="#a9553c"/><path d="M0 -100V-192" stroke="#23292f" stroke-width="5"/><g transform="translate(2 -190) scale(1.250)"><g class="lac">${FLAG}</g></g>`)
        + at(905, 604, '<rect x="-30" y="-30" width="60" height="25" rx="6" fill="#d9352b"/><rect x="-24" y="-26" width="48" height="10" rx="2" fill="#e5f3f5"/><circle cx="-16" cy="-4" r="6" fill="#23292f"/><circle cx="16" cy="-4" r="6" fill="#23292f"/>'),
      path('M0 1000V884C240 832 420 906 640 922S1130 868 1600 902V1000Z', fade('#a8456f', '#6d2a4d')) + repeat(230, () => { const x = next() * 1600; const y = 1000 - next() * 112; return `<circle cx="${x | 0}" cy="${y | 0}" r="${between(4, 10) | 0}" fill="${['#f7b2cb', '#f38cb1', '#ffe0ea', '#e0628f'][(next() * 4) | 0]}"/>`; }),
    ];
  },

  sapa(k) {
    const { sky, sun, ridge, peak, streaks, billow, cable, path, repeat, noise, n, at, fade, person } = { ...k, n: Math.round };
    const [wave, wave2] = [noise(), noise()];
    const bands = repeat(17, (i) => {
      const y = 640 + i * 25;
      let d = 'M0 1010';
      for (let x = 0; x <= 1600; x += 20) d += `L${x} ${n(y - 90 * wave((x + i * 26) / 330) + 44 * wave2((x - i * 18) / 170) + ((x - 760) / 900) ** 2 * 60)}`;
      return `<path d="${d}V1010Z" fill="${['#f2c94c', '#8fb04a', '#e8b23a', '#6f9a43', '#f7dc7c', '#a7bf58'][i % 6]}" stroke="#4d6b2c" stroke-width="3.500" stroke-opacity=".5"/>`;
    });
    return [
      sky('#f0744f', '#f8a76b', '#fcd9a0', '#fff0cf') + sun(560, 360, 66, '#fff6da', '#ffe3a1') + streaks(1180, 190, 460, '#fff3e0', 0.6),
      peak(860, 268, 420, 860, '#8d86a8', '#5d5a86') + peak(540, 420, 300, 860, '#a69bb4', '#7a7199') + peak(1240, 400, 330, 860, '#9d93b0', '#6c668f') + path('M860 268L826 330L846 322L862 346L884 326L902 336Z', '#fff7ec'),
      billow(566, 62, '#fffaf0', '#fff4df/0') + cable(420, 760, 852, 292, '#4a3f63') + ridge(700, 110, 150, fade('#5f8f6b', '#7fa663'), 0.35),
      bands + [[1010, 716, 1], [1120, 752, 1.25], [604, 748, 1.1]].map(([x, y, s]) => at(x, y, '<path d="M-34 0V-26H34V0Z" fill="#8a5a3c"/><path d="M4 0V-26H34V0Z" fill="#6d432c"/><path d="M-46 -22L-26 -58H26L46 -22Z" fill="#5b4a3f"/><path d="M-46 -22L-26 -58H0L-8 -22Z" fill="#7b6755"/><rect x="-16" y="-20" width="12" height="20" fill="#ffd98a"/>', s)).join(''),
      path('M0 1000V912C300 860 520 938 820 930S1300 872 1600 918V1000Z', fade('#3f6b36', '#23452a')) + person(700, 944, 1.5, '#23315c') + person(756, 950, 1.35, '#a5283a') + repeat(90, (i) => `<path d="M${i * 18} 1000q${(i % 5) - 2} -${40 + ((i * 37) % 38)} ${((i * 13) % 26) - 13} -${64 + ((i * 29) % 44)}" fill="none" stroke="${i % 3 ? '#2d5a30' : '#c9a93b'}" stroke-width="5" stroke-linecap="round"/>`),
    ];
  },

  halong(k) {
    const { sky, sun, karst, streaks, water, mist, at, birds, path, sampan } = k;
    const row = (list, lit, dark, leaf) => list.map(([x, base, w, h]) => karst(x, base, w, h, lit, dark, leaf)).join('');
    const sail = (x, y, w, h) => { const edge = (t) => x + w * (1.02 - 0.5 * t ** 2.2); return `<path d="M${x} ${y}V${y - h}C${x + w * 0.42} ${y - h * 1.03} ${x + w * 0.96} ${y - h * 0.62} ${x + w * 1.02} ${y - 8}Z" fill="#cf4a30"/><path d="M${x} ${y}V${y - h}L${x + w * 0.3} ${y - h * 0.98}L${x + w * 0.42} ${y - 4}Z" fill="#e2653f" opacity=".75"/>${[0.2, 0.42, 0.64, 0.84].map((t) => `<path d="M${x} ${y - h * t}L${Math.round(edge(t))} ${Math.round(y - h * (t * 0.94 + 0.02))}" stroke="#8e2a1e" stroke-width="4"/>`).join('')}`; };
    return [
      sky('#147a8c', '#59b5b3', '#c9e8d4', '#fff1cd') + sun(800, 470, 72, '#fff8df', '#ffe9b0') + streaks(420, 200, 420, '#f4fffb', 0.5) + streaks(1240, 150, 380, '#f4fffb', 0.45, 'troi2'),
      row([[80, 640, 210, 250], [300, 640, 190, 190], [520, 640, 150, 150], [1060, 640, 170, 170], [1260, 640, 220, 240], [1500, 640, 230, 200]], '#8fc4bd', '#6fada9', '#7fb8a4') + mist(560, 120, '#f3f3d8', 0.8),
      row([[190, 662, 270, 390], [430, 662, 190, 260], [1180, 662, 210, 300], [1410, 662, 300, 430]], '#5a9c90', '#357a76', '#3f8a63') + birds(560, 360, 1.1),
      water(655, '#7cc7bf', '#0c5a6b') + row([[-10, 720, 320, 520], [1600, 740, 340, 560]], '#3d7f6b', '#1f5a55', '#5da35c')
        + `<path d="M690 690H910L870 1000H730Z" fill="#fff3cd" opacity=".28"/>` + `<g class="nhap">${at(806, 806, `<ellipse cy="24" rx="200" ry="14" fill="#06313b" opacity=".35"/><path d="M-4 -20V-282M-104 -20V-206M88 -24V-182" stroke="#3a2118" stroke-width="8"/>${sail(-2, -84, 124, 184)}${sail(-102, -84, 84, 110)}${sail(90, -62, 74, 108)}<path d="M-178 -52C-150 -22 130 -20 186 -64L150 22H-136Z" fill="#5b3524"/><path d="M-178 -52C-150 -22 130 -20 186 -64L180 -50C130 -6 -150 -8 -173 -40Z" fill="#8a5638"/><path d="M-128 -30H70V-62H-128Z" fill="#a86f45"/><path d="M-138 -62H80L66 -76H-124Z" fill="#6d432c"/>${[-110, -76, -42, -8, 26].map((x) => `<rect x="${x}" y="-54" width="20" height="16" rx="2" fill="#ffe08a"/>`).join('')}`, 1.15)}</g>`,
      sampan(470, 930, 0.9, '#2f6f8f', 'nhap2') + path('M0 1000V950C120 906 210 960 330 1000ZM1270 1000C1380 930 1500 936 1600 904V1000Z', '#123f41'),
    ];
  },

  ninhbinh(k) {
    const { sky, sun, karst, mist, water, sampan, path, repeat, between, at, line, streaks, next, fade } = k;
    const row = (list, lit, dark, leaf) => list.map(([x, base, w, h]) => karst(x, base, w, h, lit, dark, leaf)).join('');
    const lotus = (x, y, s) => at(x, y, '<ellipse rx="52" ry="15" fill="#3f8a55"/><path d="M0 0L46 -9A52 15 0 0 1 52 0Z" fill="#2a6a44"/>', s);
    const bloom = (x, y, s) => at(x, y, '<path d="M0 0C-4 -30 2 -50 0 -78" stroke="#2f6b45" stroke-width="5" fill="none"/><g transform="translate(0 -84)"><path d="M0 8C-34 4 -40 -18 -38 -26C-24 -24 -10 -10 0 8C10 -10 24 -24 38 -26C40 -18 34 4 0 8Z" fill="#f19ab8"/><path d="M0 8C-24 -8 -22 -34 -16 -44C-6 -36 0 -16 0 8C0 -16 6 -36 16 -44C22 -34 24 -8 0 8Z" fill="#fbc7d8"/><path d="M0 8C-10 -14 -8 -40 0 -52C8 -40 10 -14 0 8Z" fill="#fff0f5"/></g>', s);
    return [
      sky('#3d8f86', '#97cdb0', '#e9f0c4', '#fdf3cf') + sun(1060, 400, 52, '#fffbe4', '#fff3c0') + streaks(480, 190, 420, '#fff', 0.55),
      row([[140, 700, 300, 300], [420, 700, 240, 210], [820, 700, 250, 170], [1180, 700, 260, 240], [1460, 700, 320, 330]], '#9cc6a4', '#7aaf93', '#8abf87') + mist(600, 160, '#f5f5d6', 0.85),
      row([[260, 726, 360, 440], [1330, 726, 380, 480]], '#649a74', '#417a62', '#79ae5f') + karst(560, 726, 230, 330, '#5c9270', '#386f5b', '#79ae5f')
        + line('M508 716L540 664L512 616L552 566L528 516L556 470L550 420', '#f3ecd4', 6) + at(552, 402, '<path d="M-20 0V-24H20V0Z" fill="#d8b98a"/><path d="M-34 -20Q-20 -26 0 -46Q20 -26 34 -20Z" fill="#a33c2b"/><path d="M-13 -38V-52H13V-38Z" fill="#d8b98a"/><path d="M-26 -50Q-14 -56 0 -74Q14 -56 26 -50Z" fill="#b8452f"/>'),
      water(716, '#a9d6b0', '#1f6a5a') + path('M0 724C260 716 420 772 380 830S120 900 0 900ZM1600 720C1330 712 1180 760 1240 826S1500 890 1600 884Z', fade('#d9cf5a', '#6ea04a')) + repeat(60, (i) => { const left = i % 2; const x = left ? between(0, 350) : between(1260, 1600); const y = between(742, 870); return `<path d="M${x | 0} ${y | 0}l5 -24M${(x | 0) + 8} ${y | 0}l0 -28M${(x | 0) + 16} ${y | 0}l-4 -24" stroke="#f0e07a" stroke-width="3" opacity=".7"/>`; }) + sampan(800, 836, 1.35, '#8c2f39'),
      [[90, 960, 1.4], [250, 985, 1.1], [1330, 975, 1.3], [1500, 950, 1.5], [1180, 992, 1], [420, 996, 0.9]].map(([x, y, s]) => lotus(x, y, s)).join('') + bloom(170, 965, 1.35) + bloom(1420, 970, 1.5) + bloom(330, 994, 0.9) + bloom(1260, 996, 0.85),
    ];
  },

  taxua(k) {
    const { sky, sun, ridge, billow, peak, line, person, at, repeat, next, streaks, fade } = k;
    const flower = (x, y, s) => at(x, y, `${[0, 72, 144, 216, 288].map((turn) => `<ellipse cy="-9" rx="7" ry="10" fill="#fff" transform="rotate(${turn})"/>`).join('')}<circle r="4" fill="#f3b63f"/>`, s);
    return [
      sky('#43407e', '#a7558a', '#f08268', '#ffc98a', '#ffe7b6') + sun(800, 440, 60, '#fff4cf', '#ffd98c') + streaks(380, 230, 420, '#ffd9c0', 0.45) + streaks(1240, 270, 420, '#ffd9c0', 0.4, 'troi2'),
      ridge(620, 150, 190, fade('#7c5a93', '#c98299'), 0.35) + billow(600, 74, '#ffe9d2', '#f7b79a/0'),
      ridge(740, 200, 260, fade('#5b4a83', '#9a6a93'), 0.4) + billow(690, 92, '#fff1df', '#f5c3a6/0', 'troi2'),
      peak(884, 520, 190, 800, '#7fa07a', '#4a6f68') + peak(742, 560, 280, 860, '#6d9a6a', '#386159') + billow(742, 70, '#fff0dc', '#ffd2b4/0')
        + peak(900, 640, 400, 1000, '#5d9058', '#2a5449') + billow(866, 84, '#fff4e4', '#ffd9bd/0', 'troi2') + peak(700, 716, 620, 1080, '#4f8a50', '#1f473f')
        + line('M884 524C860 556 780 548 748 566S830 610 896 646S760 690 706 722S640 800 700 860S820 930 800 1000', '#f6e7bb', 9) + person(752, 566, 0.62, '#d9352b') + person(892, 646, 0.8, '#f2c14e') + person(704, 724, 1.1, '#2f86a6') + person(660, 776, 1.25, '#d9352b'),
      billow(992, 96, '#fffaf0', '#ffe3cb', 'troi2') + line('M-20 1000C120 900 210 820 400 770M120 912C190 860 200 800 180 730M250 838C330 830 380 850 440 900', '#4a2f33', 13) + repeat(44, (i) => { const t = next(); const base = [[-20 + t * 420, 1000 - t * 230], [120 + t * 62, 912 - t * 180], [250 + t * 190, 838 + t * 60]][i % 3]; return flower(base[0] + (next() - 0.5) * 46, base[1] + (next() - 0.5) * 46, 0.9 + next() * 0.9); }),
    ];
  },

  bangioc(k) {
    const { sky, sun, ridge, mist, path, repeat, between, water, sampan, fade, streaks, line, at, next } = k;
    const fall = (x, top, w, h) => `<path d="M${x} ${top}Q${x + w / 2} ${top - 12} ${x + w} ${top}L${x + w + 14} ${top + h}H${x - 14}Z" fill="${fade('#ffffff', '#d7f1ee', '#ffffff')}"/>${repeat(Math.round(w / 15), (i) => line(`M${x + 8 + i * 15} ${top + 6}L${x + 2 + i * 15.6} ${top + h - 6}`, i % 2 ? '#8fd0cd' : '#ffffff', 4, ' class="do" opacity=".75"'))}`;
    const bush = (x, y, s) => at(x, y, '<path d="M-60 14C-74 -14 -46 -34 -30 -28C-22 -54 22 -56 30 -30C52 -36 74 -10 60 14Z" fill="#3f8a4c"/><path d="M4 14C10 -20 24 -34 30 -30C52 -36 74 -10 60 14Z" fill="#27653f"/><path d="M-44 -6C-40 -20 -30 -24 -22 -20" stroke="#7fbf62" stroke-width="6" fill="none" stroke-linecap="round"/>', s);
    const rock = (d, dark) => path(d, dark ? '#2f6a4b' : '#4f8f55');
    return [
      sky('#1f7f93', '#86cdc4', '#f3f0c8') + sun(1080, 260, 46, '#fffbe0', '#fff2b8') + streaks(480, 170, 420, '#fff', 0.6) + streaks(1300, 330, 320, '#fff', 0.45, 'troi2'),
      ridge(560, 220, 130, fade('#7db7a0', '#a9d0ab'), 0.3) + mist(470, 180, '#eff5d8', 0.8),
      ridge(600, 130, 170, fade('#4d946b', '#3f7f58'), 0.35) + rock('M0 560C160 520 300 540 420 556H1180C1320 536 1460 516 1600 548V760H0Z', true) + fall(470, 548, 130, 128) + fall(640, 540, 210, 136) + fall(890, 550, 90, 124) + fall(1010, 546, 150, 130) + path('M596 566L624 536L650 566L640 690H592ZM850 566L872 534L896 566L884 690H846ZM976 566L996 540L1016 566V690H974Z', '#2c6547') + [[622, 560, 0.62], [872, 556, 0.6], [996, 560, 0.5], [440, 566, 0.9], [1190, 562, 0.9], [330, 572, 1.2], [1310, 566, 1.3], [200, 566, 1.1], [1440, 560, 1.2]].map((b) => bush(...b)).join(''),
      rock('M0 676H1600V850H0Z', true) + path('M330 690C420 660 540 676 640 672H1040C1140 676 1240 664 1330 700L1290 850H370Z', '#3a7a50') + fall(430, 680, 210, 176) + fall(690, 672, 260, 186) + fall(1000, 682, 190, 172) + path('M630 706L664 664L702 706L692 870H634ZM940 706L972 664L1008 706L998 870H944Z', '#28603f') + [[666, 696, 0.8], [974, 698, 0.78], [404, 700, 1], [1216, 702, 1.1], [300, 706, 1.4], [1330, 712, 1.4], [662, 846, 0.7], [972, 848, 0.72]].map((b) => bush(...b)).join('') + water(846, '#7fd3c8', '#127a7d') + `<g fill="#fff">${repeat(46, () => `<circle class="lap" cx="${between(390, 1230) | 0}" cy="${between(832, 868) | 0}" r="${between(8, 26) | 0}" opacity=".5"/>`)}</g>` + mist(770, 150, '#ffffff', 0.6),
      sampan(760, 938, 1.2, '#c8452e') + path('M0 1000V800C90 820 170 900 210 1000ZM1600 1000V780C1500 810 1410 900 1370 1000Z', '#1d4a35') + repeat(30, (i) => { const left = i % 2; const x = left ? between(-10, 210) : between(1390, 1610); const y = between(720, 940); return at(x, y, `<path d="M0 0C${left ? 40 : -40} -22 ${left ? 86 : -86} -20 ${left ? 118 : -118} 8C${left ? 80 : -80} -4 ${left ? 40 : -40} 0 0 0Z" fill="${['#2f7a4a', '#4f9a55', '#1f5a3c'][(next() * 3) | 0]}"/>`); }),
    ];
  },

  hoian(k) {
    const { sky, sun, ridge, repeat, between, at, water, path, fade, sampan, n = Math.round, next, stars } = k;
    const house = (x, w, h, wall, side) => at(x, 742, `<rect x="0" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${w * 0.62}" y="${-h}" width="${w * 0.38}" height="${h}" fill="${side}"/><path d="M-14 ${-h}L${w * 0.16} ${-h - 46}H${w * 0.84}L${w + 14} ${-h}Z" fill="#7a3a30"/><path d="M-14 ${-h}H${w + 14}V${-h + 9}H-14Z" fill="#4f2430"/>${[0.14, 0.42, 0.7].map((t) => `<rect x="${w * t}" y="${-h + 34}" width="${w * 0.17}" height="44" rx="3" fill="#ffdf8c"/><path d="M${w * t} ${-h + 56}h${w * 0.17}M${w * (t + 0.085)} ${-h + 34}v44" stroke="#8a4a2e" stroke-width="3"/>`).join('')}<rect x="${w * 0.1}" y="-84" width="${w * 0.8}" height="84" fill="#5a2a35"/><rect x="${w * 0.18}" y="-74" width="${w * 0.64}" height="74" fill="#ffb84d"/><path d="M${w * 0.5} -74V0" stroke="#5a2a35" stroke-width="4"/>`);
    const lamp = (x, y, s, color) => at(x, y, `<g class="lac"><path d="M0 -16V-2" stroke="#2a1530" stroke-width="3"/><circle cy="24" r="52" fill="${color}" opacity=".18"/><path d="M-12 -2H12L30 24L12 50H-12L-30 24Z" fill="${color}"/><path d="M-5 -2H5L11 24L5 50H-5L-11 24Z" fill="#fff" opacity=".35"/><path d="M-12 -2H12M-12 50H12" stroke="#5a2a1e" stroke-width="4"/><path d="M0 50V74" stroke="${color}" stroke-width="5"/></g>`, s);
    const colors = ['#e8432f', '#f7b32b', '#f0739a', '#58b6a8', '#f58a3c', '#8f6bd1'];
    const string = (y, sag, from, to, count, s) => `<path d="M${from} ${y}Q${(from + to) / 2} ${y + sag * 2} ${to} ${y}" fill="none" stroke="#2a1530" stroke-width="3"/>${repeat(count, (i) => { const t = (i + 0.5) / count; return lamp(from + (to - from) * t, y + sag * 4 * t * (1 - t) + 14, s, colors[(i + count) % 6]); })}`;
    return [
      sky('#241d4f', '#5a2f73', '#b84c74', '#f28a5b', '#ffc27a') + stars(50, 330) + sun(800, 560, 50, '#ffe6ae', '#ffb26b'),
      ridge(650, 120, 200, fade('#6a3a70', '#a85577'), 0.3) + repeat(9, (i) => `<rect x="${i * 180 - 20}" y="${between(590, 640) | 0}" width="150" height="180" fill="#7c4168"/>`),
      house(-60, 230, 190, '#f2b544', '#d6932f') + house(180, 200, 230, '#efa63a', '#cc8428') + house(390, 170, 176, '#f7c65a', '#dba23a') + house(1050, 180, 186, '#f7c65a', '#dba23a') + house(1240, 210, 236, '#f0a83c', '#cf8829') + house(1460, 230, 196, '#f4b94b', '#d79632'),
      water(738, '#8a4a76', '#1d1a42', '#ffd48a') + at(800, 760, '<path d="M-262 0C-250 -58 -170 -84 0 -84S250 -58 262 0H176C160 -44 96 -52 84 0H40C26 -46 -26 -46 -40 0H-84C-96 -52 -160 -44 -176 0Z" fill="#8f7a72"/><path d="M-262 0C-250 -58 -170 -84 0 -84V-70C-160 -70 -230 -48 -244 0Z" fill="#b39b8c"/><path d="M-196 -78V-150H196V-78C120 -92 -120 -92 -196 -78Z" fill="#a03a2c"/><path d="M-176 -86V-140H-126V-90ZM-108 -92V-140H-58V-95ZM58 -95V-140H108V-92ZM126 -90V-140H176V-86Z" fill="#ffcf70"/><path d="M-44 -96V-164H44V-96Z" fill="#c1492f"/><path d="M-24 -96V-146H24V-96Z" fill="#ffdf8c"/><path d="M-226 -146C-190 -156 -170 -182 -156 -192H156C170 -182 190 -156 226 -146Z" fill="#5a3a48"/><path d="M-226 -146C-190 -156 -170 -182 -156 -192H-20L-34 -146Z" fill="#7a4f5a"/><path d="M-70 -186C-50 -194 -40 -214 -30 -224H30C40 -214 50 -194 70 -186Z" fill="#6d4350"/><path d="M-160 -196Q0 -206 160 -196" stroke="#e9b04c" stroke-width="6" fill="none"/>') + `<path d="M560 770H1040L980 1000H620Z" fill="#ffb84d" opacity=".16"/>` + sampan(520, 884, 1.15, '#d9352b', 'nhap2') + repeat(26, () => { const x = between(60, 1540); const y = between(800, 980); const c = colors[(next() * 6) | 0]; return `<g class="lap"><circle cx="${n(x)}" cy="${n(y)}" r="24" fill="${c}" opacity=".22"/><path d="M${n(x) - 12} ${n(y) - 6}h24l-5 13h-14z" fill="${c}"/><circle cx="${n(x)}" cy="${n(y) - 9}" r="5" fill="#fff2b8"/></g>`; }),
      string(330, 46, -40, 760, 7, 1.15) + string(300, 60, 760, 1640, 7, 1.25),
    ];
  },

  phongnha(k) {
    const { sky, sun, karst, mist, water, path, repeat, between, fade, at, next } = k;
    const teeth = (y, count, min, max, fill, up) => repeat(count, (i) => { const x = (i + between(0.1, 0.9)) * (1600 / count); const w = between(26, 70); const edge = Math.abs(x - 800) / 800; const h = between(min, max) * (0.28 + edge * 1.05); return `<path d="M${x - w | 0} ${y}Q${x - w * 0.24 | 0} ${y + (up ? -h : h) * 0.4 | 0} ${x | 0} ${y + (up ? -h : h) | 0}Q${x + w * 0.24 | 0} ${y + (up ? -h : h) * 0.4 | 0} ${x + w | 0} ${y}Z" fill="${fill}"/>`; });
    const mouth = 'M0 0H1600V1000H0ZM470 760C420 610 470 470 600 392S930 330 1040 420S1190 640 1130 760Z';
    return [
      sky('#ffe6a3', '#fbd98a', '#bfe0b0', '#7fc3a5') + sun(830, 470, 56, '#fffdf0', '#fff6cf'),
      karst(610, 760, 220, 230, '#8dc39a', '#69a888', '#9fd08a') + karst(980, 760, 260, 280, '#7fb98f', '#5a9b7c', '#97c97f') + karst(800, 760, 160, 130, '#a5d2a4', '#7fb796', '#b0d995') + mist(620, 150, '#fff6d2', 0.9),
      path(mouth, fade('#23405e', '#3a5f74', '#1d3a4c'), ' fill-rule="evenodd"') + path('M470 760C420 610 470 470 600 392S930 330 1040 420S1190 640 1130 760H1180C1250 620 1180 440 1070 360S640 300 540 370S360 620 420 760Z', '#6f8f92') + path('M470 760C420 610 470 470 600 392S930 330 1040 420C940 366 700 380 620 440S480 640 500 760Z', '#a9b89f'),
      water(752, '#7fc6b0', '#0c2b3c', '#fff0b0') + path('M600 756H1010L1120 1000H480Z', fade('#fff3b8/.7', '#fff3b8/0')) + path('M830 470L330 1000H560ZM850 480L1060 1000H1270Z', '#fff6cf', ' opacity=".1"') + at(800, 846, '<g class="nhap"><ellipse cy="14" rx="150" ry="10" fill="#03141d" opacity=".5"/><path d="M-160 -26C-110 2 110 2 160 -26C140 14 90 24 0 24S-140 14 -160 -26Z" fill="#d9352b"/><path d="M-160 -26C-110 2 110 2 160 -26C110 -8 -110 -8 -160 -26Z" fill="#f2efe4"/><path d="M-96 -14V-74M96 -14V-74" stroke="#23292f" stroke-width="5"/><path d="M-116 -70Q0 -96 116 -70V-62H-116Z" fill="#2f86a6"/></g>') + [-70, -30, 12, 54].map((x, i) => at(800 + x, 834, `<circle cy="-30" r="8" fill="#d9a77c"/><path d="M-11 0C-12 -18 -6 -22 0 -22S12 -18 11 0Z" fill="${['#f2c14e', '#e8743b', '#58b6a8', '#f0739a'][i]}"/>`)).join(''),
      path('M0 0H1600V190C1380 250 1230 180 1060 214S700 176 520 220S180 262 0 200Z', '#0e2233') + teeth(180, 26, 90, 330, '#0e2233', false) + path('M0 1000V900C140 860 260 920 420 1000ZM1600 1000V880C1450 850 1320 910 1190 1000Z', '#0a1a28') + repeat(12, (i) => { const x = i % 2 ? between(0, 330) : between(1270, 1600); const h = between(80, 230); return `<path d="M${x - 34 | 0} 1000Q${x - 8 | 0} ${1000 - h * 0.5 | 0} ${x | 0} ${1000 - h | 0}Q${x + 10 | 0} ${1000 - h * 0.5 | 0} ${x + 38 | 0} 1000Z" fill="#0a1a28"/>`; }),
    ];
  },

  lyson(k) {
    const { sky, sun, streaks, water, path, line, repeat, at, fade, birds, between, side } = k;
    const beam = side('#fff0b0', '#fff0b0/0');
    const plot = (x, y, w, h, color) => `<path d="M${x} ${y}h${w}l${h * 0.5} ${h}h${-w - 8}z" fill="${color}" stroke="#f0e6cf" stroke-width="4"/>${repeat(5, (i) => `<path d="M${x + 8 + i * 4} ${y + h * (0.16 + i * 0.18)}h${w - 10}" stroke="#fff" stroke-width="3" opacity=".28"/>`)}`;
    return [
      sky('#3a2f6b', '#8e4a86', '#e56f6e', '#ffb072', '#ffe0a0') + sun(1010, 520, 82, '#fff0bd', '#ffcf7e') + streaks(460, 250, 460, '#ffc9a8', 0.5) + streaks(1200, 300, 420, '#ffc9a8', 0.45, 'troi2') + birds(560, 340, 1.1, '#3a2f4b'),
      water(604, '#f29a72', '#43427c', '#ffe6b0') + path('M0 604C60 580 150 570 220 604ZM1330 604C1390 570 1480 566 1560 604Z', '#6d4a80'),
      path('M330 700C420 650 500 560 580 494C620 468 650 480 690 500C760 530 850 524 910 498C950 478 980 474 1010 500C1090 570 1180 660 1290 700Z', fade('#8a5a5e', '#4f3f5e')) + path('M600 492C660 520 740 548 800 548S940 520 992 492C960 474 930 486 900 500C850 524 760 530 690 500C650 480 625 474 600 492Z', '#3a2b46') + path('M330 700C420 650 500 560 580 494C600 480 616 476 632 478C600 560 560 640 520 700Z', '#b87a66') + at(1108, 634, `<path d="M-13 0L-9 -108H9L13 0Z" fill="#fbf3e2"/><path d="M-12 -28L-11 -54H11L12 -28ZM-10 -78L-9.500 -98H9.500L10 -78Z" fill="#d9352b"/><path d="M-15 -108H15V-114H-15ZM-8 -114V-132H8V-114ZM-12 -132L0 -146L12 -132Z" fill="#33294a"/><path class="lap" d="M8 -124L330 -190V-60Z" fill="${beam}" opacity=".7"/>`),
      path('M0 1000V740C300 690 560 690 800 694S1320 692 1600 744V1000Z', fade('#e8c98a', '#b98a58')) + [[250, 730, 190, 52, '#8fae5a'], [470, 722, 180, 50, '#6f9a52'], [680, 720, 200, 52, '#a4bd66'], [910, 722, 180, 50, '#7ea557'], [1120, 730, 190, 52, '#94b35c'], [190, 796, 230, 66, '#6f9a52'], [450, 786, 220, 66, '#a4bd66'], [700, 784, 230, 68, '#7ea557'], [960, 786, 220, 66, '#8fae5a'], [1210, 798, 220, 64, '#6a9450'], [140, 878, 280, 84, '#94b35c'], [450, 868, 270, 86, '#7ea557'], [750, 868, 280, 88, '#a4bd66'], [1060, 870, 270, 84, '#6f9a52'], [1360, 880, 240, 80, '#8fae5a']].map((row) => plot(...row)).join(''),
      repeat(20, (i) => { const x = i < 10 ? between(-10, 400) : between(1200, 1610); return at(x, 1004, `<path d="M0 0C-6 -40 -22 -78 -40 -104M0 0C0 -50 2 -92 0 -130M0 0C6 -40 24 -74 44 -96" stroke="${i % 2 ? '#2f5a3a' : '#477a45'}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-17 -8C-16 -26 -6 -34 0 -42C6 -34 16 -26 17 -8C10 2 -10 2 -17 -8Z" fill="#fff6ea"/><path d="M-6 -4C-8 -18 -2 -30 0 -40M6 -4C8 -18 2 -30 0 -40" stroke="#d6b7c4" stroke-width="2.500" fill="none"/>`, between(0.8, 1.35)); }) + line('M0 996H1600', '#7a5a3c', 14),
    ];
  },

  gandadia(k) {
    const { sky, sun, streaks, water, path, repeat, between, fade, birds } = k;
    const column = (x, y, r, tone) => { const h = 1000 - y + 20; const [top, left, right] = [['#7a8791', '#4c5963', '#323d47'], ['#8d9aa3', '#5a6771', '#3a454f'], ['#6b7882', '#434f59', '#2a343d']][tone]; return `<path d="M${x - r} ${y}V${y + h}H${x}V${y + r * 0.5}L${x - r * 0.5} ${y + r * 0.5}Z" fill="${left}"/><path d="M${x} ${y + r * 0.5}V${y + h}H${x + r}V${y}L${x + r * 0.5} ${y + r * 0.5}Z" fill="${right}"/><path d="M${x - r} ${y}L${x - r * 0.5} ${y - r * 0.5}H${x + r * 0.5}L${x + r} ${y}L${x + r * 0.5} ${y + r * 0.5}H${x - r * 0.5}Z" fill="${top}"/>`; };
    const field = (rows, r, height) => rows.map((base, row) => repeat(Math.ceil(1600 / (r * 1.5)) + 1, (i) => { const x = i * r * 1.5 + (row % 2 ? r * 0.75 : 0); return column(Math.round(x), Math.round(base - height(x) * between(0.72, 1.05)), r, (i * 7 + row * 5) % 3); })).join('');
    const splash = (x, y, s) => `<g class="nhap2" fill="#fff">${repeat(44, () => { const up = between(0, 1) ** 1.5; return `<circle cx="${x + between(-150, 150) * s * (1 - up * 0.55) | 0}" cy="${y + 26 - up * 190 * s | 0}" r="${(34 * (1 - up) ** 1.4 + 4) * s | 0}" opacity="${between(0.8, 1).toFixed(2)}"/>`; })}</g>`;
    return [
      sky('#0e7fa6', '#4fb8cc', '#b6e6dc', '#fff2c4') + sun(620, 420, 58, '#fffbe2', '#fff0ae') + streaks(1130, 180, 460, '#fff', 0.7) + streaks(420, 250, 320, '#fff', 0.5, 'troi2') + birds(980, 330, 1.2),
      path('M900 596C980 520 1100 500 1200 520S1420 470 1600 500V620H900Z', fade('#5f9f82', '#3f7f74')) + path('M0 596C100 560 220 566 330 600Z', '#5f9f82'),
      water(592, '#35b3c0', '#0b5f86') + repeat(4, (i) => `<path class="${i % 2 ? 'troi' : 'troi2'}" d="M-100 ${640 + i * 44}q50 -22 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0" fill="none" stroke="#e8fbf8" stroke-width="${5 + i * 2}" opacity=".7"/>`),
      splash(720, 770, 1.3) + splash(930, 790, 1.1) + field([800, 862], 40, (x) => 210 * Math.max(0, Math.abs((x - 800) / 800) - 0.16) + 26),
      field([948, 1030], 62, (x) => 420 * Math.max(0, Math.abs((x - 790) / 800) - 0.3) + 44),
    ];
  },

  phanrang(k) {
    const { sky, sun, streaks, path, at, repeat, fade, person, line, between } = k;
    const sheep = (x, y, s) => at(x, y, '<path d="M-14 0V-14M-6 0V-14M10 0V-14M18 0V-14" stroke="#4a3728" stroke-width="4"/><path d="M-22 -22C-26 -38 -10 -46 0 -42C10 -48 28 -40 25 -24C28 -10 -20 -8 -22 -22Z" fill="#fff6e4"/><ellipse cx="-27" cy="-32" rx="8" ry="6" fill="#4a3728"/>', s);
    return [
      sky('#5b2a6e', '#c2476e', '#f5835a', '#ffc277', '#ffe9b4') + sun(560, 430, 92, '#fff1c2', '#ffd27c') + streaks(1100, 220, 480, '#ffcfae', 0.55) + streaks(420, 260, 300, '#ffcfae', 0.4, 'troi2'),
      path('M0 700C200 600 330 640 480 600S800 540 960 590S1320 560 1600 640V1000H0Z', fade('#b5566a', '#e08a63')),
      path('M640 700C760 640 880 610 1010 606S1300 650 1420 720V1000H560Z', fade('#c86a4a', '#a34b3b')) + at(1010, 618, '<path d="M-86 0V-20H86V0Z" fill="#7a3328"/><path d="M-64 -20V-150H64V-20Z" fill="#c2603f"/><path d="M10 -20V-150H64V-20Z" fill="#8f3d2f"/><path d="M-64 -150H64L56 -166H-56ZM-48 -166V-222H48V-166Z" fill="#b45537"/><path d="M8 -166V-222H48V-166Z" fill="#84382b"/><path d="M-48 -222H48L40 -236H-40ZM-32 -236V-280H32V-236Z" fill="#b45537"/><path d="M6 -236V-280H32V-236Z" fill="#84382b"/><path d="M-32 -280L0 -326L32 -280Z" fill="#9c4632"/><path d="M-26 -20V-84Q0 -128 26 -84V-20Z" fill="#4a1d22"/><path d="M-36 -86Q0 -146 36 -86L26 -84Q0 -124 -26 -84Z" fill="#e58a5a"/><path d="M-64 -150L-70 -182L-54 -166ZM64 -150L70 -182L54 -166ZM-48 -222L-54 -248L-38 -236ZM48 -222L54 -248L38 -236Z" fill="#e58a5a"/><path d="M-50 -34V-140M-40 -34V-140M42 -34V-140M52 -34V-140" stroke="#6d2c26" stroke-width="4"/>', 1.12),
      path('M0 1000V800C180 720 330 700 470 716C640 736 700 800 860 806S1240 730 1600 700V1000Z', fade('#f3b469', '#d9813f')) + path('M470 716C640 736 700 800 860 806C760 850 600 900 430 1000H0V960C180 900 420 800 470 716Z', '#fbd08a') + repeat(9, (i) => line(`M${940 + i * 60} ${818 + i * 16}q70 -18 140 -6t150 -20`, '#b96a35', 4, ' opacity=".5"')) + person(640, 772, 1.05, '#d9352b') + person(596, 760, 0.95, '#2f86a6') + line('M640 776C680 810 720 850 700 900S620 970 640 1000', '#c97c3f', 10, ' stroke-dasharray="4 22"'),
      path('M0 1000V930C260 880 520 910 760 950S1260 900 1600 860V1000Z', fade('#e39a4f', '#b9652f')) + [[1130, 926, 1.5], [1210, 916, 1.7], [1300, 912, 1.45], [1390, 896, 1.6], [1064, 940, 1.2]].map(([x, y, s]) => sheep(x, y, s)).join('') + repeat(16, () => { const x = between(0, 420); return `<path d="M${x | 0} 1000q-8 -46 -30 -70M${x | 0} 1000q2 -56 4 -92M${x | 0} 1000q12 -44 32 -62" stroke="#8a4a2a" stroke-width="5" fill="none" stroke-linecap="round"/>`; }),
    ];
  },

  dalat(k) {
    const { sky, sun, peak, mist, pine, path, repeat, between, at, fade, streaks, next } = k;
    const woods = (count, y, s, lit, dark, gap) => repeat(count, (i) => { const x = i * (1700 / count) - 40 + between(-14, 14); return gap && x > gap[0] && x < gap[1] ? '' : pine(x, y + between(-14, 14), s * between(0.82, 1.2), lit, dark); });
    return [
      sky('#5a76b8', '#9fb6d8', '#f1cfd2', '#ffe9cf') + sun(1040, 370, 50, '#fffaf0', '#fff0d0') + streaks(460, 210, 460, '#fff', 0.6),
      peak(660, 372, 380, 800, '#a3abc9', '#7f8ab5') + peak(960, 330, 420, 800, '#97a0c4', '#6d7aab') + mist(600, 190, '#f7e4df', 0.95),
      woods(30, 742, 0.8, '#8fb0a8', '#6f968f') + mist(660, 140, '#f3e6e0', 0.85) + woods(24, 820, 1.1, '#5f8f7d', '#3f6f63', [520, 1080]),
      path('M0 1000V838C300 806 560 812 800 818S1300 806 1600 842V1000Z', fade('#6f9a63', '#3c6b4a')) + at(800, 822, `<path d="M-540 6H560" stroke="#4a3a34" stroke-width="9"/><path d="M-540 14H560" stroke="#8a7463" stroke-width="7" stroke-dasharray="12 14"/><g><path d="M250 -8H128V-86H250C300 -86 316 -50 316 -8Z" fill="#b3342b"/><path d="M128 -8H316V-26H128Z" fill="#7a1f22"/><rect x="146" y="-74" width="44" height="30" rx="4" fill="#fff0c4"/><path d="M262 -86V-124H284V-86Z" fill="#3a2a2a"/><path d="M256 -124H290V-134H256Z" fill="#5a4038"/><circle cx="308" cy="-46" r="9" fill="#ffe08a"/>${[-60, -250].map((x) => `<path d="M${x} -8V-80H${x + 176}V-8Z" fill="#e3b04b"/><path d="M${x} -8V-30H${x + 176}V-8Z" fill="#a4602f"/><path d="M${x - 6} -80H${x + 182}L${x + 170} -94H${x + 6}Z" fill="#6d3a2c"/>${[14, 54, 94, 134].map((d) => `<rect x="${x + d}" y="-70" width="28" height="30" rx="4" fill="#dff1f4"/>`).join('')}`).join('')}${[-226, -196, -110, -80, -36, -6, 80, 108, 156, 196, 240, 280].map((x) => `<circle cx="${x}" cy="-4" r="12" fill="#23292f"/><circle cx="${x}" cy="-4" r="4" fill="#c9b9a4"/>`).join('')}</g><g class="troi" fill="#fff" opacity=".85"><circle cx="262" cy="-154" r="18"/><circle cx="230" cy="-180" r="26"/><circle cx="184" cy="-200" r="32"/><circle cx="130" cy="-212" r="24"/></g>`),
      woods(5, 1010, 2.5, '#2f5f4c', '#183f38', [330, 1290]) + repeat(26, (i) => { const x = i * 66 - 20 + between(-14, 14); const y = between(940, 985); const c = ['#7f8fe0', '#b58ae0', '#e79ac8', '#9fb4f0'][(next() * 4) | 0]; return at(x, y, `<path d="M-50 20C-40 -12 -10 -20 0 -10C10 -20 40 -12 50 20Z" fill="#2f6a4a"/>${repeat(13, () => `<circle cx="${between(-30, 30) | 0}" cy="${between(-34, 10) | 0}" r="${between(8, 13) | 0}" fill="${c}" opacity="${between(0.75, 1).toFixed(2)}"/>`)}<circle cx="-10" cy="-20" r="6" fill="#fff" opacity=".6"/>`); }),
    ];
  },

  yokdon(k) {
    const { sky, sun, ridge, streaks, path, repeat, between, at, fade, line, birds, person } = k;
    const beast = '<path d="M20 120C18 60 70 30 140 32C180 30 205 38 222 50C238 30 268 30 282 52C294 72 290 92 282 104C284 130 290 160 300 178C304 190 294 198 286 190C274 176 266 150 260 122C252 128 244 130 236 128C232 150 230 180 230 214H196C196 190 194 172 188 160C160 168 120 168 98 160C92 178 92 196 92 214H56C58 190 52 170 44 156C30 146 22 136 20 120Z" fill="@"/><path d="M20 120C18 60 70 30 140 32C180 30 205 38 222 50C210 60 150 48 100 60C60 70 34 96 26 134C22 130 20 126 20 120Z" fill="#fff" opacity=".14"/><path d="M130 164C128 184 128 200 128 214H104C106 196 104 178 100 160ZM176 164C178 184 178 200 178 214H158C158 196 156 180 152 166Z" fill="#241c2c"/><path d="M214 56C188 58 178 98 198 124C218 128 236 106 238 82C238 66 230 54 214 56Z" fill="#3d3142"/><path d="M262 110C272 118 284 116 292 106" stroke="#fff3d6" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 98C8 116 8 138 14 160" stroke="@" stroke-width="6" fill="none"/><circle cx="256" cy="74" r="4.500" fill="#fff3d6"/>';
    const elephant = (x, y, s, color) => at(x, y, beast.replaceAll('@', color), s);
    const tree = (x, y, h, s, dark) => at(x, y, `<path d="M-20 0C-10 ${-h * 0.4} -12 ${-h * 0.7} -8 ${-h}H8C12 ${-h * 0.7} 8 ${-h * 0.4} 24 0Z" fill="${dark}"/><path d="M-4 ${-h * 0.7}C-40 ${-h * 0.86} -80 ${-h * 0.94} -110 ${-h * 1.02}M4 ${-h * 0.76}C40 ${-h * 0.9} 70 ${-h} 112 ${-h * 1.06}" stroke="${dark}" stroke-width="10" fill="none"/><g class="gio" fill="${dark}"><ellipse cx="-106" cy="${-h * 1.04}" rx="96" ry="36"/><ellipse cx="0" cy="${-h * 1.12}" rx="130" ry="46"/><ellipse cx="112" cy="${-h * 1.08}" rx="98" ry="36"/></g>`, s);
    return [
      sky('#8a2f4e', '#e0563f', '#f99a3f', '#ffd36b', '#fff0b4') + sun(820, 520, 128, '#fff2bd', '#ffd35e') + streaks(430, 240, 440, '#ffd29a', 0.55) + streaks(1220, 290, 380, '#ffd29a', 0.45, 'troi2') + birds(980, 330, 1.2, '#5a1f33'),
      ridge(640, 90, 220, fade('#d9733f', '#f2a04a'), 0.3),
      ridge(720, 70, 160, fade('#a8482f', '#c9652f'), 0.35) + tree(330, 740, 260, 0.8, '#7a2f2c') + tree(1310, 745, 270, 0.85, '#7a2f2c') + tree(1130, 730, 190, 0.6, '#93402f'),
      path('M0 1000V800C300 770 620 790 860 786S1330 770 1600 806V1000Z', fade('#7a3a28', '#3d2226')) + elephant(560, 520, 1.5, '#5a4756') + elephant(930, 678, 0.78, '#6b5665') + person(1180, 832, 1.05, '#2f5f7a'),
      tree(60, 1010, 560, 1.15, '#2a1822') + tree(1560, 1010, 520, 1.1, '#2a1822') + repeat(150, (i) => { const x = i * 11 + between(-4, 4); const h = between(40, 130) * (Math.abs(x - 800) > 380 ? 1.2 : 0.62); return line(`M${x | 0} 1004q${between(-8, 8) | 0} ${-h * 0.6 | 0} ${between(-26, 26) | 0} ${-h | 0}`, i % 4 ? '#2a1822' : '#a35a2c', 5); }),
    ];
  },

  mangden(k) {
    const { sky, stars, sun, ridge, pine, repeat, between, at, path, fade, mist } = k;
    const woods = (count, y, s, lit, dark, gap) => repeat(count, (i) => { const x = i * (1700 / count) - 40 + between(-14, 14); return gap && x > gap[0] && x < gap[1] ? '' : pine(x, y + between(-12, 12), s * between(0.82, 1.2), lit, dark); });
    return [
      sky('#0b1a3f', '#1d3a6b', '#3f6a8c', '#8fb3a6') + stars(130, 560) + sun(1090, 250, 44, '#fff6d8', '#cfe0e8') + path('M0 340C300 220 620 300 900 180S1400 60 1600 110V200C1300 180 1100 300 860 330S300 380 0 450Z', '#dbe9f0', ' opacity=".12"'),
      ridge(660, 170, 230, fade('#2f567c', '#4f8090'), 0.35),
      woods(28, 770, 0.95, '#2a5a63', '#1a4250') + mist(680, 150, '#9fc0b8', 0.45),
      woods(16, 850, 1.35, '#1d4a48', '#113538', [500, 1100]) + path('M0 1000V836C300 812 560 820 800 822S1300 812 1600 840V1000Z', fade('#2f5a48', '#122c2c')) + at(800, 838, `<path d="M-150 -8V-46M-96 -8V-46M-40 -8V-46M40 -8V-46M96 -8V-46M150 -8V-46" stroke="#3a2118" stroke-width="13"/><path d="M-176 -42H176V-58H-176Z" fill="#8a5632"/><path d="M-150 -58V-120H150V-58Z" fill="#a86a3a"/><path d="M50 -58V-120H150V-58Z" fill="#7d4a2a"/><path d="M-28 -58V-112H28V-58Z" fill="#ffc75e"/>${[-124, -84, 60, 100].map((x) => `<rect x="${x}" y="-104" width="24" height="28" fill="#ffc75e"/>`).join('')}<path d="M-196 -112C-160 -190 -118 -330 -84 -430H84C118 -330 160 -190 196 -112Z" fill="#7a5230"/><path d="M20 -430H84C118 -330 160 -190 196 -112H40C44 -220 36 -330 20 -430Z" fill="#543620"/><path d="M-90 -430H90L104 -452H-104Z" fill="#c98a4a"/><path d="M-96 -452L-112 -482L-84 -466L-64 -486L-44 -466L-22 -488L0 -466L22 -488L44 -466L64 -486L84 -466L112 -482L96 -452Z" fill="#e0a45c"/><path d="M-178 -152H178M-158 -204H158M-138 -262H138M-116 -326H116" stroke="#e0a45c" stroke-width="5" opacity=".7"/><path d="M-116 -326l14 -22l14 22l14 -22l14 22l14 -22l14 22l14 -22l14 22l14 -22l14 22l14 -22l14 22l14 -22l14 22l14 -22l14 22l8 -14" stroke="#e8432f" stroke-width="5" fill="none"/><path d="M-20 -8L-10 -58M22 -8L10 -58M-18 -20H20M-15 -34H16" stroke="#c98a4a" stroke-width="6"/>`, 0.94) + `<circle cx="560" cy="880" r="150" fill="#ff9a3c" opacity=".18" class="lap"/>` + at(560, 900, '<path d="M-44 6L40 -12M-40 -12L44 6" stroke="#3a2118" stroke-width="13" stroke-linecap="round"/><g class="lap"><path d="M0 -100C30 -60 42 -40 34 -14C26 4 -26 4 -34 -14C-42 -40 -10 -52 0 -100Z" fill="#ff7a2f"/><path d="M2 -62C18 -40 22 -26 16 -10C10 2 -12 2 -17 -10C-20 -26 -4 -34 2 -62Z" fill="#ffd34f"/></g>') + [[470, 904, '#c8452e'], [506, 922, '#2f5f7a'], [634, 916, '#a87a2c'], [668, 900, '#7a2f4e']].map(([x, y, coat]) => at(x, y, `<path d="M-15 0C-18 -26 -8 -38 0 -38S18 -26 15 0Z" fill="${coat}"/><circle cy="-46" r="9" fill="#d9a77c"/><path d="M-9 -48C-8 -58 8 -58 9 -48Z" fill="#1a1a24"/>`, 1.1)).join(''),
      woods(5, 1020, 2.9, '#0f3032', '#081f25', [300, 1330]) + repeat(26, () => `<circle class="lap" cx="${between(380, 1300) | 0}" cy="${between(760, 990) | 0}" r="4" fill="#ffe98a"/>`),
    ];
  },

  cairang(k) {
    const { sky, sun, streaks, water, palm, repeat, between, at, path, fade, next, sampan } = k;
    const fruit = (kind) => ({ khom: ['#f0a52e', '#4f8a3f'], dua: ['#5fa04a', '#e8432f'], cam: ['#f5822f', '#ffd34f'], bi: ['#e0752c', '#8fae5a'] })[kind];
    const boat = (x, y, s, kind, hull, klass) => { const [a, b] = fruit(kind); return `<g class="${klass}">${at(x, y, `<ellipse cy="26" rx="210" ry="13" fill="#4a2a1a" opacity=".28"/><path d="M118 -40V-330" stroke="#6d4a2c" stroke-width="7"/><g class="lac" transform="translate(118 -322)">${repeat(3, (i) => `<g transform="translate(0 ${i * 44})"><circle cx="-11" cy="12" r="17" fill="${a}"/><circle cx="13" cy="16" r="15" fill="${b}"/></g>`)}</g><path d="M-20 -40V-96C-20 -122 96 -122 96 -96V-40Z" fill="#c9a25e"/><path d="M-20 -96C-20 -122 96 -122 96 -96V-86H-20Z" fill="#8a6a3a"/>${repeat(26, () => `<circle cx="${between(-150, -30) | 0}" cy="${between(-74, -34) | 0}" r="15" fill="${next() > 0.35 ? a : b}"/>`)}<path d="M-206 -72C-170 -30 150 -28 214 -84L176 26H-150Z" fill="${hull}"/><path d="M-206 -72C-170 -30 150 -28 214 -84L208 -66C150 -12 -170 -14 -200 -58Z" fill="#f2efe4"/><path d="M176 -46L204 -62L196 -34Z" fill="#d9352b"/><ellipse cx="170" cy="-24" rx="14" ry="9" fill="#fff"/><circle cx="173" cy="-24" r="5" fill="#23292f"/><path d="M-196 -54C-206 -70 -216 -76 -226 -78" stroke="#23292f" stroke-width="5"/>`, s)}</g>`; };
    const vendor = (x, y, s, coat) => at(x, y, `<path d="M-20 0C-22 -40 -12 -54 0 -54S22 -40 20 0Z" fill="${coat}"/><circle cy="-64" r="11" fill="#d9a77c"/><path d="M-30 -64L0 -92L30 -64Z" fill="#f3dfa8"/><path d="M0 -92L30 -64H6Z" fill="#d9bd7c"/>`, s);
    return [
      sky('#f2703f', '#fb9c4a', '#ffc960', '#ffe99a', '#fff7d2') + sun(800, 500, 96, '#fffbe0', '#ffe27a') + streaks(420, 230, 440, '#fff0c4', 0.6) + streaks(1230, 190, 400, '#fff0c4', 0.5, 'troi2'),
      path('M0 632C100 596 200 610 300 600S520 616 640 606S980 616 1100 602S1420 612 1600 596V700H0Z', fade('#a87a3a', '#8a6a3a')) + repeat(12, (i) => palm(i * 142 + between(-20, 20), 624, between(70, 120), between(-16, 16), 0.72, '#7f7a3a', '#6d6a34', '#7a5a34')),
      [[60, 1], [230, 0.9], [1290, 0.95], [1470, 1.05]].map(([x, s]) => at(x, 668, '<path d="M-70 0V-40M-24 0V-40M24 0V-40M70 0V-40" stroke="#4a3020" stroke-width="7"/><path d="M-84 -36V-104H84V-36Z" fill="#b5763c"/><path d="M20 -36V-104H84V-36Z" fill="#8a5530"/><path d="M-102 -100L-68 -146H68L102 -100Z" fill="#7a4a38"/><path d="M-30 -36V-88H4V-36Z" fill="#4a2a20"/><rect x="34" y="-88" width="30" height="26" fill="#ffe08a"/>', s)).join(''),
      water(656, '#fbc765', '#8a5a3a', '#fff3c0') + `<path d="M730 660H870L960 1000H640Z" fill="#fff7d2" opacity=".35"/>` + boat(1010, 760, 0.82, 'dua', '#2f7a6a', 'nhap2') + boat(560, 774, 0.86, 'cam', '#3a5f9a', 'nhap') + boat(790, 878, 1.12, 'khom', '#b8402c', 'nhap2') + vendor(850, 836, 1.05, '#6a4a9a') + vendor(610, 738, 0.8, '#2f7a4a'),
      sampan(1230, 950, 1.35, '#7a2f4e') + sampan(380, 966, 1.2, '#2f6f4a', 'nhap2') + palm(60, 1030, 560, 120, 1.25, '#3f6b3a', '#27502f', '#4a2f22') + palm(1560, 1040, 520, -110, 1.25, '#3f6b3a', '#27502f', '#4a2f22'),
    ];
  },

  datmui(k) {
    const { sky, sun, streaks, water, path, repeat, between, at, fade, birds, line } = k;
    const mangrove = (x, y, s, leaf, dark, root) => at(x, y, `<g stroke="${root}" fill="none" stroke-linecap="round">${repeat(9, (i) => `<path d="M0 -96C${(i - 4) * 9} -80 ${(i - 4) * 22} -50 ${(i - 4) * 27} 0" stroke-width="${i === 4 ? 11 : 6}"/>`)}<path d="M0 -90V-170" stroke-width="13"/></g><g class="gio"><path d="M-104 -150C-120 -196 -84 -226 -52 -222C-40 -262 40 -266 54 -224C92 -228 122 -190 102 -150C60 -134 -60 -134 -104 -150Z" fill="${leaf}"/><path d="M10 -142C40 -160 54 -190 54 -224C92 -228 122 -190 102 -150C80 -142 40 -140 10 -142Z" fill="${dark}"/></g>`, s);
    return [
      sky('#0c6a80', '#3fa7a8', '#a9dcc0', '#ffedb0') + sun(1060, 450, 70, '#fff8d8', '#ffe79a') + streaks(440, 200, 440, '#f6fff6', 0.6) + birds(560, 330, 1.2),
      water(610, '#8fd3bf', '#1f7f86') + path('M0 616C80 590 180 586 260 616ZM1370 616C1430 588 1520 584 1600 610Z', '#3f8a76'),
      repeat(9, (i) => mangrove(i * 200 - 20, 700 + (i % 2) * 14, 0.8, '#4f9a68', '#357a58', '#6d5a44')),
      path('M420 880C480 820 640 806 800 806S1120 820 1180 880C1100 916 500 916 420 880Z', '#d8c59a') + at(800, 866, `<path d="M-250 -14C-190 8 190 10 262 -44L214 34C120 52 -140 52 -206 34Z" fill="#e6dfd0"/><path d="M40 6C130 2 220 -14 262 -44L214 34C160 46 90 50 40 50Z" fill="#bfb5a0"/><path d="M-20 -8V-368" stroke="#7a6a5a" stroke-width="9"/><path d="M-8 -26V-366C110 -300 176 -150 184 -46C120 -30 50 -24 -8 -26Z" fill="#ffffff"/><path d="M60 -30C74 -150 50 -270 -8 -366C110 -300 176 -150 184 -46C146 -36 102 -31 60 -30Z" fill="#d9e4e2"/><path d="M-36 -30V-292C-106 -230 -146 -130 -152 -50C-112 -38 -72 -32 -36 -30Z" fill="#f4f1e8"/><path d="M4 -150C60 -156 112 -164 150 -176M4 -132C64 -138 118 -146 160 -158" stroke="#2f86a6" stroke-width="7" fill="none" opacity=".75"/><text x="0" y="30" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="25" fill="#23292f">MŨI CÀ MAU</text><text x="68" y="-86" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="21" fill="#2f5f7a">8°37′30″ B</text>`) + at(430, 760, '<g class="nhap"><path d="M-130 -16C-70 6 80 6 136 -26C110 16 -90 18 -130 -16Z" fill="#c8452e"/><path d="M-120 -10L-190 22" stroke="#23292f" stroke-width="5"/><path d="M40 -12C36 -40 44 -52 54 -52S68 -40 66 -12Z" fill="#2f5f7a"/><circle cx="54" cy="-60" r="8" fill="#d9a77c"/><path d="M34 -60L54 -80L74 -60Z" fill="#f3dfa8"/></g><path d="M-210 30C-120 20 40 20 150 28" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/>'),
      path('M0 1000V930C260 900 420 960 640 970S1200 940 1600 916V1000Z', fade('#6d5a44', '#3d3328')) + mangrove(120, 990, 1.75, '#2f7a52', '#1c5540', '#4a3a2c') + mangrove(1490, 994, 1.85, '#2f7a52', '#1c5540', '#4a3a2c') + repeat(22, () => line(`M${between(300, 1300) | 0} 1000v-${between(18, 52) | 0}`, '#4a3a2c', 7)),
    ];
  },

  phuquoc(k) {
    const { sky, sun, streaks, water, path, palm, at, repeat, between, fade, birds, karst } = k;
    return [
      sky('#0a86b8', '#3fb8d8', '#a6e6e6', '#fff6d0') + sun(1000, 300, 58, '#fffce8', '#fff2b0') + streaks(470, 180, 460, '#fff', 0.85) + streaks(1290, 230, 360, '#fff', 0.7, 'troi2') + birds(620, 350, 1),
      karst(420, 606, 260, 86, '#5fae8a', '#3f8f7c', '#7fc27a') + karst(690, 606, 150, 54, '#7fc2a0', '#5fa98f', '#9ad08c') + karst(1240, 606, 330, 120, '#4fa07e', '#338272', '#74b96f'),
      water(600, '#1fa8c4', '#7fe3d0') + `<g class="nhap">${at(760, 664, '<path d="M-90 -10H84L112 -34C70 -30 -40 -28 -84 -30Z" fill="#fff"/><path d="M-90 -10H84L96 -20H-88Z" fill="#d9352b"/><path d="M-30 -30L-14 -56H34L52 -32Z" fill="#bfe6ee"/><path d="M-90 -4C-180 6 -260 4 -330 14" stroke="#fff" stroke-width="7" fill="none" opacity=".8"/>', 1.1)}</g>`,
      path('M0 1000V842C220 800 420 850 640 858S1120 800 1600 776V1000Z', '#5fd6c4', ' opacity=".7"') + path('M0 1000V862C220 822 420 872 640 878S1120 822 1600 800V1000Z', '#ffffff') + path('M0 1000V878C220 840 420 890 640 896S1120 842 1600 822V1000Z', fade('#ffe9b0', '#f0c983')) + at(960, 940, '<ellipse cx="6" cy="16" rx="150" ry="13" fill="#b98a4a" opacity=".4"/><path d="M0 14L-22 -150" stroke="#7a4a2e" stroke-width="8"/><path d="M-150 -118C-140 -206 70 -236 118 -152C40 -150 -70 -138 -150 -118Z" fill="#d9352b"/><path d="M-96 -130C-92 -196 -44 -214 -20 -211C-46 -190 -58 -160 -58 -138ZM-20 -144C-22 -184 -16 -206 -20 -211C30 -212 60 -178 66 -153Z" fill="#fff7ea"/><path d="M30 12L60 -34L146 -44L170 -84" stroke="#7a4a2e" stroke-width="7" fill="none"/><path d="M44 -26L142 -38L168 -86L156 -92L132 -50L48 -38Z" fill="#2f86a6"/><path d="M52 12L66 -34M140 12L132 -40" stroke="#7a4a2e" stroke-width="7"/>') + at(690, 958, '<path d="M0 -24L7 -8L24 -7L11 4L16 21L0 11L-16 21L-11 4L-24 -7L-7 -8Z" fill="#f58a3c"/>'),
      palm(250, 1040, 640, 330, 1.12, '#3f9a55', '#1f6a45', '#7a5236') + palm(80, 1040, 470, 130, 1.2, '#57ad5c', '#2a7a4a', '#6d4830') + palm(1560, 1050, 560, -170, 1.2, '#3f9a55', '#1f6a45', '#6d4830') + repeat(12, (i) => at(i * 34 - 20, 1004, `<path d="M0 0C-14 -50 -40 -76 -66 -86C-40 -50 -20 -24 0 0C2 -56 20 -92 44 -110C34 -60 20 -26 0 0Z" fill="${i % 2 ? '#1f6a45' : '#2f7f4c'}"/>`, between(0.8, 1.2))),
    ];
  },

  condao(k) {
    const { sky, stars, sun, ridge, water, path, fade, at, palm, repeat, between, side } = k;
    const beam = side('#fff3c0/0', '#fff3c0');
    const turtle = (x, y, s, turn, shell, rim, skin) => at(x, y, `<ellipse cx="8" cy="14" rx="92" ry="66" fill="#06182e" opacity=".3"/><path d="M52 -46C84 -96 124 -104 150 -92C140 -62 104 -36 74 -22ZM-52 -46C-84 -96 -124 -104 -150 -92C-140 -62 -104 -36 -74 -22ZM52 52C70 78 92 88 108 86C108 66 88 46 70 36ZM-52 52C-70 78 -92 88 -108 86C-108 66 -88 46 -70 36Z" fill="${skin}"/><path d="M-22 -78C-24 -122 24 -122 22 -78Z" fill="${skin}"/><circle cx="-10" cy="-100" r="4" fill="#0b1a2e"/><circle cx="10" cy="-100" r="4" fill="#0b1a2e"/><ellipse rx="82" ry="88" fill="${rim}"/><ellipse rx="68" ry="74" fill="${shell}"/><path d="M0 -50L26 -34V-4L0 12L-26 -4V-34ZM0 22L22 34V56L0 68L-22 56V34Z" fill="${rim}"/><path d="M36 -40L58 -24V8L36 -2ZM-36 -40L-58 -24V8L-36 -2ZM34 10L54 20L42 46L30 32ZM-34 10L-54 20L-42 46L-30 32Z" fill="${rim}" opacity=".8"/>`, s, ` rotate(${turn})`);
    return [
      sky('#07142f', '#12345f', '#2f6a92', '#7fb3b8') + stars(150, 520) + sun(800, 330, 84, '#fff8df', '#bfe0ea') + '<circle cx="772" cy="310" r="13" fill="#e8dcb8"/><circle cx="826" cy="352" r="18" fill="#e8dcb8"/><circle cx="832" cy="296" r="8" fill="#e8dcb8"/>',
      ridge(620, 120, 260, fade('#24517a', '#3f7a96'), 0.3),
      water(612, '#4f93a8', '#0f3558', '#e9f7f2') + path('M724 616H876L1000 860H600Z', fade('#fff8df/.55', '#fff8df/.08')) + path('M1190 640C1240 580 1330 560 1420 576S1560 600 1600 590V660H1180Z', '#17405f') + at(1350, 572, `<path d="M-10 0L-7 -74H7L10 0Z" fill="#dfe9ea"/><path d="M-10 -74H10V-84H-10ZM-8 -84L0 -98L8 -84Z" fill="#b8402c"/><path class="lap" d="M-6 -80L-300 -120V-30Z" fill="${beam}" opacity=".7"/>`),
      path('M0 1000V800C260 770 500 822 760 826S1280 780 1600 760V1000Z', '#9fd0cf', ' opacity=".5"') + path('M0 1000V816C260 788 500 838 760 842S1280 798 1600 780V1000Z', fade('#c9c3a4', '#7f8a92')) + repeat(16, (i) => `<path d="M${880 + i * 15} ${1000 - i * 5}l-14 -8M${930 + i * 15} ${1006 - i * 5}l14 -8" stroke="#6d7680" stroke-width="6" stroke-linecap="round"/>`) + turtle(850, 902, 1.02, -28, '#5f8a5a', '#2f5a44', '#8fae7a') + [[590, 842, 0.2, -18], [640, 866, 0.22, -30], [566, 880, 0.2, -8], [690, 838, 0.19, -24], [530, 852, 0.18, -14], [620, 902, 0.23, -20], [500, 892, 0.2, -4]].map(([x, y, s, turn]) => turtle(x, y, s, turn, '#4a5f4f', '#23382f', '#6f8a6a')).join(''),
      palm(130, 1040, 620, 180, 1.2, '#123a44', '#0a2632', '#0a1f2a') + palm(1500, 1050, 600, -150, 1.25, '#123a44', '#0a2632', '#0a1f2a') + path('M0 1000V950C120 926 220 960 330 1000ZM1300 1000C1400 950 1500 940 1600 930V1000Z', '#0a1f2a'),
    ];
  },

  baden(k) {
    const { sky, sun, streaks, ridge, peak, cable, billow, path, repeat, at, fade, birds, between, line, person } = k;
    const sugar = (x, y, s) => at(x, y, `<path d="M-7 0L-5 -230H5L8 0Z" fill="#5a3f34"/><g class="gio" transform="translate(0 -236)">${repeat(15, (i) => { const a = (i / 15) * 360; return `<path transform="rotate(${a | 0})" d="M0 0C10 -20 12 -44 4 -66C0 -58 -4 -58 -6 -64C-12 -44 -8 -20 0 0Z" fill="${i % 2 ? '#2f7a4a' : '#4a9a55'}"/>`; })}</g>`, s);
    return [
      sky('#e0567a', '#f58f86', '#fcc7a0', '#fff0cf') + sun(1120, 420, 62, '#fffbe6', '#ffe6b0') + streaks(420, 230, 440, '#fff0e6', 0.6) + birds(420, 380, 1, '#6d3a5a'),
      ridge(690, 60, 260, fade('#c98a9a', '#e6b59c'), 0.3),
      peak(800, 330, 560, 780, '#6f7fb0', '#48598c', -1) + peak(480, 560, 260, 780, '#8593bd', '#6173a4', -1) + cable(1190, 756, 812, 346, '#2f3a5f') + at(800, 336, '<path d="M-16 0V-20H16V0Z" fill="#f3dfa8"/><path d="M-28 -18Q-14 -24 0 -42Q14 -24 28 -18Z" fill="#d9352b"/>') + billow(520, 40, '#fff6ee', '#ffe3d6/0'),
      path('M0 1000V760C400 740 1200 740 1600 760V1000Z', fade('#8fbf5a', '#4f9a4a')) + repeat(9, (i) => `<path d="M0 ${784 + i * i * 3.200}H1600" stroke="${i % 2 ? '#d9e07a' : '#3f8a45'}" stroke-width="${3 + i}" opacity=".6"/>`) + repeat(8, (i) => `<path d="M800 752L${-500 + i * 372} 1000" stroke="#e8e39a" stroke-width="5" opacity=".55"/>`) + sugar(420, 800, 1) + sugar(330, 810, 1.25) + sugar(1220, 806, 1.15) + sugar(1310, 798, 0.95) + person(760, 860, 1.15, '#d9352b') + person(830, 874, 1.25, '#f2c14e'),
      sugar(90, 1010, 2.1) + sugar(1520, 1010, 2.2) + repeat(110, (i) => { const x = i * 15 + between(-5, 5); const h = between(60, 120); return `${line(`M${x | 0} 1004q${between(-6, 6) | 0} ${-h * 0.6 | 0} ${between(-10, 24) | 0} ${-h | 0}`, i % 3 ? '#3f8a3f' : '#c9b83f', 5)}${i % 3 ? '' : `<ellipse cx="${(x | 0) + 12}" cy="${1000 - h | 0}" rx="6" ry="17" transform="rotate(28 ${(x | 0) + 12} ${1000 - h | 0})" fill="#f0d264"/>`}`; }),
    ];
  },

  hanoi(k) {
    const { sky, sun, streaks, ridge, water, path, repeat, at, fade, birds, between, line, person, mist } = k;
    const arch = (x, y, w, h) => `<path d="M${x - w / 2} ${y}V${y - h * 0.6}A${w / 2} ${h * 0.42} 0 0 1 ${x + w / 2} ${y - h * 0.6}V${y}Z" fill="#5d4a3a"/>`;
    const tier = (y, w, h, count) => `<rect x="${-w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#cdb48c"/><rect x="${w * 0.12}" y="${y - h}" width="${w * 0.38}" height="${h}" fill="#a98d68"/>${repeat(count, (i) => arch(-w / 2 + (w / count) * (i + 0.5), y, (w / count) * 0.5, h * 0.74))}<path d="M${-w / 2 - 9} ${y - h}L${-w / 2 + 6} ${y - h - 17}H${w / 2 - 6}L${w / 2 + 9} ${y - h}Z" fill="#6f7355"/>`;
    const blossom = (x, y, s) => at(x, y, repeat(34, () => `<circle cx="${between(-150, 150) | 0}" cy="${between(-60, 70) | 0}" r="${between(9, 22) | 0}" fill="${['#e2412f', '#f0673f', '#c92f2a', '#3f7a45'][between(0, 4) | 0]}"/>`), s);
    return [
      sky('#6fae9f', '#a9d0ae', '#f0e6b8', '#ffeccd') + sun(1060, 400, 62, '#fffbe4', '#ffe9a8') + streaks(420, 210, 420, '#fbfff2', 0.5) + birds(520, 330, 1, '#3d5f55'),
      repeat(7, (i) => `<rect x="${i * 240 + 20}" y="${560 - ((i * 53) % 70)}" width="${120 + ((i * 31) % 60)}" height="140" fill="#9fc0ae"/>`) + ridge(650, 95, 70, fade('#6f9f83', '#8db795'), 0.6) + mist(560, 130, '#fbf7dd', 0.75),
      water(642, '#a8cdb0', '#2f6a62', '#fbfff0') + `<ellipse cx="960" cy="712" rx="190" ry="22" fill="#4f7f4f"/><ellipse cx="960" cy="706" rx="172" ry="15" fill="#7dab5f"/>` + at(960, 704, `${tier(0, 172, 62, 3)}${tier(-78, 132, 48, 3)}${tier(-142, 86, 38, 2)}<rect x="-20" y="-226" width="40" height="30" fill="#cdb48c"/><path d="M-32 -224L0 -254L32 -224Z" fill="#6f7355"/>`, 1.12) + path('M860 730H1060L1030 860H890Z', '#d9c79a', ' opacity=".28"'),
      line('M-20 792C150 690 330 676 520 760', '#7d1f1c', 26) + line('M-20 780C150 678 330 664 520 748', '#e0382c', 18) + repeat(14, (i) => { const t = i / 13; const x = -10 + 525 * t; const y = 786 - 108 * Math.sin(Math.PI * (0.13 + t * 0.84)); return `<path d="M${x | 0} ${y | 0}V${(y - 52) | 0}" stroke="#e0382c" stroke-width="7"/><circle cx="${x | 0}" cy="${(y - 56) | 0}" r="6" fill="#ffcf5e"/><path d="M${x | 0} ${(y + 10) | 0}V850" stroke="#8f2621" stroke-width="9"/>`; }) + line('M-20 742C150 640 330 626 520 710', '#e0382c', 7),
      path('M0 1000V930C300 896 560 950 860 938S1400 900 1600 936V1000Z', fade('#3f6b43', '#1f3f35')) + person(1130, 952, 1.5, '#3a5f8f') + person(1180, 956, 1.4, '#c94a3a') + line('M1600 40C1420 60 1300 110 1180 200M1600 160C1480 180 1420 220 1360 300', '#4a3428', 15) + `<g class="lac">${blossom(1290, 130, 1.1)}${blossom(1470, 210, 1.25)}${blossom(1570, 60, 1.1)}</g>`,
    ];
  },

  hue(k) {
    const { sky, sun, streaks, peak, water, path, repeat, at, fade, birds, between, line, person } = k;
    const roof = (y, w, h, lift, tile, seam) => `<path d="M${-w / 2 - lift} ${y - 8}Q${-w / 2 + 8} ${y - 4} ${-w / 2 + h * 0.9} ${y - h}H${w / 2 - h * 0.9}Q${w / 2 - 8} ${y - 4} ${w / 2 + lift} ${y - 8}L${w / 2 + 4} ${y + 7}H${-w / 2 - 4}Z" fill="${tile}"/><path d="M${-w / 2 + h * 0.9} ${y - h}H${w / 2 - h * 0.9}" stroke="#b5552a" stroke-width="7"/>${repeat(Math.round(w / 26), (i) => `<path d="M${(-w / 2 + 16 + i * 26) | 0} ${y + 4}V${(y - h * 0.62) | 0}" stroke="${seam}" stroke-width="3"/>`)}`;
    const hall = (x, y, w, h, tile = '#e8a92f', seam = '#c9841f') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#5a2320"/>${repeat(Math.round(w / 36), (i) => `<rect x="${-w / 2 + 6 + i * 36}" y="${-h}" width="9" height="${h}" fill="#c43a2c"/>`)}${roof(-h, w + 26, 40, 16, tile, seam)}</g>`;
    return [
      sky('#5c4a8f', '#a86f9f', '#f0a58f', '#ffe2b8') + sun(800, 470, 82, '#fff1cf', '#ffc98a') + streaks(360, 210, 460, '#f7cfc6', 0.55) + streaks(1260, 260, 380, '#f7cfc6', 0.5, 'troi2'),
      peak(1180, 470, 560, 760, '#8f6f9f', '#6f5488') + peak(420, 540, 460, 760, '#a07fa6', '#7f628f', -1) + birds(980, 330, 1, '#3a2a50'),
      path('M150 792L196 640H1404L1450 792Z', fade('#d8b996', '#a5826a')) + path('M150 792L172 720H1428L1450 792Z', '#8f6d5a', ' opacity=".35"') + repeat(5, (i) => { const x = 560 + i * 120; const w = i === 2 ? 74 : 58; return `<path d="M${x - w / 2} 792V${i === 2 ? 706 : 722}Q${x} ${i === 2 ? 680 : 700} ${x + w / 2} ${i === 2 ? 706 : 722}V792Z" fill="#3a2030"/>`; }) + repeat(26, (i) => `<rect x="${206 + i * 46}" y="626" width="26" height="16" fill="#c9a684"/>`) + hall(380, 640, 220, 56, '#3f8f6a', '#2c6f52') + hall(1220, 640, 220, 56, '#3f8f6a', '#2c6f52') + hall(800, 640, 470, 70) + at(800, 528, hall(0, 0, 300, 44)),
      water(790, '#c58f96', '#3a2f5c', '#ffe7c9') + path('M470 792H1130L1210 1000H390Z', fade('#d9b48f', '#9a7560')) + repeat(6, (i) => `<path d="M${466 - i * 14} ${806 + i * 34}H${1134 + i * 14}" stroke="#7f5d50" stroke-width="3" opacity=".5"/>`) + person(760, 878, 1.35, '#8a4fa0') + person(806, 884, 1.4, '#f2e6d8') + person(1010, 850, 1.1, '#2f7a86'),
      repeat(20, (i) => { const x = i < 10 ? i * 44 + between(-12, 12) : 1170 + (i - 10) * 46 + between(-12, 12); const y = 900 + ((i * 37) % 84); return `<ellipse cx="${x | 0}" cy="${y}" rx="52" ry="15" fill="${i % 2 ? '#2f7a5f' : '#3f8f68'}"/>`; }) + repeat(9, (i) => { const x = i < 5 ? 50 + i * 88 : 1230 + (i - 5) * 100; const y = 896 + ((i * 41) % 60); return at(x, y, '<path d="M0 0V-34" stroke="#2f6a4f" stroke-width="5"/><path d="M0 -30C-26 -40 -30 -62 -20 -74C-12 -66 -8 -58 0 -84C8 -58 12 -66 20 -74C30 -62 26 -40 0 -30Z" fill="#f59ab0"/><path d="M0 -30C-10 -44 -10 -62 0 -84C10 -62 10 -44 0 -30Z" fill="#ffc9d3"/>', 1.1); }),
    ];
  },

  myson(k) {
    const { sky, sun, peak, mist, path, repeat, at, fade, birds, between, line, person, ridge } = k;
    const tower = (x, y, s, lit = '#c9714a', dark = '#8a4434') => at(x, y, `<path d="M-74 0V-120H74V0Z" fill="${lit}"/><path d="M22 0V-120H74V0Z" fill="${dark}"/><path d="M-86 0V-16H86V0ZM-84 -120V-136H84V-120Z" fill="${dark}"/><path d="M-26 0V-70Q0 -108 26 -70V0Z" fill="#3a1d20"/><path d="M-38 0V-74Q0 -126 38 -74V0H27V-70Q0 -106 -27 -70V0Z" fill="#e59a6a"/>${[[-136, 60, 62], [-198, 46, 50], [-248, 33, 40]].map(([ty, half, h]) => `<path d="M${-half} ${ty}L${-half + 6} ${ty - h}H${half - 6}L${half} ${ty}Z" fill="${lit}"/><path d="M${half * 0.3} ${ty}L${half * 0.3 - 2} ${ty - h}H${half - 6}L${half} ${ty}Z" fill="${dark}"/><path d="M${-half - 7} ${ty}h14v-15h-14ZM${half - 7} ${ty}h14v-15h-14ZM-12 ${ty}V${ty - 26}Q0 ${ty - 38} 12 ${ty - 26}V${ty}Z" fill="#e59a6a"/>`).join('')}<path d="M-26 -288C-26 -316 -10 -322 0 -346C10 -322 26 -316 26 -288Z" fill="${lit}"/>${repeat(5, (i) => `<circle cx="${between(-60, 60) | 0}" cy="${-140 - i * 34}" r="${between(8, 15) | 0}" fill="#6f9a4a"/>`)}`, s);
    const leaf = (x, y, s, color) => at(x, y, repeat(7, (i) => `<ellipse cx="${Math.cos(i * 0.9) * 52 | 0}" cy="${-70 + Math.sin(i * 0.9) * 34 | 0}" rx="46" ry="40" fill="${color}"/>`) + '<path d="M-7 0V-60H7V0Z" fill="#4a3426"/>', s);
    return [
      sky('#2f7f86', '#79b7a0', '#f3dfa0', '#ffedc6') + sun(1130, 380, 70, '#fffae0', '#ffe08a') + birds(440, 330, 1.1, '#234a4a'),
      peak(700, 300, 620, 800, '#6fa58f', '#4c8478', -1) + peak(1330, 430, 480, 800, '#8ab89a', '#649a86') + mist(520, 170, '#fff6d6', 0.85),
      ridge(700, 100, 130, fade('#4f8a5c', '#7fae5f'), 0.5) + tower(540, 792, 0.72) + tower(1210, 800, 0.66, '#b9654a', '#7d3f34') + leaf(300, 790, 1.1, '#5f9a55') + leaf(1420, 800, 1.2, '#4f8a4f'),
      path('M0 1000V800C400 770 1200 776 1600 806V1000Z', fade('#a8c25f', '#4f8a42')) + path('M720 1000C770 900 800 860 830 806H890C880 868 900 930 930 1000Z', '#e0c38f') + tower(860, 826, 1.16) + person(700, 896, 1.35, '#e06a4a') + person(1010, 890, 1.3, '#2f6f8f') + repeat(8, (i) => `<rect x="${330 + ((i * 167) % 960)}" y="${836 + ((i * 47) % 50)}" width="${28 + (i % 3) * 14}" height="18" rx="3" fill="#b5674a"/>`),
      repeat(120, (i) => line(`M${i * 14} 1004q${between(-6, 6) | 0} -${between(24, 60) | 0} ${between(-22, 22) | 0} -${between(50, 118) | 0}`, i % 4 ? '#2f6a3a' : '#c9b84a', 5)) + leaf(40, 1010, 2.3, '#22553a') + leaf(1580, 1010, 2.5, '#22553a'),
    ];
  },

  tramchim(k) {
    const { sky, sun, streaks, ridge, water, path, repeat, at, fade, between, line, sampan } = k;
    const crane = (x, y, s, flip = 1) => at(x, y, `<g transform="scale(${flip} 1)"><path d="M-8 -6L-14 104M10 -6L18 104" stroke="#6b4a55" stroke-width="6"/><path d="M-78 -8C-60 -46 -8 -62 34 -44C52 -36 48 -10 22 0C-14 12 -52 10 -78 -8Z" fill="#dfe3ea"/><path d="M-78 -8C-60 -30 -20 -34 8 -22C-10 2 -48 10 -78 -8ZM-96 14C-84 -8 -62 -16 -40 -10C-56 8 -78 18 -96 14Z" fill="#9aa4b4"/><path d="M26 -34C58 -46 50 -96 66 -124" fill="none" stroke="#dfe3ea" stroke-width="15" stroke-linecap="round"/><path d="M58 -96C56 -112 58 -124 66 -132" fill="none" stroke="#d9352b" stroke-width="16" stroke-linecap="round"/><path d="M70 -140L112 -128L72 -124Z" fill="#6f7466"/><circle cx="70" cy="-133" r="3" fill="#231a20"/></g>`, s);
    const fly = (x, y, s) => at(x, y, '<g class="bay"><path d="M-70 6L-6 0L60 -8" stroke="#eef1f6" stroke-width="10" stroke-linecap="round"/><path d="M34 -5L60 -8" stroke="#d9352b" stroke-width="10" stroke-linecap="round"/><path d="M-16 0C-20 -46 -48 -70 -84 -84C-74 -50 -40 -12 14 -2ZM-10 2C6 40 36 58 70 62C58 34 34 10 10 -2Z" fill="#dfe3ea"/><path d="M-84 -84C-80 -66 -66 -44 -50 -30L-44 -52ZM70 62C62 48 48 32 36 22L36 46Z" fill="#4a5266"/></g>', s);
    return [
      sky('#5b5fa8', '#b985b8', '#f6b9a4', '#fff0cc') + sun(1010, 480, 88, '#fff4d8', '#ffd0a0') + streaks(420, 250, 480, '#fbd5cf', 0.6) + streaks(1300, 190, 360, '#fbd5cf', 0.45, 'troi2'),
      ridge(640, 55, 34, fade('#7a6a9a', '#a98aa8'), 0.7) + fly(420, 330, 0.9) + fly(590, 270, 0.7) + fly(300, 240, 0.6),
      water(630, '#f0b9a8', '#4a4f86', '#fff1da') + repeat(30, (i) => { const x = i * 56 + between(-16, 16); const h = between(80, 170); return line(`M${x | 0} 640V${640 - h | 0}`, '#5f5a80', 5) + `<ellipse cx="${x | 0}" cy="${640 - h | 0}" rx="${between(14, 26) | 0}" ry="${between(26, 48) | 0}" fill="${i % 2 ? '#6a7a8f' : '#7f8a94'}"/>`; }) + path('M930 640H1090L1150 1000H860Z', '#ffe6bf', ' opacity=".35"'),
      path('M0 1000V812C240 790 420 830 640 824S1200 790 1600 822V1000Z', '#7f9a5a', ' opacity=".55"') + crane(640, 800, 1.35) + crane(900, 826, 1.55, -1) + crane(1180, 786, 1.1, -1) + sampan(330, 760, 0.8, '#8a4f7a', 'nhap2'),
      repeat(26, (i) => { const x = i * 64 + between(-20, 20); const y = 900 + ((i * 43) % 90); return `<ellipse cx="${x | 0}" cy="${y}" rx="58" ry="16" fill="${i % 2 ? '#3f7f62' : '#59986c'}"/>`; }) + repeat(11, (i) => at(60 + i * 148, 906 + ((i * 53) % 60), '<path d="M0 0V-30" stroke="#3f7f62" stroke-width="5"/><path d="M0 -24L-30 -56L-12 -50L-16 -80L0 -58L16 -80L12 -50L30 -56Z" fill="#d65f9a"/><path d="M0 -28L-12 -50L0 -44L12 -50Z" fill="#ffd36e"/>', 1.05)) + repeat(40, (i) => line(`M${i * 41} 1004q${between(-8, 8) | 0} -40 ${between(-30, 30) | 0} -${between(70, 150) | 0}`, '#2c4a4a', 6)),
    ];
  },

  puluong(k) {
    const { sky, sun, peak, streaks, ridge, path, repeat, noise, at, fade, birds, line, person, water, between, mist } = k;
    const [wave, wave2] = [noise(), noise()];
    const field = repeat(13, (i) => { const y = 612 + i * 24; let d = 'M0 1010'; for (let x = 0; x <= 1600; x += 20) d += `L${x} ${(y - 74 * wave((x + i * 30) / 360) + 36 * wave2((x - i * 20) / 190) + ((x - 760) / 900) ** 2 * -40) | 0}`; return `<path d="${d}V1010Z" fill="${['#b7d968', '#86bf55', '#cfe683', '#6fae4c', '#a3cf5e'][i % 5]}" stroke="#4f8a3a" stroke-width="3" stroke-opacity=".45"/>`; });
    const wheel = (x, y, r) => at(x, y, `<circle r="${r}" fill="none" stroke="#8a6238" stroke-width="13"/><circle r="${r * 0.86}" fill="none" stroke="#a97c48" stroke-width="6"/>${repeat(16, (i) => `<path transform="rotate(${i * 22.5})" d="M0 0V${-r}" stroke="${i % 2 ? '#a97c48' : '#8a6238'}" stroke-width="6"/><path transform="rotate(${i * 22.5})" d="M-16 ${-r - 8}H16V${-r + 8}H-16Z" fill="#6d4a2c"/>`)}<circle r="15" fill="#5a3a24"/><path d="M-26 ${r + 26}L0 0L26 ${r + 26}" fill="none" stroke="#5a3a24" stroke-width="12"/>`);
    const house = (x, y, s) => at(x, y, '<path d="M-46 0V-30M-16 0V-30M16 0V-30M46 0V-30" stroke="#5a3a24" stroke-width="7"/><rect x="-56" y="-66" width="112" height="38" fill="#a8703f"/><rect x="10" y="-60" width="20" height="26" fill="#ffd98a"/><path d="M-76 -62L-40 -112H40L76 -62Z" fill="#7b6250"/><path d="M-76 -62L-40 -112H-6L-22 -62Z" fill="#98806a"/>', s);
    return [
      sky('#3f9fc4', '#92cfd8', '#e3f1d3', '#fff6d9') + sun(420, 330, 56, '#fffdf0', '#fff0b8') + streaks(1100, 200, 520, '#ffffff', 0.8) + streaks(620, 290, 300, '#ffffff', 0.6, 'troi2'),
      peak(1180, 330, 440, 820, '#7fb39f', '#5a9288') + peak(620, 400, 460, 820, '#8fc0a5', '#6ba191', -1) + peak(180, 440, 340, 820, '#9accb0', '#77ae9a') + mist(520, 150, '#f8fff0', 0.8) + birds(860, 330, 1, '#2f5f5f'),
      ridge(660, 90, 120, fade('#4f9560', '#7fb35c'), 0.5) + field + house(420, 706, 1) + house(566, 728, 1.15) + house(1290, 690, 1),
      path('M1600 872C1360 830 1180 900 960 900S560 960 380 1000H1600Z', fade('#8fd4d8', '#2f8f9f')) + repeat(16, (i) => `<rect class="lap" x="${600 + ((i * 113) % 960)}" y="${896 + ((i * 29) % 90)}" width="${40 + (i % 4) * 22}" height="4" rx="2" fill="#fff" opacity=".6"/>`) + wheel(1010, 806, 96) + wheel(1236, 790, 112) + person(780, 880, 1.45, '#23315c') + person(832, 884, 1.35, '#c4405a'),
      path('M0 1000V900C160 872 320 930 520 1000Z', fade('#4f8f3f', '#235a34')) + repeat(60, (i) => line(`M${i * 9} 1004q${between(-6, 6) | 0} -34 ${between(-16, 20) | 0} -${between(60, 130) | 0}`, i % 3 ? '#3f8a3f' : '#b9cf4a', 6)) + line('M1600 700C1540 760 1520 860 1530 1004M1600 780C1570 830 1560 900 1566 1004', '#6f9a3f', 13) + repeat(14, (i) => `<path d="M${1530 + (i % 3) * 16} ${730 + i * 18}q-50 -8 -78 22q46 6 78 -22" fill="${i % 2 ? '#4f8f3f' : '#79b34f'}"/>`),
    ];
  },

  cattien(k) {
    const { sky, sun, path, repeat, at, fade, between, line, water, ridge, person, birds, mist } = k;
    const crown = (x, y, s, a, b) => at(x, y, repeat(12, (i) => `<ellipse cx="${Math.cos(i * 0.55) * between(40, 110) | 0}" cy="${Math.sin(i * 1.3) * 40 | 0}" rx="${between(46, 74) | 0}" ry="${between(30, 48) | 0}" fill="${i % 3 ? a : b}"/>`), s);
    return [
      sky('#2f6a4a', '#7fae5a', '#e6dc84', '#fff3bd') + sun(860, 400, 90, '#fffbdc', '#fff0a0') + repeat(7, (i) => `<path d="M${830 + i * 12} 400L${260 + i * 180} 1000H${330 + i * 190}Z" fill="#fffad2" opacity=".13"/>`),
      ridge(610, 150, 74, fade('#5f9a5c', '#8fb866'), 0.65) + mist(520, 160, '#fdf8cf', 0.8) + birds(420, 330, 1, '#1f4a34'),
      repeat(9, (i) => { const x = 60 + i * 190 + between(-30, 30); const top = between(250, 400); return line(`M${x | 0} 760V${top | 0}`, '#4a5f40', 16 + (i % 3) * 5) + crown(x, top, 0.9, '#3f7f4a', '#5f9f52'); }) + water(712, '#b9cf7a', '#1f4f45', '#fdffd9'),
      path('M900 1000C930 800 910 560 880 180H1010C990 560 1010 780 1110 1000Z', fade('#8a7455', '#4f3f33')) + path('M960 1000C975 760 960 480 950 180H1010C990 560 1010 780 1110 1000Z', '#3a2f2a', ' opacity=".45"') + path('M914 900C870 930 820 950 770 1000H930ZM1040 880C1090 920 1150 950 1220 1000H1050Z', '#6b5844') + crown(945, 200, 2.3, '#2f6a42', '#4c8f4c') + at(420, 842, '<path d="M-190 6C-150 -14 -90 -22 -30 -20C20 -40 70 -30 100 -18C150 -10 190 -6 230 6C170 16 -120 22 -190 6Z" fill="#33473a"/><path d="M-60 -18l12 -12 10 11 12 -13 11 12 12 -13 12 11 12 -11 10 10 12 -8 10 8" fill="none" stroke="#22332a" stroke-width="7"/><circle cx="118" cy="-20" r="6" fill="#ffe066"/><circle cx="119" cy="-20" r="2.500" fill="#1a1a1a"/><path d="M-190 20H230" stroke="#f3f7c4" stroke-width="4" opacity=".5"/>', 1.15) + person(1210, 962, 1.6, '#c9882f') + person(1262, 966, 1.5, '#3f6f8f'),
      repeat(22, (i) => { const x = i * 78 + between(-20, 20); return at(x, 1010, repeat(5, (j) => `<path transform="rotate(${-56 + j * 28})" d="M0 0C-24 -50 -20 -110 0 -${150 + (i % 4) * 20}C20 -110 24 -50 0 0Z" fill="${(i + j) % 2 ? '#1f5a3a' : '#2f7a48'}"/>`), 0.8); }) + line('M60 0C90 200 20 360 90 560M1500 0C1460 180 1540 320 1490 480', '#2f4f35', 12) + repeat(16, (i) => `<ellipse cx="${(i < 8 ? 70 : 1500) + ((i * 37) % 50) - 20}" cy="${40 + (i % 8) * 62}" rx="30" ry="13" fill="#3f8a4a" transform="rotate(${(i * 47) % 60 - 30} ${(i < 8 ? 70 : 1500)} ${40 + (i % 8) * 62})"/>`),
    ];
  },

  tadung(k) {
    const { sky, sun, streaks, peak, ridge, repeat, fade, path, between, mist, pine, line, person, water, birds } = k;
    const isle = (x, y, w) => `<ellipse cx="${x}" cy="${y + w * 0.1}" rx="${w}" ry="${w * 0.24}" fill="#0e4f63" opacity=".35"/><path d="M${x - w} ${y}C${x - w * 0.9} ${y - w * 0.12} ${x - w * 0.6} ${y - w * 0.5} ${x - w * 0.2} ${y - w * 0.46}S${x + w * 0.5} ${y - w * 0.34} ${x + w} ${y}C${x + w * 0.5} ${y + w * 0.13} ${x - w * 0.5} ${y + w * 0.13} ${x - w} ${y}Z" fill="#c98a52"/><path d="M${x - w * 0.94} ${y - w * 0.05}C${x - w * 0.84} ${y - w * 0.18} ${x - w * 0.58} ${y - w * 0.54} ${x - w * 0.2} ${y - w * 0.5}S${x + w * 0.5} ${y - w * 0.38} ${x + w * 0.94} ${y - w * 0.05}C${x + w * 0.5} ${y + w * 0.06} ${x - w * 0.5} ${y + w * 0.06} ${x - w * 0.94} ${y - w * 0.05}Z" fill="#4f9a5f"/><path d="M${x - w * 0.2} ${y - w * 0.5}S${x + w * 0.5} ${y - w * 0.38} ${x + w * 0.94} ${y - w * 0.05}C${x + w * 0.6} ${y + w * 0.02} ${x + w * 0.3} ${y + w * 0.03} ${x} ${y + w * 0.03}C${x + w * 0.1} ${y - w * 0.2} ${x - w * 0.04} ${y - w * 0.36} ${x - w * 0.2} ${y - w * 0.5}Z" fill="#2f7550"/>`;
    const list = [[260, 610, 90], [520, 596, 70], [760, 612, 84], [1010, 600, 96], [1270, 614, 80], [1480, 604, 90], [140, 668, 120], [420, 676, 136], [700, 664, 100], [930, 684, 140], [1220, 676, 120], [1500, 690, 150], [560, 756, 150], [260, 780, 180], [860, 776, 160], [1160, 770, 190], [1440, 800, 180], [690, 866, 170], [1040, 876, 190]];
    return [
      sky('#1f7fb0', '#7fc4d6', '#d8ecd8', '#fff4d4') + sun(1180, 330, 60, '#fffdf0', '#fff1bd') + streaks(480, 210, 520, '#ffffff', 0.85) + streaks(1000, 160, 340, '#ffffff', 0.6, 'troi2'),
      peak(480, 350, 520, 640, '#7fa8b8', '#5f8aa5', -1) + peak(1120, 400, 560, 640, '#8fb5be', '#6b97ab') + ridge(590, 60, 170, fade('#5f9a8f', '#7fb394'), 0.4) + mist(500, 110, '#f6fbf0', 0.8) + birds(700, 320, 1, '#1f4f66'),
      water(572, '#8fd3d8', '#0f5f78', '#f2ffff') + list.slice(0, 12).map(([x, y, w]) => isle(x, y, w)).join(''),
      list.slice(12).map(([x, y, w]) => isle(x, y, w)).join('') + `<g class="nhap"><path d="M560 834h64l-12 16h-42Z" fill="#fff"/><path d="M540 856q50 10 110 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/></g>`,
      path('M0 1000V884C180 850 330 900 470 950S640 1000 700 1000Z', fade('#b5673f', '#7a3f2a')) + path('M1600 1000V900C1480 880 1360 940 1260 1000Z', fade('#b5673f', '#7a3f2a')) + pine(90, 950, 1.5, '#2f7a58', '#1d5a44') + pine(200, 980, 1.2, '#3b8a62', '#1f5f47') + pine(1520, 970, 1.7, '#2f7a58', '#1d5a44') + person(380, 936, 1.5, '#e0862f') + person(430, 950, 1.4, '#f2e6d8') + line('M250 934C300 930 330 930 372 938', '#e8c79a', 5),
    ];
  },

  yentu(k) {
    const { sky, sun, billow, peak, path, repeat, at, fade, pine, birds, between, line, person, mist } = k;
    const stair = repeat(13, (i) => { const y = 1000 - i * 14; const w = 210 - i * 11; return `<path d="M${800 - w / 2} ${y}h${w}v-14h-${w}Z" fill="${i % 2 ? '#8f8a94' : '#a9a4ab'}"/>`; });
    return [
      sky('#3d3f7a', '#8a6fa8', '#e59aa0', '#ffdcb0') + sun(560, 400, 72, '#fff3dc', '#ffc7a0') + birds(1000, 300, 1.1, '#2a2550'),
      peak(1240, 420, 460, 820, '#8a78a8', '#6a5a92') + peak(300, 460, 420, 820, '#9b87b0', '#7a689c', -1) + billow(640, 60, '#ffe9e0', '#f7cfd0/0', 'troi2'),
      peak(800, 560, 640, 1040, '#5f6f7a', '#3f4d60') + billow(760, 66, '#fff2ea', '#f3c9cc/0'),
      at(800, 822, '<path d="M-150 0V-26H150V0Z" fill="#6d6874"/><path d="M-128 -26V-40H128V-26Z" fill="#8f8a94"/><path d="M-96 -40V-128H96V-40Z" fill="#7d4a2a"/><path d="M-96 -128H96V-40H34V-128Z" fill="#5a3322"/><path d="M-30 -40V-112H30V-40Z" fill="#ffd27a"/><path d="M-30 -112H30M0 -112V-40" stroke="#5a3322" stroke-width="5"/><path d="M-84 -40V-128M-52 -40V-128M52 -40V-128M84 -40V-128" stroke="#a8683a" stroke-width="9"/><path d="M-168 -122C-126 -126 -104 -150 -84 -186H84C104 -150 126 -126 168 -122L150 -106H-150Z" fill="#8a5a34"/><path d="M-168 -122C-126 -126 -104 -150 -84 -186H-30C-40 -150 -50 -126 -56 -106H-150Z" fill="#b57b45"/><path d="M-84 -186H84" stroke="#d9a55e" stroke-width="10" stroke-linecap="round"/><path d="M0 -190C-14 -204 -10 -218 0 -232C10 -218 14 -204 0 -190Z" fill="#ffd27a"/>', 1.12) + path('M560 1000C620 900 680 840 700 826H900C920 842 980 900 1040 1000Z', '#5a5564') + stair + person(742, 938, 1.35, '#8a4a2f') + person(860, 912, 1.2, '#c9882f'),
      line('M1600 520C1480 540 1420 600 1340 610M1490 1000C1480 800 1500 640 1470 548', '#3a2a2a', 24) + repeat(9, (i) => `<ellipse cx="${1330 + ((i * 71) % 270)}" cy="${500 + ((i * 47) % 130)}" rx="78" ry="22" fill="${i % 2 ? '#24503f' : '#33684f'}"/>`) + repeat(17, (i) => line(`M${i * 21} 1004C${i * 21 + 4} 860 ${i * 21 - 8 + between(-14, 14) | 0} 760 ${i * 21 + between(-26, 40) | 0} ${between(600, 760) | 0}`, i % 2 ? '#4f7a4a' : '#6f9a55', 9)) + repeat(40, (i) => { const x = (i * 57) % 360; const y = 620 + ((i * 83) % 330); return `<path d="M${x} ${y}q36 -14 62 10q-34 10 -62 -10" fill="${i % 2 ? '#3f6f45' : '#5f8f50'}"/>`; }),
    ];
  },

  muine(k) {
    const { sky, sun, streaks, path, repeat, at, fade, between, line, person, water, ridge, birds } = k;
    const dune = (d, lit, dark, edge) => path(d, lit) + path(edge, dark);
    return [
      sky('#0f6f8f', '#5fb5b8', '#f8d9a8', '#ffeedb') + sun(420, 440, 78, '#fffbe8', '#ffe3a0') + streaks(1080, 210, 480, '#fff6e6', 0.6) + birds(820, 300, 1, '#1f4a58'),
      ridge(600, 50, 260, fade('#7fa8a8', '#b5c2a8'), 0.3) + `<rect y="586" width="1600" height="60" fill="#3f9fae"/>` + repeat(12, (i) => `<rect class="lap" x="${i * 140}" y="${594 + (i % 4) * 12}" width="70" height="3" fill="#fff" opacity=".7"/>`),
      dune('M0 1000V690C220 640 420 600 640 664C860 720 1100 560 1330 590C1460 604 1540 640 1600 660V1000Z', fade('#f3cfa0', '#e8b684'), fade('#c98f6a', '#d9a57a'), 'M640 664C860 720 1100 560 1330 590C1240 640 1180 720 1060 800C900 780 760 720 640 664Z'),
      dune('M0 1000V800C260 720 520 700 760 760C980 814 1200 780 1600 730V1000Z', fade('#fbe0b8', '#eec296'), fade('#d99f78', '#e8b88c'), 'M760 760C980 814 1200 780 1600 730V1000H1000C900 920 820 840 760 760Z') + repeat(16, (i) => line(`M${40 + i * 6} ${830 + i * 11}C${240 + i * 6} ${790 + i * 11} ${440 + i * 4} ${780 + i * 11} ${640 + i * 6} ${806 + i * 12}`, '#d9a57a', 3)) + at(1090, 822, '<ellipse cy="6" rx="96" ry="9" fill="#a86f52" opacity=".45"/><path d="M-84 -14V-44H-34L-18 -74H44L58 -44H84V-14Z" fill="#d23f2f"/><path d="M-14 -46L-4 -68H14V-46ZM20 -46V-68H38L48 -46Z" fill="#cfeaf0"/><path d="M-84 -30H84" stroke="#8f241c" stroke-width="6"/><circle cx="-50" cy="-10" r="20" fill="#2a2a30"/><circle cx="50" cy="-10" r="20" fill="#2a2a30"/><circle cx="-50" cy="-10" r="8" fill="#c9ccd2"/><circle cx="50" cy="-10" r="8" fill="#c9ccd2"/>', 1.2) + repeat(20, (i) => `<ellipse cx="${1000 - i * 26}" cy="${836 + i * 3 + (i % 2) * 14}" rx="9" ry="4" fill="#cf9a72"/>`) + person(560, 792, 1.5, '#e0653f') + person(608, 796, 1.4, '#2f6f8f'),
      path('M0 1000V940C300 890 620 960 900 950S1380 900 1600 930V1000Z', fade('#e8b684', '#c9835a')) + repeat(3, (i) => at([90, 1420, 1540][i], 990, repeat(9, (j) => `<path transform="rotate(${-64 + j * 16})" d="M0 0C-8 -46 -6 -${90 + (j % 3) * 20} 4 -${130 + (j % 3) * 24}C10 -80 10 -40 0 0Z" fill="${j % 2 ? '#5f8a55' : '#86a866'}"/>`), 1.1)),
    ];
  },
};

export const SCENES = Object.keys(DRAW);
export const SCENE_LAYERS = 5;

/** layer: số lớp từ 0 (trời) tới 4 (sát người xem); bỏ trống thì ghép đủ. live: có mây trôi, thuyền nhấp nhô. */
export function sceneSvg(kind, seed, { layer = null, live = false } = {}) {
  const brush = kit(seed, live);
  const layers = (DRAW[kind] ?? DRAW.halong)(brush);
  return brush.wrap(layer === null ? layers.join('') : (layers[layer] ?? ''));
}

const TABLE = [
  [/co do hue|nha nhac/, 'hue'], [/my son|tra que/, 'myson'], [/pu luong/, 'puluong'], [/yen tu/, 'yentu'], [/mui ne/, 'muine'], [/ta dung/, 'tadung'], [/cat tien/, 'cattien'], [/tram chim|seu dau do/, 'tramchim'], [/36 pho|lang nghe/, 'hanoi'],
  [/hai van/, 'hue'], [/homestay/, 'puluong'], [/lan ong tho/, 'phuquoc'], [/nguoi lon tuoi/, 'ninhbinh'], [/tien coc/, 'hanoi'], [/nguoi dan doan/, 'yentu'], [/xep ba lo/, 'muine'],
  [/mu cang chai/, 'sapa'], [/chieu lau thi|hoang su phi/, 'taxua'], [/dien bien|pha din/, 'hagiang'], [/co to/, 'lyson'], [/cu lao cham/, 'phuquoc'], [/pleiku|chu dang ya/, 'mangden'], [/ben tre|xu dua/, 'cairang'], [/can gio/, 'datmui'],
  [/ha giang|dong van|ma pi leng/, 'hagiang'], [/sa pa|fansipan|lao cai/, 'sapa'], [/ha long|lan ha|cat ba/, 'halong'], [/ninh binh|trang an|tam coc/, 'ninhbinh'], [/moc chau|ta xua|ba lo/, 'taxua'],
  [/cao bang|ban gioc|ba be/, 'bangioc'], [/hoi an|hue|da nang/, 'hoian'], [/phong nha|thien duong/, 'phongnha'], [/ly son/, 'lyson'], [/quy nhon|da dia|tuy hoa/, 'gandadia'], [/phan rang|vinh hy|nam cuong/, 'phanrang'],
  [/da lat|lang biang/, 'dalat'], [/buon ma thuot|yok don|ho lak|cuoi voi/, 'yokdon'], [/kon tum|mang den/, 'mangden'], [/mien tay|can tho|chau doc|cai rang/, 'cairang'], [/ca mau|dat mui/, 'datmui'], [/phu quoc/, 'phuquoc'], [/con dao/, 'condao'], [/ba den|cu chi|tay ninh/, 'baden'],
];
const GENERAL = ['halong', 'sapa', 'phuquoc', 'dalat', 'cairang', 'taxua'];

/** Chọn cảnh từ tên tour hoặc tên bài; nơi lạ thì lấy một cảnh chung, cùng tên luôn ra cùng cảnh. */
export function sceneFor(text) {
  return TABLE.find(([pattern]) => pattern.test(text))?.[1] ?? GENERAL[[...text].reduce((sum, char) => sum + char.codePointAt(0), 0) % GENERAL.length];
}
