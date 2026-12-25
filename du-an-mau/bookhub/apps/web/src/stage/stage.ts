import { FRAGMENT, KIND, SHADOW_FRAGMENT, SHADOW_VERTEX, VERTEX } from './shaders';
import { type Mat4, type Vec3, lookAt, multiply, normalize, orthographic, perspective } from './math';

export type Shape = 'box' | 'tube' | 'ball';

/** Một vật trong cảnh. Đổi trực tiếp các số ở đây, lần vẽ sau sẽ thấy. */
export interface Thing {
  shape?: Shape;
  x: number;
  y: number;
  z: number;
  /** Góc quanh trục đứng, ngả trước sau, nghiêng trái phải. */
  ry?: number;
  rx?: number;
  rz?: number;
  w: number;
  h: number;
  d: number;
  kind: keyof typeof KIND;
  color: Vec3;
  /** Lớp ảnh trong mảng bìa, gáy hoặc biển tên. */
  layer?: number;
  glow?: number;
  /** false: không đổ bóng, dùng cho trần và tường phía nắng. */
  casts?: boolean;
  /** false: chỉ đổ bóng, không nhìn thấy; dùng làm khung cửa sổ ngoài khung hình. */
  seen?: boolean;
}

export interface Light {
  sun: Vec3;
  sunColor: Vec3;
  sky: Vec3;
  ground: Vec3;
  lamps?: [number, number, number, number][];
  /** Tâm và nửa bề rộng vùng có bóng đổ. */
  center: Vec3;
  reach: number;
  /** Độ nhòe của bóng, tính bằng ô của bản đồ bóng. */
  soft?: number;
}

export interface Camera {
  eye: Vec3;
  target: Vec3;
  fov: number;
}

const FLOATS = 15;
const SHADOW = 2048;
/** Vị trí, số thành phần và độ lệch của từng thuộc tính trong một vật. */
const INSTANCE = [[2, 4, 0], [3, 4, 4], [4, 4, 8], [5, 3, 12]] as const;

function boxMesh() {
  const faces: [Vec3, Vec3, Vec3][] = [
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
    [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
    [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  ];
  const out: number[] = [];
  for (const [normal, right, up] of faces) {
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) {
      for (let axis = 0; axis < 3; axis += 1) out.push((normal[axis]! + right[axis]! * u + up[axis]! * v) / 2);
      out.push(...normal);
    }
  }
  return new Float32Array(out);
}

function tubeMesh(sides = 36) {
  const out: number[] = [];
  const at = (index: number) => [Math.cos((index / sides) * Math.PI * 2), Math.sin((index / sides) * Math.PI * 2)] as const;
  for (let i = 0; i < sides; i += 1) {
    const [ax, az] = at(i);
    const [bx, bz] = at(i + 1);
    const side = (x: number, z: number, y: number) => out.push(x / 2, y, z / 2, x, 0, z);
    side(ax, az, -0.5); side(ax, az, 0.5); side(bx, bz, 0.5);
    side(ax, az, -0.5); side(bx, bz, 0.5); side(bx, bz, -0.5);
    out.push(0, 0.5, 0, 0, 1, 0, bx / 2, 0.5, bz / 2, 0, 1, 0, ax / 2, 0.5, az / 2, 0, 1, 0);
    out.push(0, -0.5, 0, 0, -1, 0, ax / 2, -0.5, az / 2, 0, -1, 0, bx / 2, -0.5, bz / 2, 0, -1, 0);
  }
  return new Float32Array(out);
}

function ballMesh(rings = 18, sides = 28) {
  const out: number[] = [];
  const at = (ring: number, side: number) => {
    const a = (ring / rings) * Math.PI;
    const b = (side / sides) * Math.PI * 2;
    return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)] as const;
  };
  for (let ring = 0; ring < rings; ring += 1) {
    for (let side = 0; side < sides; side += 1) {
      const quad = [at(ring, side), at(ring + 1, side + 1), at(ring + 1, side), at(ring, side), at(ring, side + 1), at(ring + 1, side + 1)];
      for (const [x, y, z] of quad) out.push(x / 2, y / 2, z / 2, x, y, z);
    }
  }
  return new Float32Array(out);
}

const MESHES: Record<Shape, () => Float32Array> = { box: boxMesh, tube: tubeMesh, ball: ballMesh };

/**
 * Bộ vẽ WebGL2 nhỏ viết riêng cho nhà sách: mọi thứ là khối, trụ hoặc cầu được kéo giãn,
 * vẽ theo lô nên hàng trăm vật chỉ tốn ba lệnh vẽ, có một nguồn nắng đổ bóng mềm.
 */
export class Stage {
  readonly things: Thing[] = [];
  camera: Camera = { eye: [0, 1, 4], target: [0, 1, 0], fov: 0.6 };
  private readonly gl: WebGL2RenderingContext;
  private readonly main: WebGLProgram;
  private readonly depth: WebGLProgram;
  private readonly meshes = new Map<Shape, { vao: WebGLVertexArrayObject; instances: WebGLBuffer; count: number; shown: number; quiet: number; total: number }>();
  private readonly covers: WebGLTexture;
  private readonly spines: WebGLTexture;
  private readonly signs: WebGLTexture;
  private readonly hero: WebGLTexture;
  private readonly spine: readonly [number, number];
  private readonly shadowMap: WebGLTexture;
  private readonly shadowTarget: WebGLFramebuffer;
  private readonly uniforms = new Map<string, WebGLUniformLocation | null>();
  private readonly stale = new Set<WebGLTexture>();
  private mipsAt = 0;
  private viewProjection: Mat4 = new Float32Array(16);

  static supported() {
    try {
      return Boolean(document.createElement('canvas').getContext('webgl2'));
    } catch {
      return false;
    }
  }

  /** Số lớp ảnh tối đa mà máy này chứa được trong một mảng. */
  static layers() {
    const gl = document.createElement('canvas').getContext('webgl2');
    const most = gl ? (gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS) as number) : 0;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return most;
  }

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly light: Light,
    private readonly sizes: { books: number; pictures?: number; signs?: number; cover: [number, number]; spine?: [number, number] },
  ) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('Trình duyệt không hỗ trợ WebGL2');
    this.gl = gl;
    this.main = this.program(VERTEX, FRAGMENT);
    this.depth = this.program(SHADOW_VERTEX, SHADOW_FRAGMENT);
    for (const shape of Object.keys(MESHES) as Shape[]) this.addMesh(shape);
    this.covers = this.array(sizes.cover, sizes.books + (sizes.pictures ?? 0));
    this.spine = sizes.spine ?? SPINE;
    this.spines = this.array(this.spine, Math.max(1, sizes.books));
    this.signs = this.array(SIGN, Math.max(1, sizes.signs ?? 0));

    this.hero = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.hero);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, HERO[0], HERO[1]);
    for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);

    this.shadowMap = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.shadowMap);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    this.shadowTarget = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowMap, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
  }

  private program(vertex: string, fragment: string) {
    const { gl } = this;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Không biên dịch được shader');
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Không nối được shader');
    return program;
  }

  private addMesh(shape: Shape) {
    const { gl } = this;
    const data = MESHES[shape]();
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const location of [0, 1]) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, location * 12);
    }
    const instances = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, instances);
    for (const [location, size, offset] of INSTANCE) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, FLOATS * 4, offset * 4);
      gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);
    this.meshes.set(shape, { vao, instances, count: data.length / 6, shown: 0, quiet: 0, total: 0 });
  }

  private array([width, height]: readonly [number, number], layers: number) {
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(width, height))) + 1, gl.RGBA8, width, height, layers);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number));
    return texture;
  }

  private paint(texture: WebGLTexture, [width, height]: readonly [number, number], layer: number, draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
    const { gl } = this;
    if (gl.isContextLost()) return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d')!, width, height);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    this.stale.add(texture);
  }

  paintCover(layer: number, draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
    this.paint(this.covers, this.sizes.cover, layer, draw);
  }

  paintSpine(layer: number, draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
    // người vẽ luôn vẽ theo khổ chuẩn, gáy lưu nhỏ hơn thì thu lại
    this.paint(this.spines, this.spine, layer, (context, width, height) => {
      context.scale(width / SPINE[0], height / SPINE[1]);
      draw(context, SPINE[0], SPINE[1]);
    });
  }

  paintSign(layer: number, draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
    this.paint(this.signs, SIGN, layer, draw);
  }

  /** Bìa nét cao cho cuốn đang cầm; vật nào có glow trên 0,3 thì dùng ảnh này. */
  paintHero(image: CanvasImageSource) {
    const { gl } = this;
    if (gl.isContextLost()) return;
    const canvas = Object.assign(document.createElement('canvas'), { width: HERO[0], height: HERO[1] });
    canvas.getContext('2d')!.drawImage(image, 0, 0, HERO[0], HERO[1]);
    gl.bindTexture(gl.TEXTURE_2D, this.hero);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  }

  /** Còn ảnh vừa nạp chưa dựng xong các mức thu nhỏ. */
  get pending() {
    return this.stale.size > 0;
  }

  private uniform(program: WebGLProgram, name: string) {
    const key = `${program === this.main ? 'm' : 'd'}:${name}`;
    if (!this.uniforms.has(key)) this.uniforms.set(key, this.gl.getUniformLocation(program, name));
    return this.uniforms.get(key)!;
  }

  /** Tỉ lệ khung hình hiện tại, sau khi chỉnh độ phân giải theo màn hình. */
  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    return width / height;
  }

  draw(now = performance.now()) {
    const { gl, light } = this;
    if (gl.isContextLost()) return;
    if (this.stale.size && now - this.mipsAt > 260) {
      for (const texture of this.stale) {
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      }
      this.stale.clear();
      this.mipsAt = now;
    }
    const aspect = this.resize();
    for (const [shape, mesh] of this.meshes) {
      const all = this.things.filter((thing) => (thing.shape ?? 'box') === shape);
      // xếp: vật không đổ bóng, vật thường, vật chỉ đổ bóng. Lượt vẽ hình bỏ phần cuối, lượt vẽ bóng bỏ phần đầu
      const quiet = all.filter((thing) => thing.casts === false);
      const ghosts = all.filter((thing) => thing.seen === false);
      const list = [...quiet, ...all.filter((thing) => thing.casts !== false && thing.seen !== false), ...ghosts];
      mesh.quiet = quiet.length;
      mesh.shown = list.length - ghosts.length;
      mesh.total = list.length;
      const data = new Float32Array(list.length * FLOATS);
      list.forEach((thing, index) => data.set([thing.x, thing.y, thing.z, thing.ry ?? 0, thing.w, thing.h, thing.d, thing.rx ?? 0, ...thing.color, thing.glow ?? 0, KIND[thing.kind], thing.layer ?? 0, thing.rz ?? 0], index * FLOATS));
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.instances);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    }

    const sun = normalize(light.sun);
    const from: Vec3 = [light.center[0] + sun[0] * light.reach * 2, light.center[1] + sun[1] * light.reach * 2, light.center[2] + sun[2] * light.reach * 2];
    const lightMatrix = multiply(orthographic(light.reach, 0.1, light.reach * 4), lookAt(from, light.center));

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.depth);
    gl.uniformMatrix4fv(this.uniform(this.depth, 'uLight'), false, lightMatrix);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.6, 3);
    this.drawAll(true);
    gl.disable(gl.POLYGON_OFFSET_FILL);

    const { eye, target, fov } = this.camera;
    this.viewProjection = multiply(perspective(fov, aspect, 0.05, 60), lookAt(eye, target));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.main);
    const at = (name: string) => this.uniform(this.main, name);
    gl.uniformMatrix4fv(at('uView'), false, this.viewProjection);
    gl.uniformMatrix4fv(at('uLight'), false, lightMatrix);
    gl.uniform3fv(at('uSun'), sun);
    gl.uniform3fv(at('uSunColor'), light.sunColor);
    gl.uniform3fv(at('uSky'), light.sky);
    gl.uniform3fv(at('uGround'), light.ground);
    gl.uniform3fv(at('uEye'), eye);
    gl.uniform1f(at('uSoft'), light.soft ?? 2.2);
    gl.uniform4fv(at('uLamps'), new Float32Array([...(light.lamps ?? []).flat(), ...new Array<number>(32).fill(0)].slice(0, 32)));
    [[this.covers, 'uCovers'], [this.spines, 'uSpines'], [this.signs, 'uSigns']].forEach(([texture, name], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture as WebGLTexture);
      gl.uniform1i(at(name as string), unit);
    });
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowMap);
    gl.uniform1i(at('uDepth'), 3);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.hero);
    gl.uniform1i(at('uHero'), 4);
    this.drawAll(false);
    for (const unit of [gl.TEXTURE4, gl.TEXTURE3]) {
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    gl.activeTexture(gl.TEXTURE0);
  }

  private drawAll(shadows: boolean) {
    const { gl } = this;
    for (const mesh of this.meshes.values()) {
      const first = shadows ? mesh.quiet : 0;
      const amount = shadows ? mesh.total - mesh.quiet : mesh.shown;
      if (amount <= 0) continue;
      gl.bindVertexArray(mesh.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.instances);
      for (const [location, size, offset] of INSTANCE) gl.vertexAttribPointer(location, size, gl.FLOAT, false, FLOATS * 4, (first * FLOATS + offset) * 4);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.count, amount);
    }
    gl.bindVertexArray(null);
  }

  /** Tia từ mắt qua một điểm trên khung vẽ, tính bằng điểm ảnh CSS. */
  private ray(px: number, py: number): Vec3 {
    const { eye, target, fov } = this.camera;
    const view = lookAt(eye, target);
    const half = Math.tan(fov / 2);
    const x = ((px / this.canvas.clientWidth) * 2 - 1) * half * (this.canvas.clientWidth / this.canvas.clientHeight);
    const y = (1 - (py / this.canvas.clientHeight) * 2) * half;
    return normalize([view[0]! * x + view[1]! * y - view[2]!, view[4]! * x + view[5]! * y - view[6]!, view[8]! * x + view[9]! * y - view[10]!]);
  }

  /** Điểm trên mặt phẳng ngang độ cao y nằm dưới con trỏ; nhìn ngược lên thì không có. */
  onPlane(px: number, py: number, y: number): [number, number] | null {
    const [dx, dy, dz] = this.ray(px, py);
    const { eye } = this.camera;
    const t = (y - eye[1]) / dy;
    return t > 0 ? [eye[0] + dx * t, eye[2] + dz * t] : null;
  }

  /** Vật gần mắt nhất nằm dưới con trỏ. Chỉ xét góc quanh trục đứng, đủ đúng cho sách trên kệ. */
  pick(px: number, py: number, wanted: (thing: Thing) => boolean): Thing | null {
    const direction = this.ray(px, py);
    const { eye } = this.camera;
    let best: Thing | null = null;
    let nearest = Infinity;
    for (const thing of this.things) {
      if (!wanted(thing)) continue;
      const c = Math.cos(thing.ry ?? 0);
      const s = Math.sin(thing.ry ?? 0);
      const local = ([x, y, z]: Vec3): Vec3 => [c * x - s * z, y, s * x + c * z];
      const origin = local([eye[0] - thing.x, eye[1] - thing.y, eye[2] - thing.z]);
      const ray = local(direction);
      let near = -Infinity;
      let far = Infinity;
      [thing.w, thing.h, thing.d].forEach((size, axis) => {
        const a = (-size / 2 - origin[axis]!) / (ray[axis]! || 1e-9);
        const b = (size / 2 - origin[axis]!) / (ray[axis]! || 1e-9);
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      });
      if (near <= far && far > 0 && near < nearest) {
        nearest = near;
        best = thing;
      }
    }
    return best;
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

export const SPINE = [96, 768] as const;
export const SIGN = [512, 128] as const;
const HERO = [640, 960] as const;
