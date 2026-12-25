import type { Leg, Point, Ride } from '@didau/rules';
import * as T from 'three';
import { type Vehicle, createVehicles } from './vehicles';

/**
 * Diễn một chuyến đi trên bản đồ nổi: kẻ đường từng chặng, cho đúng phương tiện chạy, dừng ở mỗi nơi,
 * và chỉ cho máy quay biết nên nhìn vào đâu. Bản đồ lo phần vẽ, tệp này lo phần kể chuyện.
 */
interface Ground {
  world(point: Point, y?: number): T.Vector3;
  /** Độ cao mặt đất tại một điểm trong không gian 3D. */
  height(x: number, z: number): number;
}
export interface Shot { target: T.Vector3; radius: number; polar: number; azimuth: number }
export interface Station { name: string; at: T.Vector3; reached: boolean; origin: boolean }
interface Lens { aspect: number; room: number; fit: number }
interface Track { leg: Leg; points: T.Vector3[]; length: number; far: boolean; seconds: number; rest: number; mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>; wide: number }

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const glide = (value: number) => value ** 3 * (value * (value * 6 - 15) + 10);
const UP = new T.Vector3(0, 1, 0);

/** Kiểu nét của từng loại đường và cỡ phương tiện so với tầm nhìn. */
const STYLE: Record<Ride, { line: number; wide: number; size: number }> = {
  'xe-khach': { line: 0, wide: 0.0038, size: 0.05 }, xe: { line: 0, wide: 0.0038, size: 0.055 }, jeep: { line: 0, wide: 0.0038, size: 0.056 },
  'tau-hoa': { line: 1, wide: 0.0042, size: 0.05 }, tau: { line: 2, wide: 0.0034, size: 0.056 }, thuyen: { line: 2, wide: 0.003, size: 0.056 },
  'di-bo': { line: 3, wide: 0.0032, size: 0.062 }, bay: { line: 4, wide: 0.0042, size: 0.078 }, 'cap-treo': { line: 5, wide: 0.0014, size: 0.07 },
};

const VERTEX = 'attribute vec3 side; attribute float along; attribute float across; uniform float wide; varying float vAlong; varying float vAcross; void main(){ vAlong = along; vAcross = across; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + side * across * wide, 1.0); }';
const FRAGMENT = `
uniform float wide; uniform float done; uniform float grown; uniform float line; uniform float total; uniform float night;
varying float vAlong; varying float vAcross;
float edge(float a, float b, float x){ float w = fwidth(x); return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
void main(){
  if (vAlong > grown) discard;
  float w = fwidth(vAlong) + 1e-5;
  float went = 1.0 - smoothstep(done - w, done + w, vAlong);
  float v = abs(vAcross);
  float u = vAlong / wide;
  vec3 red = vec3(0.86, 0.21, 0.17);
  vec3 color = vec3(1.0);
  float alpha = 1.0;
  if (line < 0.5) {
    // chỗ chưa tới là vạch đứt mảnh, xe qua rồi thì thành đường liền
    vec2 at = vec2(max(abs(fract(u / 5.6) * 5.6 - 2.8) - 1.2, 0.0), vAcross);
    color = mix(vec3(1.0), mix(red, vec3(1.0), smoothstep(0.52, 0.66, v)), went);
    alpha = mix((1.0 - smoothstep(0.34, 0.5, length(at))) * 0.92, 1.0 - smoothstep(0.86, 1.0, v), went);
  } else if (line < 1.5) {
    float tie = edge(0.0, 0.62, fract(u / 1.9) * 1.9) * (1.0 - smoothstep(0.86, 0.98, v));
    float rail = edge(0.44, 0.66, v);
    color = mix(mix(vec3(0.98), vec3(0.25, 0.17, 0.13), went), mix(vec3(1.0), red, went), rail);
    alpha = max(tie * mix(0.5, 1.0, went), rail * mix(0.7, 1.0, went));
  } else if (line < 2.5) {
    vec2 at = vec2(max(abs(fract(u / 5.4) * 5.4 - 2.7) - 1.05, 0.0), vAcross * 0.95);
    alpha = (1.0 - smoothstep(0.4, 0.58, length(at))) * mix(0.42, 0.98, went);
  } else if (line < 3.5) {
    float spot = length(vec2(fract(u / 2.7) * 2.7 - 1.35, vAcross));
    color = mix(vec3(1.0), vec3(0.97, 0.76, 0.27), went);
    alpha = (1.0 - smoothstep(0.62, 0.82, spot)) * mix(0.55, 1.0, went);
  } else if (line < 4.5) {
    float fresh = smoothstep(done - total * 0.42, done, vAlong);
    float puff = 0.86 + 0.14 * sin(u * 0.9);
    alpha = went * (1.0 - v * v) * puff * mix(0.34, 0.95, fresh);
  } else {
    color = vec3(0.13, 0.17, 0.2);
    alpha = 1.0 - smoothstep(0.7, 1.0, v);
  }
  gl_FragColor = vec4(pow(color, vec3(2.2)) * mix(1.0, 0.85, night), alpha);
  #include <colorspace_fragment>
}`;

/** Đốm tròn tan dần ra mép, dùng cho bóng, bụi và đèn. */
export function glowMap(rgb: string, strength: number) {
  const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const pen = sheet.getContext('2d')!;
  const fade = pen.createRadialGradient(32, 32, 1, 32, 32, 32);
  for (const [at, part] of [[0, 1], [0.25, 0.72], [0.55, 0.26], [1, 0]] as const) fade.addColorStop(at, `rgba(${rgb},${strength * part})`);
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(sheet);
}

export function createTravel(scene: T.Scene, ground: Ground, calm: boolean, told: (leg: number, done: boolean) => void) {
  const fleet = createVehicles();
  const onStage = new Map<Ride, { vehicle: Vehicle; size: number; speed: number; wanted: number; at: T.Vector3 }>();
  let tracks: Track[] = [];
  let stations: (Station & { due: number })[] = [];
  let clock = 0;
  let manual: number | null = null;
  let heard = '';
  let last = 0;
  let pace = 0;
  let grown = 0;
  const poles = new T.Group();
  scene.add(poles);

  // bóng mờ dưới gầm: bóng thật chỉ tính lại khi cần nên xe dùng vệt tối riêng
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowMap('10,30,30', 0.85), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -90 }));
  shade.renderOrder = 3;
  shade.visible = false;
  scene.add(shade);

  // bụi đường và khói: vài chục hạt dùng xoay vòng
  const PUFFS = 28;
  const dust = new T.InstancedMesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: glowMap('255,246,226', 0.8), transparent: true, opacity: 0.7, depthWrite: false }), PUFFS);
  dust.frustumCulled = false;
  dust.renderOrder = 3;
  dust.visible = false;
  scene.add(dust);
  const puffs = Array.from({ length: PUFFS }, () => ({ at: new T.Vector3(), age: 9, size: 0 }));
  let nextPuff = 0;
  let sincePuff = 0;

  function pointsOf({ mode, path }: Leg) {
    const [from, to] = [ground.world(path[0]!), ground.world(path.at(-1)!)];
    const gap = from.distanceTo(to);
    const across = new T.Vector3(-(to.z - from.z), 0, to.x - from.x).normalize();
    const floor = (at: T.Vector3) => ground.height(at.x, at.z);
    if (mode === 'bay') {
      const height = clamp(gap * 0.24, 0.42, 1.4);
      const bend = gap * 0.09 * (across.x > 0 ? 1 : -1);
      return Array.from({ length: 181 }, (_, i) => {
        const t = i / 180;
        const point = from.clone().lerp(to, t).addScaledVector(across, Math.sin(Math.PI * t) * bend);
        return point.setY(floor(from) * (1 - t) + floor(to) * t + 0.02 + height * glide(clamp(t / 0.42)) * glide(clamp((1 - t) / 0.42)));
      });
    }
    if (mode === 'cap-treo') {
      const [low, high] = [floor(from) + 0.085, floor(to) + 0.085];
      return Array.from({ length: 41 }, (_, i) => { const t = i / 40; return from.clone().lerp(to, t).setY(low + (high - low) * t - Math.sin(Math.PI * t) * 0.012); });
    }
    const stops = path.map((point) => ground.world(point));
    // chỉ biết hai đầu thì uốn nhẹ cho ra dáng con đường, không kẻ một vạch thẳng
    if (stops.length === 2 && gap > 0.05) {
      const water = mode === 'tau' || mode === 'thuyen';
      const turns = water ? [0.09] : [0.075, -0.05, 0.06];
      stops.splice(1, 0, ...turns.map((bend, i) => from.clone().lerp(to, (i + 1) / (turns.length + 1)).addScaledVector(across, bend * gap)));
    }
    const curve = new T.CatmullRomCurve3(stops, false, 'centripetal');
    const count = Math.round(clamp(curve.getLength() * 42, 28, 420));
    const line = curve.getSpacedPoints(count);
    const lift = mode === 'tau' || mode === 'thuyen' ? 0.009 : 0.013;
    for (const point of line) point.y = Math.max(0.02, floor(point) + lift);
    for (let pass = 0; pass < 4; pass += 1) for (let i = 1; i < line.length - 1; i += 1) line[i]!.y = Math.max(line[i]!.y, (line[i - 1]!.y + line[i + 1]!.y) / 2);
    return line;
  }

  function ribbon(points: T.Vector3[]) {
    const [at, side, along, across, index] = [[], [], [], [], []] as number[][];
    let length = 0;
    points.forEach((point, i) => {
      const [a, b] = [points[Math.max(0, i - 1)]!, points[Math.min(points.length - 1, i + 1)]!];
      if (i) length += point.distanceTo(points[i - 1]!);
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const size = Math.hypot(dx, dz) || 1;
      for (const way of [-1, 1]) {
        at!.push(point.x, point.y, point.z);
        side!.push(-dz / size, 0, dx / size);
        along!.push(length);
        across!.push(way);
      }
      if (i) index!.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    });
    const geometry = new T.BufferGeometry();
    for (const [name, list, size] of [['position', at, 3], ['side', side, 3], ['along', along, 1], ['across', across, 1]] as const) geometry.setAttribute(name, new T.Float32BufferAttribute(list!, size));
    geometry.setIndex(index!);
    return { geometry, length };
  }

  function clear() {
    for (const { mesh } of tracks) { scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); }
    for (const pole of [...poles.children]) { poles.remove(pole); (pole as T.Mesh).geometry.dispose(); }
    tracks = [];
    stations = [];
    for (const actor of onStage.values()) actor.wanted = 0;
    for (const puff of puffs) puff.age = 9;
  }

  const poleMaterial = new T.MeshLambertMaterial({ color: '#dfe6e8' });
  function set(legs: Leg[]) {
    clear();
    tracks = legs.map((leg, i) => {
      const points = pointsOf(leg);
      const { geometry, length } = ribbon(points);
      const { line } = STYLE[leg.mode];
      const material = new T.ShaderMaterial({ uniforms: { wide: { value: 0.02 }, done: { value: 0 }, grown: { value: 0 }, line: { value: line }, total: { value: length }, night: { value: 0 } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 });
      const mesh = new T.Mesh(geometry, material);
      mesh.renderOrder = 2 - i * 0.001; // chặng đã đi nằm trên nét đứt của lượt về
      mesh.frustumCulled = false;
      scene.add(mesh);
      if (leg.mode === 'cap-treo') for (const end of [points[0]!, points[20]!, points.at(-1)!]) {
        const foot = ground.height(end.x, end.z);
        const pole = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0045, end.y - foot, 6), poleMaterial);
        pole.position.set(end.x, (end.y + foot) / 2, end.z);
        poles.add(pole);
      }
      const far = leg.main || length > 1.6;
      return { leg, points, length, far, mesh, wide: STYLE[leg.mode].wide, seconds: far ? clamp(2.6 + length * 0.42, 3, 5.4) : clamp(1.1 + length * 2.4, 1.25, 2.9), rest: legs[i + 1]?.stop === leg.stop ? 0.3 : 0.6 };
    });
    const first = legs[0]?.from;
    for (const [i, place] of [first, ...legs.map((leg) => leg.to)].entries()) {
      if (!place || stations.some((station) => station.name === place.name)) continue;
      const at = ground.world(place.at);
      stations.push({ name: place.name, at: at.setY(ground.height(at.x, at.z) + 0.012), reached: false, origin: i === 0, due: i });
    }
    clock = calm ? 1e6 : 0;
    grown = calm ? 1 : 0;
    last = 0;
    heard = '';
  }

  const START = 0.95;
  /** Đang ở chặng nào và đi được bao nhiêu phần. */
  function moment() {
    if (manual !== null) {
      const at = clamp(manual, 0, tracks.length);
      const index = Math.min(tracks.length - 1, Math.floor(at));
      return { index, part: at - index, done: at >= tracks.length };
    }
    let rest = clock - START;
    for (const [index, track] of tracks.entries()) {
      if (rest < track.seconds) {
        const t = clamp(rest / track.seconds);
        return { index, part: track.leg.mode === 'bay' ? (1 - Math.cos(Math.PI * smooth(t) ** 0.94)) / 2 : glide(t) * 0.55 + smooth(t) * 0.45, done: false };
      }
      rest -= track.seconds;
      if (rest < track.rest) return { index, part: 1, done: index === tracks.length - 1 };
      rest -= track.rest;
    }
    return { index: tracks.length - 1, part: 1, done: true };
  }

  const spot = new T.Vector3();
  const sample = (points: T.Vector3[], t: number, out: T.Vector3) => {
    const at = clamp(t) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(at));
    return out.copy(points[i]!).lerp(points[i + 1]!, at - i);
  };
  const [ahead, behind, forward, right, lifted] = [0, 1, 2, 3, 4].map(() => new T.Vector3()) as [T.Vector3, T.Vector3, T.Vector3, T.Vector3, T.Vector3];
  const basis = new T.Matrix4();
  /** Đặt một khối lên đường, mũi hướng theo chiều chạy. */
  function place(item: T.Object3D, track: Track, t: number, reach: number, slope: number, roll: number) {
    sample(track.points, t, spot);
    sample(track.points, t + reach, ahead);
    sample(track.points, t - reach, behind);
    forward.subVectors(ahead, behind);
    forward.y *= slope;
    if (forward.lengthSq() < 1e-10) forward.set(1, 0, 0);
    forward.normalize();
    right.crossVectors(forward, UP).normalize();
    lifted.crossVectors(right, forward);
    item.quaternion.setFromRotationMatrix(basis.makeBasis(forward, lifted, right));
    if (roll) item.rotateX(roll);
    item.position.copy(spot);
  }

  function frame(points: T.Vector3[], { aspect, room, fit }: Lens, polar: number, least: number): Shot {
    const box = new T.Box3().setFromPoints(points);
    const size = box.getSize(new T.Vector3());
    const radius = Math.max(size.x / (0.573 * aspect * room * 0.9), (size.z * Math.cos(polar)) / (0.573 * 0.56)) * 1.12 + 0.55;
    return { target: box.getCenter(new T.Vector3()), radius: Math.max(least, radius) / fit, polar, azimuth: 0.2 };
  }

  /** Góc máy cho lúc này: chặng dài thì thấy cả hai đầu rồi hạ dần xuống nơi đến, chặng ngắn thì bám theo xe. */
  function shot(lens: Lens, index: number, part: number, done: boolean, at: T.Vector3): Shot {
    const near = tracks.filter((track) => !track.far).flatMap((track) => [track.points[0]!, track.points.at(-1)!]);
    const settled = tracks.findLast((track) => track.leg.main) ?? tracks[0]!;
    const home = frame(near.length ? near : [settled.points.at(-1)!], lens, 0.86, near.length ? 2.3 : 4.2);
    const turn = 0.06 + ((index + part) / tracks.length) * 0.34;
    if (done) return { ...home, azimuth: 0.3 };
    const track = tracks[index]!;
    if (!track.far) return { target: home.target.lerp(at, 0.42), radius: home.radius * 0.88, polar: 0.98, azimuth: turn };
    const wide = frame(track.points, lens, 0.6, 4.6);
    if (index === tracks.length - 1 && index > 0) return { ...wide, azimuth: turn };
    const drop = smooth(clamp((part - 0.4) / 0.55));
    const arrive = home.target.lerp(track.points.at(-1)!, 0.4);
    return { target: wide.target.lerp(at, 0.22).lerp(arrive, drop), radius: wide.radius * (home.radius / wide.radius) ** drop, polar: 0.6 + drop * 0.32, azimuth: turn };
  }

  function update(delta: number, time: number, view: { radius: number; height: number; night: number; facing: T.Quaternion; lens: Lens }): Shot | null {
    for (const [ride, actor] of onStage) {
      // phương tiện hiện ra và biến đi như bật lò xo
      actor.speed += ((actor.wanted - actor.size) * 170 - actor.speed * (actor.wanted ? 15 : 26)) * delta;
      actor.size = calm ? actor.wanted : Math.max(0, actor.size + actor.speed * delta);
      actor.vehicle.root.visible = actor.size > 0.02;
      if (!actor.wanted && !actor.vehicle.root.visible) { for (const { group } of actor.vehicle.cars) group.visible = false; onStage.delete(ride); }
    }
    shade.visible = false;
    if (!tracks.length) { dust.visible = false; return null; }
    if (manual === null) clock += delta;
    grown = Math.min(1, grown + delta / 0.9);
    const { index, part, done } = moment();
    const track = tracks[index]!;
    const now = index + part;
    pace += (clamp(Math.abs(now - last) / Math.max(delta, 0.001) * track.seconds * 0.75, 0, 1.2) - pace) * (1 - Math.exp(-delta * 9));
    last = now;
    fleet.night(view.night);

    for (const [i, item] of tracks.entries()) {
      const { uniforms } = item.mesh.material;
      uniforms.wide!.value = item.wide * view.radius * clamp((820 / view.height) ** 0.5, 1, 1.5);
      uniforms.done!.value = (i < index ? 1 : i === index ? part : 0) * item.length;
      uniforms.grown!.value = smooth(clamp(grown * 1.6 - (i / tracks.length) * 0.6)) * item.length + 0.0001;
      uniforms.night!.value = view.night;
    }

    const kind = track.leg.mode;
    let actor = onStage.get(kind);
    if (!actor) {
      const vehicle = fleet.get(kind);
      scene.add(vehicle.root, ...vehicle.cars.map((car) => car.group));
      actor = { vehicle, size: 0, speed: 0, wanted: 0, at: new T.Vector3() };
      onStage.set(kind, actor);
    }
    const ready = manual !== null || clock > START - 0.45;
    for (const [ride, other] of onStage) other.wanted = ride === kind && ready ? 1 : 0;
    const scale = STYLE[kind].size * view.radius * clamp((820 / view.height) ** 0.5, 1, 1.5);
    const reach = Math.max(0.006, (scale * 0.3) / track.length);
    const { vehicle } = actor;
    const flying = kind === 'bay';
    // máy bay nghiêng cánh theo khúc lượn
    const bank = flying ? Math.sin(Math.PI * part) * -0.3 * Math.sign(track.points[90]!.clone().sub(track.points[0]!).cross(track.points.at(-1)!.clone().sub(track.points[0]!)).y || 1) : 0;
    place(vehicle.root, track, part, reach, kind === 'cap-treo' ? 0 : flying ? 0.75 : 0.9, bank);
    actor.at.copy(vehicle.root.position);
    vehicle.root.scale.setScalar(Math.max(0.001, scale * actor.size));
    vehicle.tick(time, pace);
    for (const { group, behind: gap } of vehicle.cars) {
      const back = part - (gap * scale) / track.length;
      group.visible = actor.size > 0.05 && back > -0.001;
      if (!group.visible) continue;
      place(group, track, back, reach, 0.9, 0);
      group.scale.setScalar(scale * actor.size * smooth(clamp((back * track.length) / (scale * 0.4))));
    }

    if (kind !== 'tau' && kind !== 'thuyen') {
      const floor = ground.height(actor.at.x, actor.at.z);
      const high = actor.at.y - floor;
      shade.visible = actor.size > 0.05;
      shade.position.set(actor.at.x, floor + 0.012, actor.at.z);
      shade.rotation.y = Math.atan2(-forward.z, forward.x);
      const spread = flying ? 1 - clamp(high / 2.4) * 0.35 : 1;
      shade.scale.set(scale * (flying ? 1.15 : kind === 'di-bo' ? 0.5 : 1.25) * spread * actor.size, 1, scale * (flying ? 1.05 : 0.5) * spread * actor.size);
      shade.material.opacity = (flying ? 0.55 - clamp(high / 2) * 0.25 : 0.75) * (1 - view.night * 0.5);
    }

    const dusty = kind === 'xe' || kind === 'xe-khach' || kind === 'jeep' || kind === 'tau-hoa';
    sincePuff += delta;
    if (dusty && pace > 0.35 && sincePuff > 0.07 && !calm) {
      sincePuff = 0;
      const puff = puffs[nextPuff]!;
      nextPuff = (nextPuff + 1) % PUFFS;
      const smoke = kind === 'tau-hoa';
      puff.age = 0;
      puff.size = scale * (smoke ? 0.1 : 0.075) * (0.7 + ((nextPuff * 37) % 10) / 16);
      puff.at.copy(actor.at).addScaledVector(forward, scale * (smoke ? 0.24 : -0.46));
      puff.at.y += scale * (smoke ? 0.42 : 0.05);
      puff.at.addScaledVector(right, scale * (((nextPuff * 53) % 11) / 11 - 0.5) * (smoke ? 0.05 : 0.2));
    }
    dust.visible = false;
    for (const [i, puff] of puffs.entries()) {
      puff.age += delta / 0.85;
      const size = puff.age < 1 ? puff.size * Math.sin(Math.PI * Math.min(1, puff.age * 0.9 + 0.1)) * (1 + puff.age) : 0;
      if (size > 0) { dust.visible = true; puff.at.y += delta * scale * 0.28; }
      dust.setMatrixAt(i, basis.compose(puff.at, view.facing, ahead.setScalar(size)));
    }
    dust.material.opacity = 0.7 - view.night * 0.5;
    dust.instanceMatrix.needsUpdate = true;

    for (const station of stations) station.reached = calm || now >= station.due - 0.03;
    const story = `${index}|${done}`;
    if (story !== heard) { heard = story; told(index, done); }
    return manual === null ? shot(view.lens, index, part, done, actor.at) : null;
  }

  return {
    set,
    /** Vị trí theo số chặng (2,35 là đi được 35% chặng thứ ba); null thì tự diễn từ đầu. */
    seek(at: number | null) {
      if (at === null && manual !== null) { clock = calm ? 1e6 : 0; heard = ''; }
      manual = at;
    },
    /** Diễn lại từ một chặng. */
    replay(leg: number) {
      if (!tracks.length || calm) return;
      clock = START - 0.35 + tracks.slice(0, leg).reduce((sum, track) => sum + track.seconds + track.rest, 0);
      heard = '';
    },
    update,
    stations: () => stations,
    active: () => tracks.length > 0,
    /** Đang đứng theo trang đọc chứ không tự diễn. */
    held: () => manual !== null,
    /** Các phương tiện đang có mặt, để chấm trạm nhường chỗ. */
    vehicles: () => [...onStage.values()].filter((actor) => actor.size > 0.3).map((actor) => actor.at),
    dispose() { clear(); fleet.dispose(); },
  };
}
