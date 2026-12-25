import { ISLANDS, type Leg, type Point } from '@didau/rules';
import * as T from 'three';
import { createTravel, glowMap } from './travel';

/**
 * Bản đồ nổi dựng từ dữ liệu thật: màu đất theo ảnh vệ tinh của NASA, độ cao và đường bờ theo bản đồ địa hình
 * (nguồn ở trang /nguon-anh, công cụ sinh ở quay/_anh/bd). Độ cao phóng đại khoảng 20 lần cho dễ nhìn.
 * x theo kinh độ, z theo vĩ độ (bắc là âm).
 */
const SX = 0.96;
const SZ = 1.07;
const world = ([lon, lat]: Point, y = 0) => new T.Vector3((lon - 107.6) * SX, y, (16 - lat) * SZ);

const LAND = { west: 101.8, east: 110.3, south: 8, north: 24 };
const SEA = { west: 97, east: 121, south: 3, north: 27 };
/** Mặt đất nằm trên mặt nước một chút; nét bờ do độ trong của ảnh quyết định nên không răng cưa. */
const FLOOR = 0.014;
const TOP = 0.38;

const hash = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43_758.5453;
  return value - Math.floor(value);
};
const smooth = (value: number) => value * value * (3 - 2 * value);
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

async function picture(name: string) {
  const image = new Image();
  image.src = `/dia-hinh/${name}`;
  await image.decode();
  return image;
}
function pixelsOf(image: HTMLImageElement, width = image.width, height = image.height) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(image, 0, 0, width, height);
  return pen.getImageData(0, 0, width, height);
}

/** Đảo nhỏ vẽ bằng chấm; đảo đã có trong dữ liệu địa hình thì thôi. */
const dots = () => ISLANDS.flatMap((island) => (island.dots ?? []).map((at) => ({ at, r: 0.05 })));

interface Ground {
  land: T.BufferGeometry;
  colour: T.Texture;
  shore: T.DataTexture;
  /** Độ cao đã phóng đại; ngoài khung dữ liệu thì bằng mặt nước. */
  height(lon: number, lat: number): number;
  ours(lon: number, lat: number): boolean;
}

async function load(): Promise<Ground> {
  const [colours, heights, coast] = await Promise.all([picture('mat-dat.webp'), picture('do-cao.png'), picture('bo-bien.png')]);
  const { width: columns, height: rows, data } = pixelsOf(heights);
  const shown = pixelsOf(colours, columns, rows).data;
  const lift = (i: number, j: number) => FLOOR + (data[(j * columns + i) * 4]! / 255) ** 1.75 * TOP;
  const height = (lon: number, lat: number) => {
    const x = ((lon - LAND.west) / (LAND.east - LAND.west)) * columns - 0.5;
    const y = ((LAND.north - lat) / (LAND.north - LAND.south)) * rows - 0.5;
    if (x < 0 || y < 0 || x >= columns - 1 || y >= rows - 1) return FLOOR;
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [x - i, y - j];
    return (lift(i, j) * (1 - u) + lift(i + 1, j) * u) * (1 - v) + (lift(i, j + 1) * (1 - u) + lift(i + 1, j + 1) * u) * v;
  };

  const positions = new Float32Array(columns * rows * 3);
  const uvs = new Float32Array(columns * rows * 2);
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < columns; i += 1) {
    const [u, v] = [(i + 0.5) / columns, (j + 0.5) / rows];
    world([LAND.west + u * (LAND.east - LAND.west), LAND.north - v * (LAND.north - LAND.south)], lift(i, j)).toArray(positions, (j * columns + i) * 3);
    uvs.set([u, 1 - v], (j * columns + i) * 2);
  }
  // ô nào không có đất trong ảnh màu thì bỏ, còn chừng một nửa
  const index: number[] = [];
  const seen = (i: number, j: number) => shown[(j * columns + i) * 4 + 3]! > 2;
  for (let j = 0; j < rows - 1; j += 1) for (let i = 0; i < columns - 1; i += 1) {
    if (!seen(i, j) && !seen(i + 1, j) && !seen(i, j + 1) && !seen(i + 1, j + 1)) continue;
    const at = j * columns + i;
    index.push(at, at + columns, at + 1, at + 1, at + columns, at + columns + 1);
  }
  const land = new T.BufferGeometry();
  land.setAttribute('position', new T.BufferAttribute(positions, 3));
  land.setAttribute('uv', new T.BufferAttribute(uvs, 2));
  land.setIndex(index);
  land.computeVertexNormals();

  const colour = new T.Texture(colours);
  colour.colorSpace = T.SRGBColorSpace;
  colour.anisotropy = 8;
  colour.needsUpdate = true;

  // đỏ: khoảng cách tới bờ, lục: độ rõ của biển, lam: thuộc Việt Nam; các đảo xa thêm vào ở đây
  const edge = pixelsOf(coast);
  const size = edge.width;
  const sea = new Uint8Array(edge.data);
  const step = (SEA.east - SEA.west) / size;
  for (const { at, r } of dots()) {
    const [x, y] = [(at[0] - SEA.west) / step, (SEA.north - at[1]) / step];
    const reach = Math.ceil(0.6 / step);
    for (let j = Math.max(0, Math.floor(y) - reach); j < Math.min(size, y + reach); j += 1) for (let i = Math.max(0, Math.floor(x) - reach); i < Math.min(size, x + reach); i += 1) {
      const spot = (j * size + i) * 4;
      sea[spot] = Math.min(sea[spot]!, Math.max(0, Math.hypot(i - x, j - y) * step - r) * 460);
    }
  }
  const shore = new T.DataTexture(sea, size, size);
  shore.flipY = true;
  shore.magFilter = T.LinearFilter;
  shore.minFilter = T.LinearFilter;
  shore.needsUpdate = true;
  const ours = (lon: number, lat: number) => {
    const [i, j] = [Math.floor((lon - SEA.west) / step), Math.floor((SEA.north - lat) / step)];
    return i >= 0 && j >= 0 && i < size && j < size && sea[(j * size + i) * 4 + 2]! > 128;
  };
  return { land, colour, shore, height, ours };
}
let cache: Promise<Ground> | null = null;
const assets = () => (cache ??= load().catch((cause) => { cache = null; throw cause; }));

const FOG = '#bfe7ea';
/** Trời theo giờ: màu nắng, độ sáng, màu trời, màu đất hắt lên, độ sáng nền, màu sương, độ tối của biển. */
const SKY: [hour: number, sun: string, power: number, sky: string, ground: string, base: number, fog: string, sea: string][] = [
  [5, '#ff9a6b', 1.5, '#cfc3e6', '#8a7f8c', 1.15, '#e6c3c4', '#d9b3c4'],
  [7, '#ffd29a', 2.6, '#e6eeff', '#9aa97e', 1.6, '#dfe6df', '#fbf0e4'],
  [9, '#ffeccb', 3.1, '#eef7ff', '#a9bf96', 2, FOG, '#ffffff'],
  [15, '#ffe9c4', 3.1, '#eef7ff', '#a9bf96', 1.95, FOG, '#ffffff'],
  [17.5, '#ff8f4a', 2.9, '#ffd9c0', '#9a7f6a', 1.25, '#f2b598', '#ffc9a6'],
  [18.7, '#c76b8e', 1.1, '#9d8fc4', '#4d4a6a', 1, '#8a6f9c', '#8b7bb0'],
  [20, '#9db8ff', 0.85, '#4a63a8', '#1d2748', 1.05, '#22325f', '#43568c'],
  [23, '#9db8ff', 0.7, '#3d5596', '#182040', 0.95, '#1b2950', '#364a80'],
];
/** Phố xá sáng đèn về đêm: [kinh, vĩ, độ tỏa, số đèn]. */
const TOWNS: [number, number, number, number][] = [[105.85, 21.02, 0.34, 70], [106.68, 20.86, 0.16, 22], [107.08, 20.96, 0.14, 16], [105.68, 18.67, 0.14, 14], [107.59, 16.46, 0.13, 16], [108.2, 16.05, 0.2, 34], [109.2, 13.78, 0.13, 14], [109.19, 12.24, 0.16, 22], [108.44, 11.94, 0.16, 20], [108.04, 12.67, 0.15, 14], [106.7, 10.78, 0.42, 95], [107.08, 10.36, 0.13, 16], [105.77, 10.03, 0.24, 30], [105.15, 9.18, 0.14, 12], [104, 10.22, 0.12, 14], [103.97, 22.34, 0.1, 9], [104.98, 22.82, 0.1, 8], [103.02, 21.39, 0.1, 8]];
const SEA_VERTEX = 'varying vec2 vUv; varying float vDepth; varying vec3 vAt; void main(){ vUv = uv; vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; vec4 view = viewMatrix * at; vDepth = -view.z; gl_Position = projectionMatrix * view; }';
const SEA_FRAGMENT = `
uniform sampler2D shore; uniform float time; uniform vec3 fog; uniform float far; uniform vec3 tint; uniform float glow;
varying vec2 vUv; varying float vDepth; varying vec3 vAt;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec4 map = texture2D(shore, vUv);
  float d = map.r * 1.34;
  float n = noise(vAt.xz * 3.0 + time * 0.12);
  vec3 color = mix(vec3(0.52, 0.86, 0.83), vec3(0.18, 0.64, 0.73), smoothstep(0.0, 0.26, d + n * 0.04));
  color = mix(color, vec3(0.055, 0.42, 0.57), smoothstep(0.2, 1.3, d + n * 0.10));
  float ring = sin(d * 62.0 - time * 1.5 + n * 5.0);
  color = mix(color, vec3(1.0), smoothstep(0.72, 1.0, ring) * exp(-d * 13.0) * 0.45);
  float ripple = noise(vec2(vAt.x * 2.2 + time * 0.25, vAt.z * 9.0 - time * 0.1));
  color += smoothstep(0.88, 1.0, ripple) * 0.03;
  // vệt nắng lấp lánh trên mặt nước, về phía mặt trời
  float lane = exp(-pow((vAt.x - 4.6 - vAt.z * 0.10) / 3.4, 2.0));
  float spark = noise(vec2(vAt.x * 7.0 + time * 0.5, vAt.z * 21.0 - time * 0.35)) * noise(vec2(vAt.x * 11.0 - time * 0.4, vAt.z * 15.0));
  color *= tint;
  color += vec3(1.0, 0.93, 0.74) * tint * smoothstep(0.50, 0.74, spark) * lane * 0.1 * glow;
  color = mix(color, vec3(1.0, 0.90, 0.68) * tint, lane * 0.10 * glow);
  float haze = smoothstep(far * 0.95, far * 2.3, vDepth);
  gl_FragColor = vec4(mix(color, fog, haze), map.g);
  #include <colorspace_fragment>
}`;

/** photo: vẽ ghim ảnh bằng thẻ HTML đi theo điểm này; không có thì dựng cột cây số. rank nhỏ được hiện ảnh trước khi chật chỗ. */
export interface TerrainPin { id: string; at: Point; muted?: boolean; photo?: boolean; rank?: number }
export interface TerrainView { points: Point[]; close?: boolean; focus?: Point }

export interface Terrain {
  pins(pins: TerrainPin[]): void;
  activate(id: string | null): void;
  look(view: TerrainView | null): void;
  /** Diễn hành trình qua các chặng: đường kẻ dần, đúng phương tiện chạy, máy quay bám theo. room: phần bề ngang còn trống cho bản đồ. */
  journey(legs: Leg[], room?: number): void;
  /** Vị trí trên hành trình tính theo số chặng; null thì tự diễn. */
  travel(at: number | null): void;
  replay(leg: number): void;
  /** Dời tâm nhìn sang phải một phần bề ngang, chừa chỗ cho chữ bên trái. */
  shift(part: number): void;
  resize(): void;
  play(on: boolean): void;
  nearest(x: number, y: number): string | null;
  /** Khách tự xoay, dời và phóng to; số tính theo phần của khung. */
  turn(x: number, y: number): void;
  pan(x: number, y: number): void;
  zoom(factor: number): void;
  recenter(): void;
  /** Hướng đang nhìn, tính bằng độ, để la bàn quay theo. */
  bearing(): number;
  /** Giờ trong ngày, 5 đến 23: nắng, trời và biển đổi theo; tối thì phố xá lên đèn. */
  hour(at: number): void;
  dispose(): void;
}

function stone() {
  const outline = (from: number) => {
    const shape = new T.Shape();
    shape.moveTo(-0.2, from);
    shape.lineTo(-0.2, 0.42);
    shape.absarc(0, 0.42, 0.2, Math.PI, 0, true);
    shape.lineTo(0.2, from);
    return shape;
  };
  const options = { depth: 0.13, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 2, curveSegments: 14 };
  return { body: new T.ExtrudeGeometry(outline(0), options).translate(0, 0, -0.065), cap: new T.ExtrudeGeometry(outline(0.36), { ...options, bevelSize: 0.03, bevelThickness: 0.03 }).translate(0, 0, -0.065) };
}

function cloud(material: T.Material) {
  const group = new T.Group();
  for (const [x, y, z, r] of [[0, 0, 0, 0.34], [0.36, -0.04, 0.05, 0.25], [-0.36, -0.03, -0.04, 0.27], [0.14, 0.13, -0.07, 0.24], [-0.62, -0.08, 0.02, 0.17], [0.62, -0.09, 0, 0.16]] as const) {
    const puff = new T.Mesh(new T.IcosahedronGeometry(r, 2), material);
    puff.position.set(x, y, z);
    puff.scale.y = 0.66;
    group.add(puff);
  }
  return group;
}

export async function createTerrain(canvas: HTMLCanvasElement, tags: Map<string, HTMLElement>, calm: boolean, told: (leg: number, done: boolean) => void = () => undefined): Promise<Terrain> {
  const earth = await assets();
  const topOf = (at: Point) => earth.height(at[0], at[1]);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  scene.fog = new T.Fog(FOG, 22, 60);
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 140);
  const air = new T.HemisphereLight('#e8f6ff', '#8fae7a', 1.75);
  scene.add(air);
  const sun = new T.DirectionalLight('#ffe2ad', 3.1);
  sun.position.set(-11, 10, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  // nhìn gần thì ảnh vệ tinh bị nhòe, nên thêm vân mịn cho mặt đất
  const detail = { value: 0 };
  const soil = new T.MeshLambertMaterial({ map: earth.colour, transparent: true, alphaTest: 0.02 });
  soil.onBeforeCompile = (shader) => {
    shader.uniforms.detail = detail;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSoil;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSoil = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSoil; uniform float detail;\nfloat grain(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(grain(i), grain(i + vec2(1, 0)), f.x), mix(grain(i + vec2(0, 1)), grain(i + vec2(1, 1)), f.x), f.y); }')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat fine = soft(vSoil.xz * 26.0) * 0.4 + soft(vSoil.xz * 71.0) * 0.35 + soft(vSoil.xz * 190.0) * 0.25;\ndiffuseColor.rgb *= mix(1.0, 0.72 + fine * 0.56, detail);');
  };
  const terrain = new T.Mesh(earth.land, soil);
  terrain.castShadow = true;
  terrain.receiveShadow = true;
  terrain.renderOrder = 1; // vẽ sau biển để mép bờ hòa vào nước
  scene.add(terrain);
  const seaMaterial = new T.ShaderMaterial({ uniforms: { shore: { value: earth.shore }, time: { value: 0 }, fog: { value: new T.Color(FOG) }, far: { value: 24 }, tint: { value: new T.Color('#ffffff') }, glow: { value: 1 } }, vertexShader: SEA_VERTEX, fragmentShader: SEA_FRAGMENT, transparent: true });
  const sea = new T.Mesh(new T.PlaneGeometry((SEA.east - SEA.west) * SX, (SEA.north - SEA.south) * SZ), seaMaterial);
  sea.rotation.x = -Math.PI / 2;
  sea.position.copy(world([(SEA.west + SEA.east) / 2, (SEA.south + SEA.north) / 2]));
  scene.add(sea);

  const sand = new T.MeshLambertMaterial({ color: '#f3e2a4' });
  const leaf = new T.MeshLambertMaterial({ color: '#4fae62', flatShading: true });
  for (const { at, r } of dots()) {
    const beach = new T.Mesh(new T.CylinderGeometry(r, r * 1.2, 0.03, 12), sand);
    beach.position.copy(world(at, 0.006));
    const hill = new T.Mesh(new T.ConeGeometry(r * 0.78, r * 0.7 + 0.03, 7), leaf);
    hill.position.copy(world(at, 0.02 + (r * 0.7 + 0.03) / 2));
    hill.castShadow = true;
    scene.add(beach, hill);
  }
  // cụm đảo đá nhỏ ở vịnh Hạ Long, bản đồ gốc không vẽ tới
  const rocks = new T.InstancedMesh(new T.ConeGeometry(0.016, 0.055, 6), new T.MeshLambertMaterial({ color: '#5f9a86', flatShading: true }), 26);
  const matrix = new T.Matrix4();
  for (let i = 0; i < rocks.count; i += 1) rocks.setMatrixAt(i, matrix.makeTranslation(world([107.05 + hash(i, 1) * 0.5, 20.7 + hash(i, 2) * 0.2], 0.02)));
  rocks.castShadow = true;
  scene.add(rocks);

  const white = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#dfeef0', emissiveIntensity: 0.35, transparent: true, opacity: 0.94 });
  const clouds = [[111.4, 19.6], [112.2, 13.4], [110.6, 8.2]].map(([lon, lat], i) => {
    const group = cloud(white);
    group.position.copy(world([lon!, lat!], 1.7 + hash(i, 7) * 0.9));
    group.scale.setScalar(0.5 + hash(i, 9) * 0.4);
    for (const puff of group.children) puff.renderOrder = 3;
    scene.add(group);
    return group;
  });


  // đèn đêm: chấm vàng rải quanh các thành phố
  const spots: number[] = [];
  for (const [lon, lat, spread, count] of TOWNS) for (let i = 0; i < count; i += 1) {
    const [turn, away] = [hash(i, lon) * Math.PI * 2, Math.sqrt(hash(lat, i)) * spread * (hash(i, 5) < 0.2 ? 1.9 : 1)];
    const at: Point = [lon + Math.cos(turn) * away, lat + Math.sin(turn) * away];
    if (earth.ours(...at)) spots.push(...world(at, topOf(at) + 0.02).toArray());
  }
  const lamps = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(spots, 3)), new T.PointsMaterial({ color: '#ffd98a', map: glowMap('255,255,255', 1), size: 0.13, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  lamps.renderOrder = 2;
  scene.add(lamps);

  const shapes = stone();
  const paint = { body: new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.28 }), cap: new T.MeshLambertMaterial({ color: '#e0352a', emissive: '#c02018', emissiveIntensity: 0.22 }) };
  interface Mark { photo: boolean; rank: number; big: boolean; id: string; group: T.Group; ground: T.Vector3; muted: boolean; size: number; born: number }
  let marks: Mark[] = [];
  let active: string | null = null;

  const travel = createTravel(scene, { world, height: (x, z) => earth.height(x / SX + 107.6, 16 - z / SZ) }, calm, told);
  let room = 0.8;
  let dark = 0;

  const all = { target: world([108.3, 15.05]), radius: 32, polar: 0.56, azimuth: 0.05 };
  const goal = { ...all, target: all.target.clone(), shift: 0 };
  const eye = { ...all, target: all.target.clone(), shift: 0 };
  let aspect = 1;
  const pointer = { x: 0, y: 0 };
  // phần khách tự xoay, cộng thêm vào góc máy của trang; bay sang nơi khác thì trả về 0
  const still = { azimuth: 0, polar: 0, zoom: 1, x: 0, z: 0 };
  const hand = { ...still };
  const held = { ...still };
  const letGo = () => { Object.assign(hand, still); held.azimuth = Math.atan2(Math.sin(held.azimuth), Math.cos(held.azimuth)); };
  const day = { at: 9, now: 9 };
  const [colorA, colorB] = [new T.Color(), new T.Color()];
  function light() {
    const index = Math.max(1, SKY.findIndex(([hour]) => hour >= day.now));
    const [low, high] = [SKY[index - 1]!, SKY[index] ?? SKY[SKY.length - 1]!];
    const part = clamp((day.now - low[0]) / (high[0] - low[0] || 1));
    const blend = (target: T.Color, from: string, to: string) => target.copy(colorA.set(from)).lerp(colorB.set(to), part);
    const night = smooth(clamp((day.now - 18) / 1.6));
    dark = night;
    blend(sun.color, low[1], high[1]);
    sun.intensity = low[2] + (high[2] - low[2]) * part;
    blend(air.color, low[3], high[3]);
    blend(air.groundColor, low[4], high[4]);
    air.intensity = low[5] + (high[5] - low[5]) * part;
    blend((scene.fog as T.Fog).color, low[6], high[6]);
    blend(seaMaterial.uniforms.fog!.value as T.Color, low[6], high[6]);
    blend(seaMaterial.uniforms.tint!.value as T.Color, low[7], high[7]);
    seaMaterial.uniforms.glow!.value = 1 - night * 0.75;
    // mặt trời đi từ đông sang tây; sau 19 giờ thì thành trăng
    const turn = ((Math.min(day.now, 18.4) - 6) / 12) * Math.PI;
    if (day.now < 18.8) sun.position.set(Math.cos(turn) * 13, Math.max(1.8, Math.sin(turn) * 13), 5);
    else sun.position.set(-6, 11, 6);
    (lamps.material as T.PointsMaterial).opacity = night * 0.95;
    paint.body.emissiveIntensity = 0.28 + night * 0.3;
    paint.cap.emissiveIntensity = 0.22 + night * 0.5;
    white.color.set('#ffffff').lerp(colorA.set('#5a6da8'), night);
    white.emissiveIntensity = 0.35 * (1 - night * 0.8);
  }
  light();
  const onMove = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = clamp((event.clientX - box.left) / box.width) - 0.5;
    pointer.y = clamp((event.clientY - box.top) / box.height) - 0.5;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const fit = () => (aspect < 1.15 ? 1.15 / Math.max(aspect, 0.55) : 1);
  const spot = new T.Vector3();
  const spotAbove = new T.Vector3();
  let last = 0;
  let time = 0;
  let running = false;
  let frame = 0;
  let shadowsUntil = 3;
  let heading = 0;

  /** Tên nơi dừng trên hành trình: đặt bên nào còn trống thì đặt, đang ở bên nào thì ưu tiên giữ bên đó. */
  const sides = new Map<string, string>();
  function placeStations(screen: (at: T.Vector3) => [number, number, boolean], put: (element: HTMLElement, x: number, y: number, seen: boolean) => void) {
    const shown = travel.stations().map((station) => ({ station, element: tags.get(`tram:${station.name}`), at: screen(station.at) })).filter((row) => row.element);
    const riding = travel.vehicles().map((at) => screen(at));
    const boxes: [number, number, number, number][] = shown.filter((row) => row.at[2]).map(({ at: [x, y] }) => [x - 7, y - 7, x + 7, y + 7]);
    for (const { station, element, at: [x, y, seen] } of shown) {
      // lúc khách đang đọc lịch trình thì nơi sắp tới cũng ghi tên, trên biển trắng
      element!.dataset.toi = station.reached ? '1' : travel.held() ? '2' : '0';
      element!.dataset.che = riding.some(([a, b]) => Math.hypot(a - x, b - y) < 24) ? '1' : '0';
      put(element!, x, y, seen);
      if (!seen || (!station.reached && !travel.held())) continue;
      const [w, h] = [((element!.firstElementChild as HTMLElement | null)?.offsetWidth ?? 80) + 4, 24];
      const spots: Record<string, [number, number, number, number]> = { phai: [x + 12, y - h / 2, x + 12 + w, y + h / 2], trai: [x - 12 - w, y - h / 2, x - 12, y + h / 2], duoi: [x - w / 2, y + 11, x + w / 2, y + 11 + h], tren: [x - w / 2, y - 11 - h, x + w / 2, y - 11] };
      const free = (side: string) => { const [l, t, r, b] = spots[side]!; return !boxes.some(([a, c, d, e]) => l < d && r > a && t < e && b > c); };
      const before = sides.get(station.name);
      const side = [before, 'phai', 'trai', 'duoi', 'tren'].find((name) => name && free(name));
      element!.dataset.ben = side ?? 'an';
      if (side) { sides.set(station.name, side); boxes.push(spots[side]!); }
    }
  }

  /** Ghim ảnh chỉ hiện ở nơi còn chỗ: xếp theo độ ưu tiên, nơi nào đè lên ghim trước thì lùi thành chấm. Phóng gần thì thêm chỗ, thêm ảnh. */
  function placeTags() {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    const small = w < 620;
    const [gapX, gapY] = small ? [60, 74] : [84, 94];
    const shown: [number, number][] = [];
    const taken: [number, number][] = [];
    const screen = (at: T.Vector3): [number, number, boolean] => {
      spot.copy(at).project(camera);
      return [((spot.x + 1) / 2) * w, ((1 - spot.y) / 2) * h, spot.z < 1 && Math.abs(spot.x) < 1.05 && Math.abs(spot.y) < 1.05];
    };
    const put = (element: HTMLElement, x: number, y: number, seen: boolean) => {
      element.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`;
      element.style.visibility = seen ? 'visible' : 'hidden';
    };
    const story = travel.active();
    if (story) placeStations(screen, put);
    const order = [...marks].sort((a, b) => Number(b.id === active) - Number(a.id === active) || Number(a.muted) - Number(b.muted) || a.rank - b.rank);
    for (const mark of order) {
      const element = tags.get(mark.id);
      if (!element) continue;
      if (mark.photo) {
        const [x, y, seen] = screen(mark.ground);
        // đang hiện ảnh thì giữ, đến khi bị đè hẳn, để xoay bản đồ không nhấp nháy
        const slack = mark.big ? 0.84 : 1;
        if (story) {
          // đang kể chuyến này thì ảnh nơi khác lùi hết thành chấm nhỏ
          mark.big = false;
          element.dataset.kieu = mark.id === active ? 'an' : 'xa';
          put(element, x, y, seen && mark.id !== active && !mark.muted);
          continue;
        }
        mark.big = !mark.muted && (mark.id === active || (!active && seen && !shown.some(([a, b]) => Math.abs(a - x) < gapX * slack && Math.abs(b - y) < gapY * slack)));
        if (mark.big && seen) shown.push([x, y]);
        element.dataset.kieu = mark.big ? 'anh' : mark.muted ? 'mo' : 'cham';
        // chấm nằm đúng chỗ tên của ghim khác thì nhường, phóng gần sẽ hiện
        const under = !mark.big && shown.some(([a, b]) => Math.abs(a - x) < 36 && y - b > -5 && y - b < 26);
        put(element, x, y, seen && !under && time > mark.born);
      } else {
        const [x, y, seen] = screen(spotAbove.copy(mark.group.position).setY(mark.group.position.y + 0.68 * mark.group.scale.y));
        const free = !taken.some(([a, b]) => Math.abs(a - x) < 92 && Math.abs(b - y) < 32);
        if (seen && free && element.classList.contains('hien')) taken.push([x, y]);
        put(element, x, y, seen && free);
      }
    }
    for (const island of ISLANDS) {
      const element = tags.get(island.name);
      if (island.label && element) put(element, ...screen(world(island.labelAt ?? island.at ?? island.dots![0]!, 0.05)));
    }
  }

  function step(delta: number) {
    time += delta;
    const ease = calm ? 1 : 1 - Math.exp(-delta * 2.3);
    const lens = { aspect, room, fit: fit() };
    const view = travel.update(delta, time, { radius: eye.radius * lens.fit * held.zoom, height: canvas.clientHeight || 800, night: dark, facing: camera.quaternion, lens });
    (lamps.material as T.PointsMaterial).size = 0.2 * clamp((eye.radius * held.zoom) / 26, 0.22, 1); // lại gần thì đèn nhỏ lại, không thành đốm to
    if (view) Object.assign(goal, view);
    eye.target.lerp(goal.target, ease);
    eye.radius *= (goal.radius / eye.radius) ** ease;
    eye.polar += (goal.polar - eye.polar) * ease;
    eye.azimuth += (goal.azimuth - eye.azimuth) * ease;
    eye.shift += (goal.shift - eye.shift) * ease;
    const sway = calm ? 0 : 1;
    const grip = calm ? 1 : 1 - Math.exp(-delta * 9);
    for (const key of ['azimuth', 'polar', 'zoom', 'x', 'z'] as const) held[key] += (hand[key] - held[key]) * grip;
    const touched = hand.azimuth || hand.polar || hand.zoom !== 1 || hand.x || hand.z ? 0.25 : 1;
    if (Math.abs(day.at - day.now) > 0.002) {
      day.now += (day.at - day.now) * (calm ? 1 : 1 - Math.exp(-delta * 4));
      light();
      shadowsUntil = time + 0.4;
    }
    const azimuth = eye.azimuth + held.azimuth + sway * touched * (Math.sin(time * 0.13) * 0.05 + pointer.x * 0.16);
    const polar = clamp(eye.polar + held.polar + sway * touched * pointer.y * -0.07, 0.12, 1.36);
    const radius = eye.radius * lens.fit * held.zoom;
    const [tx, tz] = [eye.target.x + held.x, eye.target.z + held.z];
    camera.position.set(tx + radius * Math.sin(polar) * Math.sin(azimuth), eye.target.y + radius * Math.cos(polar), tz + radius * Math.sin(polar) * Math.cos(azimuth));
    camera.lookAt(tx, eye.target.y, tz);
    heading = azimuth;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (eye.shift > 0.001) camera.setViewOffset(w, h, -eye.shift * w, -0.022 * h, w, h);
    else camera.clearViewOffset();
    camera.updateMatrixWorld();
    (scene.fog as T.Fog).near = radius * 1.12;
    (scene.fog as T.Fog).far = radius * 2.5;
    seaMaterial.uniforms.far!.value = radius;
    seaMaterial.uniforms.time!.value = calm ? 0 : time;

    const base = 0.98 * ((eye.radius * held.zoom) / 25) ** 0.62;
    for (const mark of marks) {
      if (mark.photo) continue;
      const wanted = mark.muted ? 0.3 : mark.id === active ? 1.35 : 1;
      mark.size += (wanted - mark.size) * (calm ? 1 : 1 - Math.exp(-delta * 7));
      const age = calm ? 9 : time - mark.born;
      const fall = age < 0 ? 1 : age < 0.55 ? 1 - (age / 0.55) ** 2 : 0;
      const squash = age > 0.55 && age < 1.1 ? Math.sin((age - 0.55) * 17) * Math.exp(-(age - 0.55) * 7) * 0.3 : 0;
      mark.group.visible = age >= 0;
      mark.group.position.set(mark.ground.x, mark.ground.y + fall * 5, mark.ground.z - base * 0.16); // lùi sau đường một chút cho xe chạy qua phía trước
      mark.group.scale.set(base * mark.size * (1 + squash), base * mark.size * (1 - squash), base * mark.size * (1 + squash));
      mark.group.rotation.set(-0.5 * (1 - clamp(polar - 0.55)), azimuth, 0, 'YXZ'); // ngả về phía người xem cho thấy mặt cột
    }
    if (!calm) {
      for (const [i, group] of clouds.entries()) {
        group.position.x += delta * (0.025 + (i % 3) * 0.012);
        if (group.position.x > 9) group.position.x = -8;
      }
    }
    // mây mờ đi khi máy quay xuống gần, để không che đường
    white.opacity += ((goal.radius < 14 ? 0.12 : 0.94) - white.opacity) * ease;
    detail.value = clamp((13 - eye.radius * held.zoom) / 8);
    renderer.shadowMap.autoUpdate = shadowsUntil > time;
    placeTags();
    renderer.render(scene, camera);
  }

  const loop = () => {
    if (!running) return;
    frame = requestAnimationFrame(loop);
    const now = performance.now() / 1_000;
    step(Math.min(now - last, 0.05));
    last = now;
  };
  const once = () => { if (calm || !running) step(0.016); };

  return {
    pins(list) {
      const first = marks.length === 0;
      if (list.length === marks.length && list.every((pin, i) => pin.id === marks[i]!.id)) {
        list.forEach((pin, i) => { Object.assign(marks[i]!, { muted: Boolean(pin.muted), rank: pin.rank ?? 99 }); });
      } else {
        for (const mark of marks) scene.remove(mark.group);
        marks = list.map((pin, i) => {
          const group = new T.Group();
          const parts = pin.photo ? [] : [new T.Mesh(shapes.body, paint.body), new T.Mesh(shapes.cap, paint.cap)];
          for (const part of parts) part.castShadow = true;
          if (parts.length) group.add(...parts);
          group.visible = false;
          scene.add(group);
          return { photo: Boolean(pin.photo), rank: pin.rank ?? 99, big: false, id: pin.id, group, ground: world(pin.at, topOf(pin.at) - 0.01), muted: Boolean(pin.muted), size: 1, born: time + (first ? 0.5 + i * 0.07 : 0) };
        });
        shadowsUntil = time + 4;
      }
      once();
    },
    activate(id) {
      active = id;
      shadowsUntil = time + 2;
      once();
    },
    look(view) {
      letGo();
      if (!view?.points.length) Object.assign(goal, { ...all, target: all.target.clone(), shift: goal.shift });
      else {
        const spots = view.points.map((point) => world(point, topOf(point)));
        const box = new T.Box3().setFromPoints(spots);
        const size = box.getSize(new T.Vector3());
        box.getCenter(goal.target);
        if (view.focus) goal.target.lerp(world(view.focus, topOf(view.focus)), 0.8);
        goal.radius = Math.max(view.close ? 4 : 7.5, Math.max(size.x * 2.6, size.z * 2.5) + 2.8);
        goal.polar = view.close ? 0.92 : 0.84;
        goal.azimuth = 0.24;
      }
      shadowsUntil = time + 3;
      once();
    },
    journey(legs, free = 0.8) {
      room = free;
      sides.clear();
      travel.set(legs);
      shadowsUntil = time + 2;
      once();
    },
    travel(at) {
      travel.seek(at);
      once();
    },
    replay(leg) {
      travel.replay(leg);
      once();
    },
    shift(part) {
      goal.shift = part;
      if (calm) eye.shift = part;
      once();
    },
    resize() {
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      if (!w || !h) return;
      aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      once();
    },
    play(on) {
      if (on === running) return;
      running = on && !calm;
      cancelAnimationFrame(frame);
      if (running) {
        last = performance.now() / 1_000;
        loop();
      }
    },
    nearest(x, y) {
      const box = canvas.getBoundingClientRect();
      let best: string | null = null;
      let reach = 1; // tính theo phần của tầm bắt: ảnh to thì bắt rộng, chấm nhỏ thì bắt hẹp
      for (const mark of marks) {
        if (mark.muted || (mark.photo && travel.active() && mark.id === active)) continue;
        if (mark.photo && tags.get(mark.id)?.style.visibility === 'hidden') continue;
        if (mark.photo) spot.copy(mark.ground).project(camera);
        else spot.copy(mark.group.position).setY(mark.group.position.y + 0.3 * mark.group.scale.y).project(camera);
        const [dx, dy] = [((spot.x + 1) / 2) * box.width - (x - box.left), ((1 - spot.y) / 2) * box.height - (y - box.top)];
        const distance = mark.photo ? Math.hypot(dx, dy - (mark.big ? 44 : 3)) / (mark.big ? 36 : 15) : Math.hypot(dx, dy) / 46;
        if (distance < reach) [best, reach] = [mark.id, distance];
      }
      return best;
    },
    turn(x, y) {
      hand.azimuth -= x * 3.4;
      hand.polar = clamp(hand.polar - y * 1.5, 0.14 - goal.polar, 1.34 - goal.polar);
      once();
    },
    pan(x, y) {
      const far = eye.radius * held.zoom * 0.62;
      hand.x = clamp(hand.x - (x * Math.cos(heading) + y * Math.sin(heading)) * far, -7, 7);
      hand.z = clamp(hand.z - (y * Math.cos(heading) - x * Math.sin(heading)) * far, -9, 9);
      once();
    },
    zoom(factor) {
      hand.zoom = clamp(hand.zoom * factor, Math.max(0.12, 2.2 / goal.radius), Math.min(1.5, 34 / goal.radius));
      shadowsUntil = time + 1;
      once();
    },
    recenter() {
      letGo();
      once();
    },
    bearing: () => (heading * 180) / Math.PI,
    hour(at) {
      day.at = clamp(at, 5, 23);
      once();
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      travel.dispose();
      window.removeEventListener('pointermove', onMove);
      scene.traverse((item) => {
        if (!(item instanceof T.Mesh || item instanceof T.Points) || item === terrain) return;
        item.geometry.dispose();
        for (const material of [item.material].flat()) material.dispose();
      });
      renderer.dispose();
    },
  };
}
