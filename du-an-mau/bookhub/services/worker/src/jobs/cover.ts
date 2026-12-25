import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { coverArt } from '@bookhub/shared';
import { type CanvasRenderingContext2D, createCanvas, loadImage } from 'canvas';
import { api } from '../api';

const WIDTHS = [160, 320, 640];
const RATIO = 3 / 2;

export interface CoverJob {
  bookId: string;
  version: number;
  file?: string;
  title: string;
  author: string;
  /** Đường dẫn của thể loại, quyết định họa tiết. */
  category?: string;
}

function wrap(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const candidate = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && context.measureText(candidate).width <= width) lines[lines.length - 1] = candidate;
    else lines.push(word);
  }
  return lines;
}

/** Cỡ chữ lớn nhất để tên sách nằm gọn trong khung. */
function fit(context: CanvasRenderingContext2D, text: string, font: (size: number) => string, start: number, width: number, height: number, leading: number) {
  let size = start;
  let lines: string[];
  do {
    size *= 0.95;
    context.font = font(size);
    lines = wrap(context, text, width);
  } while (lines.length * size * leading > height || lines.some((line) => context.measureText(line).width > width));
  return { size, lines };
}

/** Hạt giấy in và ánh sáng chếch, để bìa không phẳng lì như hình vẽ trên máy. */
function printed(context: CanvasRenderingContext2D, width: number, height: number) {
  const light = context.createLinearGradient(0, 0, width, height);
  light.addColorStop(0, 'rgba(255,255,255,0.13)');
  light.addColorStop(0.5, 'rgba(255,255,255,0)');
  light.addColorStop(1, 'rgba(0,0,0,0.13)');
  context.fillStyle = light;
  context.fillRect(0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);
  const { data } = image;
  let state = 88_172_645;
  for (let at = 0; at < data.length; at += 4) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const grain = ((state >>> 0) / 2 ** 32 - 0.5) * 13;
    for (let channel = 0; channel < 3; channel += 1) data[at + channel] = data[at + channel]! + grain;
  }
  context.putImageData(image, 0, 0);
}

/** Bìa vẽ cho sách chưa có ảnh: cảnh theo nội dung hoặc thể loại, chữ co lại cho vừa khối. */
export async function drawCover({ title, author, category = '' }: CoverJob, width: number) {
  const height = width * RATIO;
  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d');
  const art = coverArt(title, category, width);
  context.drawImage(await loadImage(Buffer.from(art.svg)), 0, 0, width, height);
  const margin = width * 0.08;
  const room = width - margin * 2;
  const small = (limit: number) => {
    let size = width * 0.066;
    do {
      context.font = `${size}px Vollkorn`;
      size *= 0.95;
    } while (context.measureText(author).width > limit);
  };

  if (art.layout === 'nhan') {
    // nhãn giấy giữa bìa, chữ có chân, kiểu sách bìa vải
    const inside = room - width * 0.12;
    const { size, lines } = fit(context, title, (value) => `bold ${value}px Vollkorn`, width * 0.14, inside, height * 0.26, 1.08);
    const tall = lines.length * size * 1.08 + width * 0.27;
    const top = (height - tall) / 2;
    context.shadowColor = 'rgba(0,0,0,0.35)';
    context.shadowBlur = width * 0.03;
    context.shadowOffsetY = width * 0.012;
    context.fillStyle = '#f6f1e4';
    context.fillRect(margin, top, room, tall);
    context.shadowColor = 'transparent';
    context.strokeStyle = '#2a2621';
    context.lineWidth = Math.max(1, width * 0.006);
    context.strokeRect(margin + width * 0.025, top + width * 0.025, room - width * 0.05, tall - width * 0.05);
    context.fillStyle = '#2a2621';
    context.textAlign = 'center';
    context.font = `bold ${size}px Vollkorn`;
    lines.forEach((line, index) => context.fillText(line, width / 2, top + width * 0.09 + size * (0.78 + index * 1.08)));
    small(inside);
    context.fillText(author, width / 2, top + tall - width * 0.07);
  } else {
    const above = art.layout === 'tren';
    const { size, lines } = fit(context, title, (value) => `bold ${value}px "Yanone Kaffeesatz"`, width * 0.225, room, height * 0.367 - width * 0.21, 0.92);
    const top = (above ? 0 : height * 0.633) + width * 0.05;
    context.fillStyle = art.ground;
    context.fillRect(0, above ? 0 : height * 0.633, width, height * 0.367);
    context.fillStyle = art.ink;
    context.font = `bold ${size}px "Yanone Kaffeesatz"`;
    lines.forEach((line, index) => context.fillText(line, margin, top + size * (0.82 + index * 0.92)));
    small(room);
    context.fillText(author, margin, (above ? height * 0.367 : height) - width * 0.055);
  }
  printed(context, width, height);
  return canvas;
}

async function cropPhoto(file: string, width: number) {
  const image = await loadImage(file);
  const sourceWidth = Math.min(image.width, image.height / RATIO);
  const sourceHeight = sourceWidth * RATIO;
  const canvas = createCanvas(width, Math.round(width * RATIO));
  canvas.getContext('2d').drawImage(image, (image.width - sourceWidth) / 2, (image.height - sourceHeight) / 2, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function renderCover(job: CoverJob, storage: string) {
  const folder = join(storage, 'covers', job.bookId);
  await mkdir(folder, { recursive: true });
  for (const width of WIDTHS) {
    const canvas = job.file ? await cropPhoto(job.file, width) : await drawCover(job, width);
    await writeFile(join(folder, `${width}.jpg`), canvas.toBuffer('image/jpeg', { quality: 0.9 }));
  }
  await api(`/books/${encodeURIComponent(job.bookId)}/cover-ready`, { version: job.version });
}
