import type { Ride } from '@didau/rules';
import * as T from 'three';

/**
 * Phương tiện chạy trên bản đồ, dựng bằng khối đơn giản. Mũi xe hướng +x, bánh chạm y = 0, dài chừng 1 đơn vị;
 * nơi gọi tự phóng theo khoảng cách máy quay.
 */
export interface Vehicle {
  root: T.Group;
  /** Toa kéo theo sau, mỗi toa tự bám đường riêng; số là khoảng cách tới đầu tàu. */
  cars: { group: T.Group; behind: number }[];
  /** time: giây; pace: 0 khi đứng yên, 1 khi chạy đều. */
  tick(time: number, pace: number): void;
}

type XY = [number, number];

/** Đa giác bo góc. */
function outline(points: XY[], round = 0.03) {
  const shape = new T.Shape();
  points.forEach((point, i) => {
    const [before, after] = [points[(i + points.length - 1) % points.length]!, points[(i + 1) % points.length]!];
    const cut = (other: XY): XY => {
      const length = Math.hypot(other[0] - point[0], other[1] - point[1]);
      const part = Math.min(round, length / 2) / length;
      return [point[0] + (other[0] - point[0]) * part, point[1] + (other[1] - point[1]) * part];
    };
    const [a, b] = [cut(before), cut(after)];
    if (i) shape.lineTo(...a);
    else shape.moveTo(...a);
    shape.quadraticCurveTo(...point, ...b);
  });
  shape.closePath();
  return shape;
}

export function createVehicles() {
  const paint = (color: string, more: T.MeshLambertMaterialParameters = {}) => new T.MeshLambertMaterial({ color, ...more });
  const m = {
    white: paint('#fffaf0', { emissive: '#fffaf0', emissiveIntensity: 0.1 }), red: paint('#dc3a2e', { emissive: '#7a1510', emissiveIntensity: 0.25 }), yellow: paint('#f4c04a'), blue: paint('#1f5f86'), navy: paint('#1b3550'),
    glass: paint('#21465c', { emissive: '#ffdf8f', emissiveIntensity: 0 }), dark: paint('#252b31'), steel: paint('#b9c4c9'), green: paint('#4c7a4b'), wood: paint('#8a5a34'), plank: paint('#c18c56'),
    skin: paint('#d9a071'), indigo: paint('#33476f'), straw: paint('#efd589'), lamp: new T.MeshBasicMaterial({ color: '#fff0b8' }),
    foam: new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }),
    beam: new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }),
    blur: new T.MeshBasicMaterial({ color: '#30383f', transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide }),
  };
  const add = (group: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const box = (group: T.Object3D, w: number, h: number, d: number, material: T.Material, x: number, y: number, z = 0) => add(group, new T.BoxGeometry(w, h, d), material, x, y, z);
  /** Khối có hình bên hông cho trước, dày d theo chiều ngang, cạnh vát tròn. */
  const slab = (group: T.Object3D, points: XY[], d: number, material: T.Material, round = 0.03, bevel = 0.012) => {
    const geometry = new T.ExtrudeGeometry(outline(points, round), { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 5 });
    return add(group, geometry.translate(0, 0, -(d - bevel * 2) / 2), material);
  };
  /** Khối có mặt bằng cho trước (nhìn từ trên), cao h. */
  const deck = (group: T.Object3D, points: XY[], h: number, material: T.Material, y: number, round = 0.03) => add(group, new T.ExtrudeGeometry(outline(points, round), { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 }).rotateX(-Math.PI / 2), material, 0, y);
  const wheels = (group: T.Object3D, r: number, xs: number[], z: number) => xs.flatMap((x) => [-z, z].map((side) => {
    const wheel = new T.Group();
    add(wheel, new T.CylinderGeometry(r, r, 0.045, 14).rotateX(Math.PI / 2), m.dark);
    add(wheel, new T.CylinderGeometry(r * 0.5, r * 0.5, 0.05, 6).rotateX(Math.PI / 2), m.steel);
    wheel.position.set(x, r, side);
    group.add(wheel);
    return wheel;
  }));
  /** Hai vệt đèn pha rọi xuống đường, chỉ thấy khi trời tối. */
  const beams = (group: T.Object3D, x: number, z: number) => {
    const fan = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([x, 0.03, z, x + 0.75, 0.02, z + 0.2, x + 0.75, 0.02, z - 0.14, x, 0.03, -z, x + 0.75, 0.02, -z + 0.14, x + 0.75, 0.02, -z - 0.2], 3));
    add(group, fan, m.beam);
    for (const side of [-z, z]) add(group, new T.SphereGeometry(0.022, 8, 6), m.lamp, x - 0.004, 0.14, side);
  };
  const vehicle = (build: (root: T.Group) => { cars?: Vehicle['cars']; tick?: Vehicle['tick'] }): Vehicle => {
    const root = new T.Group();
    const { cars = [], tick = () => undefined } = build(root);
    return { root, cars, tick };
  };

  const makers: Record<Ride, () => Vehicle> = {
    'xe-khach': () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      slab(body, [[-0.5, 0.07], [0.5, 0.07], [0.5, 0.24], [0.465, 0.375], [-0.49, 0.375]], 0.25, m.white, 0.05);
      slab(body, [[-0.455, 0.215], [0.41, 0.215], [0.385, 0.335], [-0.455, 0.335]], 0.256, m.glass, 0.03, 0.004);
      slab(body, [[0.42, 0.195], [0.514, 0.195], [0.482, 0.345], [0.42, 0.345]], 0.205, m.glass, 0.02, 0.004);
      slab(body, [[-0.507, 0.1], [0.507, 0.1], [0.507, 0.165], [0.18, 0.165], [0.02, 0.195], [-0.507, 0.195]], 0.258, m.red, 0.012, 0.004);
      for (const x of [-0.29, -0.12, 0.05, 0.22]) box(body, 0.012, 0.125, 0.26, m.white, x, 0.275);
      slab(body, [[-0.28, 0.37], [0.08, 0.37], [0.06, 0.41], [-0.26, 0.41]], 0.15, m.steel, 0.015);
      for (const z of [-0.135, 0.135]) box(body, 0.03, 0.055, 0.02, m.dark, 0.49, 0.27, z);
      beams(root, 0.5, 0.085);
      const rims = wheels(root, 0.058, [-0.31, 0.32], 0.108);
      return { tick: (time, pace) => { body.position.y = Math.sin(time * 19) * 0.0035 * pace; body.rotation.z = Math.sin(time * 3.1) * 0.006 * pace; for (const rim of rims) rim.rotation.z = -time * 9 * pace; } };
    }),
    xe: () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      slab(body, [[-0.4, 0.06], [0.4, 0.06], [0.4, 0.165], [0.3, 0.215], [0.18, 0.345], [-0.385, 0.345]], 0.24, m.white, 0.045);
      slab(body, [[-0.35, 0.205], [0.225, 0.205], [0.15, 0.31], [-0.35, 0.31]], 0.246, m.glass, 0.025, 0.004);
      slab(body, [[0.215, 0.222], [0.3, 0.222], [0.195, 0.338], [0.12, 0.338]], 0.2, m.glass, 0.01, 0.004);
      slab(body, [[-0.407, 0.1], [0.407, 0.1], [0.407, 0.145], [-0.407, 0.145]], 0.248, m.red, 0.012, 0.004);
      for (const x of [-0.17, 0.03]) box(body, 0.014, 0.11, 0.25, m.white, x, 0.258);
      // giá nóc chở vali
      box(body, 0.42, 0.012, 0.18, m.dark, -0.12, 0.362);
      for (const [x, w, material] of [[-0.24, 0.13, m.yellow], [-0.08, 0.11, m.blue], [0.03, 0.08, m.red]] as const) box(body, w, 0.06, 0.13, material, x, 0.396);
      beams(root, 0.4, 0.08);
      const rims = wheels(root, 0.056, [-0.25, 0.25], 0.104);
      return { tick: (time, pace) => { body.position.y = Math.abs(Math.sin(time * 13)) * 0.006 * pace; body.rotation.z = Math.sin(time * 4.3) * 0.01 * pace; for (const rim of rims) rim.rotation.z = -time * 11 * pace; } };
    }),
    jeep: () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      slab(body, [[-0.34, 0.085], [0.36, 0.085], [0.36, 0.2], [0.1, 0.215], [0.08, 0.17], [-0.24, 0.17], [-0.26, 0.225], [-0.34, 0.225]], 0.25, m.green, 0.02);
      slab(body, [[0.085, 0.2], [0.11, 0.2], [0.075, 0.33], [0.052, 0.33]], 0.235, m.glass, 0.006, 0.004);
      for (const z of [-0.105, 0.105]) { box(body, 0.018, 0.17, 0.018, m.dark, -0.22, 0.27, z); }
      box(body, 0.018, 0.018, 0.228, m.dark, -0.22, 0.352);
      for (const [x, z, shirt] of [[0, -0.06, m.straw], [0, 0.06, m.red], [-0.13, 0, m.blue]] as const) { box(body, 0.06, 0.09, 0.07, shirt, x, 0.215, z); add(body, new T.SphereGeometry(0.034, 10, 8), m.skin, x, 0.288, z); }
      add(body, new T.CylinderGeometry(0.066, 0.066, 0.04, 14).rotateZ(Math.PI / 2), m.dark, -0.365, 0.18);
      beams(root, 0.36, 0.08);
      const rims = wheels(root, 0.074, [-0.21, 0.24], 0.115);
      return { tick: (time, pace) => { body.position.y = Math.abs(Math.sin(time * 9)) * 0.016 * pace; body.rotation.z = Math.sin(time * 6.3) * 0.035 * pace; body.rotation.x = Math.sin(time * 5.1) * 0.03 * pace; for (const rim of rims) rim.rotation.z = -time * 9 * pace; } };
    }),
    'tau-hoa': () => vehicle((root) => {
      slab(root, [[-0.3, 0.06], [0.33, 0.06], [0.345, 0.14], [0.27, 0.305], [0.2, 0.34], [-0.3, 0.34]], 0.21, m.red, 0.05);
      slab(root, [[-0.306, 0.1], [0.33, 0.1], [0.342, 0.16], [-0.306, 0.16]], 0.216, m.white, 0.01, 0.004);
      slab(root, [[0.2, 0.215], [0.318, 0.215], [0.277, 0.3], [0.2, 0.3]], 0.17, m.glass, 0.012, 0.004);
      for (const x of [-0.2, -0.06]) box(root, 0.085, 0.07, 0.216, m.glass, x, 0.25);
      box(root, 0.3, 0.03, 0.12, m.dark, -0.1, 0.35);
      box(root, 0.56, 0.06, 0.15, m.dark, 0, 0.04);
      beams(root, 0.34, 0.06);
      const cars = Array.from({ length: 5 }, (_, i) => {
        const group = new T.Group();
        slab(group, [[-0.25, 0.06], [0.25, 0.06], [0.25, 0.33], [-0.25, 0.33]], 0.205, m.white, 0.035);
        slab(group, [[-0.254, 0.075], [0.254, 0.075], [0.254, 0.155], [-0.254, 0.155]], 0.211, i % 2 ? m.blue : m.red, 0.01, 0.004);
        for (const x of [-0.18, -0.09, 0, 0.09, 0.18]) box(group, 0.056, 0.065, 0.211, m.glass, x, 0.225);
        box(group, 0.46, 0.05, 0.14, m.dark, 0, 0.035);
        box(group, 0.06, 0.03, 0.05, m.dark, 0.27, 0.08);
        return { group, behind: 0.6 + i * 0.54 };
      });
      return { cars };
    }),
    bay: () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      const hull = [[0, -0.5], [0.012, -0.495], [0.03, -0.42], [0.052, -0.28], [0.062, -0.12], [0.062, 0.26], [0.055, 0.36], [0.036, 0.44], [0.014, 0.485], [0, 0.49]].map(([r, y]) => new T.Vector2(r, y));
      add(body, new T.LatheGeometry(hull, 20).rotateZ(-Math.PI / 2), m.white, 0, 0.1);
      const wing = (points: XY[], material: T.Material, y: number, side: number, lift: number) => {
        const mesh = add(body, new T.ExtrudeGeometry(outline(points, 0.02), { depth: 0.008, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.004, bevelSegments: 1 }).rotateX(Math.PI / 2), material, 0, y);
        if (side < 0) mesh.scale.z = -1;
        mesh.rotation.x = -lift * side;
        return mesh;
      };
      for (const side of [-1, 1]) {
        wing([[0.16, 0.03], [-0.11, 0.52], [-0.17, 0.52], [-0.06, 0.03]], m.white, 0.085, side, 0.09);
        wing([[-0.36, 0.01], [-0.46, 0.19], [-0.5, 0.19], [-0.47, 0.01]], m.white, 0.125, side, 0.05);
        const engine = add(body, new T.CapsuleGeometry(0.028, 0.08, 4, 12).rotateZ(Math.PI / 2), m.red, 0.09, 0.06, side * 0.18);
        add(engine, new T.CylinderGeometry(0.022, 0.022, 0.012, 12).rotateZ(Math.PI / 2), m.dark, 0.062);
        add(body, new T.SphereGeometry(0.012, 6, 5), side < 0 ? m.lamp : m.red, -0.14, 0.135, side * 0.52);
        for (let i = 0; i < 11; i += 1) box(body, 0.013, 0.014, 0.004, m.glass, 0.28 - i * 0.045, 0.118, side * 0.0605);
      }
      slab(body, [[-0.33, 0.14], [-0.45, 0.33], [-0.51, 0.33], [-0.47, 0.13]], 0.02, m.red, 0.015, 0.004);
      slab(body, [[-0.385, 0.22], [-0.41, 0.26], [-0.488, 0.26], [-0.48, 0.22]], 0.024, m.yellow, 0.004, 0.002);
      slab(body, [[0.36, 0.118], [0.42, 0.118], [0.39, 0.145], [0.355, 0.148]], 0.06, m.glass, 0.006, 0.004);
      return { tick: (time, pace) => { body.position.y = Math.sin(time * 1.7) * 0.012 * pace; } };
    }),
    tau: () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      const hull: XY[] = [[-0.42, -0.11], [0.12, -0.125], [0.46, 0], [0.12, 0.125], [-0.42, 0.11]];
      deck(body, hull.map(([x, y]) => [x * 0.94, y * 0.86]), 0.05, m.navy, 0.0, 0.05);
      deck(body, hull, 0.06, m.white, 0.05, 0.05);
      slab(body, [[-0.3, 0.12], [0.14, 0.12], [0.05, 0.25], [-0.28, 0.25]], 0.17, m.white, 0.025);
      slab(body, [[-0.27, 0.155], [0.12, 0.155], [0.068, 0.225], [-0.25, 0.225]], 0.176, m.glass, 0.015, 0.004);
      box(body, 0.2, 0.014, 0.17, m.red, -0.15, 0.268);
      box(body, 0.008, 0.13, 0.008, m.dark, -0.32, 0.31);
      const flag = box(body, 0.09, 0.055, 0.004, m.red, -0.37, 0.345);
      const wake = new T.Group();
      root.add(wake);
      const fan = (side: number) => add(wake, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0.3, 0.012, side * 0.05, -0.55, 0.012, side * 0.16, -1.15, 0.012, side * 0.42, 0.3, 0.012, side * 0.05, -1.15, 0.012, side * 0.42, -0.95, 0.012, side * 0.5], 3)), m.foam);
      fan(1);
      fan(-1);
      add(wake, new T.CircleGeometry(0.13, 16).rotateX(-Math.PI / 2).scale(1.6, 1, 0.8), m.foam, -0.5, 0.01);
      return { tick: (time, pace) => { body.rotation.z = 0.05 * pace + Math.sin(time * 5) * 0.025; body.rotation.x = Math.sin(time * 3.2) * 0.03; body.position.y = Math.sin(time * 5) * 0.008; flag.rotation.y = Math.sin(time * 8) * 0.4; wake.scale.set(0.25 + pace * (0.75 + Math.sin(time * 11) * 0.05), 1, 0.4 + pace * 0.6); wake.visible = pace > 0.03; } };
    }),
    thuyen: () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      const curl = (geometry: T.BufferGeometry) => {
        const at = geometry.getAttribute('position');
        for (let i = 0; i < at.count; i += 1) at.setY(i, at.getY(i) + (Math.abs(at.getX(i)) / 0.46) ** 4 * 0.1);
        geometry.computeVertexNormals();
      };
      const side: XY[] = [[-0.47, 0], [-0.24, -0.075], [0.24, -0.075], [0.47, 0], [0.24, 0.075], [-0.24, 0.075]];
      curl(deck(body, side, 0.05, m.wood, 0.01, 0.12).geometry);
      curl(deck(body, side.map(([x, y]) => [x * 0.86, y * 0.7]), 0.012, m.plank, 0.056, 0.1).geometry);
      const person = (x: number, shirt: T.Material) => { add(body, new T.CapsuleGeometry(0.03, 0.06, 4, 10), shirt, x, 0.13); add(body, new T.SphereGeometry(0.024, 10, 8), m.skin, x, 0.196); add(body, new T.ConeGeometry(0.066, 0.04, 16), m.straw, x, 0.222); };
      person(-0.26, m.indigo);
      person(0.02, m.red);
      person(0.17, m.white);
      const oar = new T.Group();
      add(oar, new T.CylinderGeometry(0.005, 0.005, 0.32, 6), m.plank, 0, -0.06);
      box(oar, 0.012, 0.09, 0.035, m.plank, 0, -0.23);
      oar.position.set(-0.25, 0.2, 0.05);
      body.add(oar);
      const ring = add(root, new T.RingGeometry(0.42, 0.46, 32).rotateX(-Math.PI / 2).scale(1.15, 1, 0.42), m.foam, 0, 0.008);
      return { tick: (time, pace) => { body.rotation.x = Math.sin(time * 2.1) * 0.05; body.rotation.z = Math.sin(time * 1.6) * 0.02; oar.rotation.set(-0.5, 0, Math.sin(time * 4.4) * 0.5 * Math.max(0.15, pace)); const wave = (time * 0.7) % 1; ring.scale.setScalar(0.9 + wave * 0.35); } };
    }),
    'cap-treo': () => vehicle((root) => {
      const cabin = new T.Group();
      root.add(cabin);
      slab(cabin, [[-0.17, -0.42], [0.17, -0.42], [0.2, -0.27], [0.15, -0.13], [-0.15, -0.13], [-0.2, -0.27]], 0.26, m.red, 0.05, 0.02);
      slab(cabin, [[-0.165, -0.3], [0.165, -0.3], [0.135, -0.165], [-0.135, -0.165]], 0.266, m.glass, 0.03, 0.004);
      box(cabin, 0.34, 0.075, 0.2, m.glass, 0, -0.232);
      box(cabin, 0.012, 0.14, 0.27, m.white, 0, -0.235);
      box(cabin, 0.12, 0.02, 0.05, m.steel, 0, -0.105);
      add(cabin, new T.CylinderGeometry(0.01, 0.01, 0.11, 8), m.dark, 0, -0.055);
      box(root, 0.13, 0.025, 0.03, m.dark, 0, 0.004);
      return { tick: (time, pace) => { cabin.rotation.z = Math.sin(time * 1.9) * 0.05 + pace * 0.03; cabin.rotation.x = Math.sin(time * 1.3) * 0.04; } };
    }),
    'di-bo': () => vehicle((root) => {
      const body = new T.Group();
      root.add(body);
      add(body, new T.CapsuleGeometry(0.068, 0.12, 4, 12), m.red, 0, 0.29);
      slab(body, [[-0.15, 0.21], [-0.055, 0.21], [-0.055, 0.4], [-0.14, 0.4]], 0.13, m.yellow, 0.03);
      add(body, new T.SphereGeometry(0.058, 14, 10), m.skin, 0.01, 0.45);
      add(body, new T.ConeGeometry(0.15, 0.09, 20), m.straw, 0.005, 0.5);
      const limb = (x: number, y: number, z: number, long: number, material: T.Material) => { const joint = new T.Group(); add(joint, new T.CapsuleGeometry(0.024, long, 3, 8), material, 0, -long / 2 - 0.01); joint.position.set(x, y, z); body.add(joint); return joint; };
      const legs = [limb(0, 0.19, -0.035, 0.12, m.navy), limb(0, 0.19, 0.035, 0.12, m.navy)];
      const arms = [limb(0.01, 0.36, -0.09, 0.1, m.red), limb(0.01, 0.36, 0.09, 0.1, m.red)];
      add(arms[1]!, new T.CylinderGeometry(0.007, 0.007, 0.36, 6), m.wood, 0.06, -0.12);
      return { tick: (time, pace) => { const swing = Math.sin(time * 8) * 0.6 * pace; legs[0]!.rotation.z = swing; legs[1]!.rotation.z = -swing; arms[0]!.rotation.z = -swing * 0.8 + 0.1; arms[1]!.rotation.z = swing * 0.5 + 0.35; body.position.y = Math.abs(Math.cos(time * 8)) * 0.018 * pace; } };
    }),
  };

  const made = new Map<Ride, Vehicle>();
  return {
    get(kind: Ride) {
      let found = made.get(kind);
      if (!found) made.set(kind, (found = makers[kind]()));
      return found;
    },
    night(part: number) {
      m.glass.emissiveIntensity = part * 0.95;
      m.beam.opacity = part * 0.42;
    },
    dispose: () => { for (const material of Object.values(m)) material.dispose(); },
  };
}
