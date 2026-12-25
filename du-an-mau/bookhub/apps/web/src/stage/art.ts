import { categoryTone, coverTone, motifSvg, seedOf } from '@bookhub/shared';
import type { Stage } from './stage';

const FONT = '"Yanone Kaffeesatz", "Arial Narrow", sans-serif';

/** Chữ trên gáy và biển tên vẽ bằng canvas nên phải chờ phông tải xong. */
export const fontsReady = () => Promise.all([document.fonts.load(`600 40px ${FONT}`), document.fonts.load(`700 40px ${FONT}`)]).catch(() => undefined);

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Không tải được ${src.slice(0, 60)}`));
    image.src = src;
  });
}

/** Trong lúc chờ ảnh, bìa có màu nền thật và tên sách. */
export function plainCover(stage: Stage, layer: number, title: string) {
  stage.paintCover(layer, (context, width, height) => {
    const tone = coverTone(title);
    context.fillStyle = tone.ground;
    context.fillRect(0, 0, width, height);
    context.fillStyle = tone.first;
    context.fillRect(0, height * 0.62, width, height * 0.05);
  });
}

export async function photoCover(stage: Stage, layer: number, src: string) {
  const image = await loadImage(src);
  stage.paintCover(layer, (context, width, height) => context.drawImage(image, 0, 0, width, height));
}

/** Gáy sách vẽ đúng tỉ lệ dày trên cao, để chữ không bị bóp khi dán lên khối. */
export function spineArt(stage: Stage, layer: number, title: string, thickness: number, tall: number) {
  stage.paintSpine(layer, (context, width, height) => {
    const tone = coverTone(title);
    const seed = seedOf(title);
    const real = (height * thickness) / tall;
    context.scale(width / real, 1);
    context.fillStyle = tone.ground;
    context.fillRect(0, 0, real, height);
    context.fillStyle = tone.first;
    context.fillRect(0, 26, real, 18);
    context.fillRect(0, height - 26 - 18, real, 18);
    if (seed % 2 === 0) {
      context.fillStyle = tone.ink;
      context.fillRect(0, 54, real, 6);
    }
    context.fillStyle = tone.second;
    const mark = Math.min(real * 0.42, 60);
    if (seed % 3) {
      context.beginPath();
      context.arc(real / 2, height - 92, mark / 2, 0, Math.PI * 2);
      context.fill();
    } else context.fillRect((real - mark) / 2, height - 92 - mark / 2, mark, mark);
    const room = height - 230;
    let size = Math.min(real * 0.74, 100);
    context.font = `700 ${size}px ${FONT}`;
    size = Math.min(size, (size * room) / context.measureText(title).width);
    context.font = `700 ${size}px ${FONT}`;
    context.fillStyle = tone.ink;
    context.textBaseline = 'middle';
    context.translate(real / 2, height - 140);
    context.rotate(-Math.PI / 2);
    context.fillText(title, 0, size * 0.06);
  });
}

export function signArt(stage: Stage, layer: number, name: string, category: string) {
  stage.paintSign(layer, (context, width, height) => {
    const tone = categoryTone(category);
    context.fillStyle = tone.ground;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = tone.first;
    context.lineWidth = 6;
    context.strokeRect(10, 10, width - 20, height - 20);
    context.fillStyle = tone.ink;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let size = 82;
    context.font = `700 ${size}px ${FONT}`;
    size = Math.min(size, (size * (width - 70)) / context.measureText(name).width);
    context.font = `700 ${size}px ${FONT}`;
    context.fillText(name, width / 2, height / 2 + 5);
  });
}

/** Biển chỉ dẫn: chữ kem trên nền xanh, viền đồng. */
export function boardArt(stage: Stage, layer: number, text: string) {
  stage.paintSign(layer, (context, width, height) => {
    context.fillStyle = '#1c3732';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#c79a4a';
    context.lineWidth = 5;
    context.strokeRect(11, 11, width - 22, height - 22);
    context.fillStyle = '#f6efdc';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let size = 84;
    context.font = `700 ${size}px ${FONT}`;
    size = Math.min(size, (size * (width - 70)) / context.measureText(text).width);
    context.font = `700 ${size}px ${FONT}`;
    context.fillText(text, width / 2, height / 2 + 5);
  });
}

/** Phố nhìn từ cửa sổ tầng trên: trời sáng, các dãy nhà xa gần, vài ô cửa, tán cây. */
export function streetView(stage: Stage, layer: number, seed: number) {
  const dice = (n: number) => Math.abs(Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453) % 1;
  stage.paintCover(layer, (context, width, height) => {
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#a9d3dc');
    sky.addColorStop(0.75, '#f3ecd4');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);
    context.fillStyle = 'rgb(255 255 255 / 0.7)';
    for (let i = 0; i < 4; i += 1) { context.beginPath(); context.ellipse(dice(i) * width, height * (0.1 + dice(i + 9) * 0.25), width * 0.16, height * 0.022, 0, 0, Math.PI * 2); context.fill(); }
    ['#a8bcc0', '#8aa39f', '#c49a72'].forEach((color, row) => {
      let x = -width * 0.05;
      for (let i = 0; x < width; i += 1) {
        const wide = width * (0.12 + dice(i + row * 20) * 0.12);
        const top = height * (0.42 + row * 0.13 + dice(i * 3 + row * 7) * 0.16);
        context.fillStyle = color;
        context.fillRect(x, top, wide - 1, height - top);
        context.fillStyle = row === 2 ? '#fbeecb' : 'rgb(255 255 255 / 0.28)';
        for (let wy = top + height * 0.025; wy < height; wy += height * 0.045) for (let wx = x + wide * 0.16; wx < x + wide * 0.8; wx += wide * 0.3) if (dice(wx * 3 + wy) > 0.3) context.fillRect(wx, wy, wide * 0.15, height * 0.022);
        x += wide;
      }
    });
    context.fillStyle = '#5f8a62';
    for (let i = 0; i < 9; i += 1) { context.beginPath(); context.arc((i / 8) * width, height * (0.95 + dice(i) * 0.03), width * (0.08 + dice(i + 4) * 0.05), 0, Math.PI * 2); context.fill(); }
  });
}

/** Tranh treo tường: họa tiết của thể loại, cắt theo khổ bìa. */
export async function motifPicture(stage: Stage, layer: number, category: string, title: string) {
  const image = await loadImage(`data:image/svg+xml,${encodeURIComponent(motifSvg(category, title).replace('<svg ', '<svg width="600" height="570" '))}`);
  stage.paintCover(layer, (context, width, height) => {
    const scale = Math.max(width / 600, height / 570);
    context.drawImage(image, (width - 600 * scale) / 2, (height - 570 * scale) / 2, 600 * scale, 570 * scale);
  });
}
