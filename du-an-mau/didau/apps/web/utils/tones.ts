import { plain, sceneFor } from '@didau/rules';

/** Màu của từng nơi, lấy từ chính tranh: [nền dưới chân tranh, màu nhạt của trang, màu nhấn, chữ tối?] */
const TONES: Record<string, [base: string, tint: string, accent: string, dark?: true]> = {
  hagiang: ['#5f2445', '#fcf0f4', '#a8456f'], sapa: ['#23452a', '#fdf5e0', '#b97a12'], halong: ['#0d3a40', '#e8f6f2', '#17798a'], ninhbinh: ['#17503f', '#eff8e8', '#3a8052'],
  taxua: ['#ffe6d2', '#fff6ee', '#a7558a', true], bangioc: ['#0c575a', '#e7f7f3', '#1b827e'], hoian: ['#1d1a42', '#fdf1ea', '#b84c74'], phongnha: ['#0a1a28', '#eef5f1', '#2c6a7a'],
  lyson: ['#4d3527', '#fbf2e6', '#8e4a86'], gandadia: ['#263039', '#ebf6f8', '#1b7f99'], phanrang: ['#8f431f', '#fef1e3', '#c2476e'], dalat: ['#1f4a3c', '#f1f3fc', '#5470b2'],
  yokdon: ['#2a1822', '#fef2e1', '#c2602a'], mangden: ['#081f25', '#edf4f1', '#a86c2c'], cairang: ['#5f3621', '#fff6de', '#c95c22'], datmui: ['#32291f', '#ebf6ef', '#1b7a80'],
  phuquoc: ['#f3cf8d', '#fff9e8', '#0a7fae', true], condao: ['#0a1f2a', '#ebf2f7', '#2c6690'], baden: ['#2a5f30', '#fdf1ef', '#c93f62'],
  hanoi: ['#1f3f35', '#f0f7ec', '#b8372a'], hue: ['#3a2f5c', '#fcf1ec', '#9a4a86'], myson: ['#22553a', '#fbf5e4', '#a8523a'], tramchim: ['#4a4f86', '#fdf2ee', '#9a4f8c'], puluong: ['#235a34', '#f2f9e6', '#3f7f3a'],
  cattien: ['#1f5a3a', '#f3f7df', '#3a7a3f'], tadung: ['#7a3f2a', '#eaf6f8', '#1f7596'], yentu: ['#3f4d60', '#fbf0ef', '#7a4f8f'], muine: ['#c9835a', '#fdf4e8', '#b04a2c'],
};

/** Bóng sau chữ ở bìa trang phụ và đoạn tranh cần nhìn thấy; nơi không ghi thì lấy màu nền và đoạn giữa. */
const SHADES: Record<string, string> = { hue: '#4a2f6a', yentu: '#3d3f7a', muine: '#0f5870', tadung: '#0f5878', myson: '#1f5a5c', sapa: '#8a3d12', hagiang: '#0f3f4e', taxua: '#57306c', phuquoc: '#065a80', cairang: '#8a3413', phanrang: '#8a3413', yokdon: '#7a2417' };
const LOOKS: Record<string, string> = { hagiang: '6%' };

export function toneOf(slug: string): Record<string, string> {
  const kind = sceneFor(plain(slug));
  const [base, tint, accent, dark] = TONES[kind] ?? TONES.halong!;
  return { '--goc': base, '--nen': tint, '--sac': accent, '--bong': SHADES[kind] ?? base, '--doan': LOOKS[kind] ?? '60%', '--chu': dark ? '#23292f' : '#ffffff', '--chu-mo': dark ? 'rgb(35 41 47 / 0.75)' : 'rgb(255 255 255 / 0.8)' };
}

/** Tên nơi trên bìa: đứng sau lớp tranh thứ mấy, và thu nhỏ bao nhiêu để hai bên không che mất chữ. */
const TITLES: Record<string, [behind: number, scale: number]> = { phongnha: [4, 0.72], halong: [1, 0.76], ninhbinh: [1, 0.7], cairang: [1, 0.78], yokdon: [1, 0.86], phuquoc: [1, 0.86] };

export const titleSpot = (slug: string): [behind: number, scale: number] => TITLES[sceneFor(plain(slug))] ?? [1, 1];
