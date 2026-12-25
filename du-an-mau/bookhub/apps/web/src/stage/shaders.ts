/** Mỗi vật là một khối được kéo giãn; `kind` quyết định cách tô. */
export const KIND = { book: 0, paint: 1, wood: 2, picture: 3, tiles: 4, glow: 5, sign: 6, wall: 7, plank: 8 } as const;

const TRANSFORM = `
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 iPose;    // x, y, z, góc quanh trục đứng
layout(location=3) in vec4 iSize;    // rộng, cao, dày, góc ngả trước sau
layout(location=4) in vec4 iColor;   // màu, độ sáng thêm
layout(location=5) in vec3 iLook;    // kiểu tô, lớp ảnh, góc nghiêng trái phải
vec3 turn(vec3 v) {
  float cz = cos(iLook.z), sz = sin(iLook.z), cx = cos(iSize.w), sx = sin(iSize.w), cy = cos(iPose.w), sy = sin(iPose.w);
  v = vec3(cz * v.x - sz * v.y, sz * v.x + cz * v.y, v.z);
  v = vec3(v.x, cx * v.y - sx * v.z, sx * v.y + cx * v.z);
  return vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);
}`;

export const VERTEX = `#version 300 es
${TRANSFORM}
uniform mat4 uView;
uniform mat4 uLight;
out vec3 vLocal;
out vec3 vFace;
out vec3 vNormal;
out vec3 vWorld;
out vec4 vShadow;
flat out vec4 vColor;
flat out vec2 vLook;
flat out vec3 vSize;
void main() {
  vec3 world = iPose.xyz + turn(aPosition * iSize.xyz);
  vLocal = aPosition;
  vFace = aNormal;
  vNormal = turn(aNormal);
  vWorld = world;
  vColor = iColor;
  vLook = iLook.xy;
  vSize = iSize.xyz;
  vShadow = uLight * vec4(world + vNormal * 0.012, 1.0);
  gl_Position = uView * vec4(world, 1.0);
}`;

export const SHADOW_VERTEX = `#version 300 es
${TRANSFORM}
uniform mat4 uLight;
void main() { gl_Position = uLight * vec4(iPose.xyz + turn(aPosition * iSize.xyz), 1.0); }`;

export const SHADOW_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec3 vLocal;
in vec3 vFace;
in vec3 vNormal;
in vec3 vWorld;
in vec4 vShadow;
flat in vec4 vColor;
flat in vec2 vLook;
flat in vec3 vSize;
uniform sampler2DArray uCovers;
uniform sampler2DArray uSpines;
uniform sampler2DArray uSigns;
uniform sampler2D uHero;        // bìa nét cao của cuốn đang cầm trên tay
uniform sampler2DShadow uDepth;
uniform vec3 uSun;
uniform vec3 uSunColor;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec4 uLamps[8];   // vị trí, độ mạnh
uniform vec3 uEye;
uniform float uSoft;
out vec4 color;

vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float lit() {
  vec3 p = vShadow.xyz / vShadow.w * 0.5 + 0.5;
  if (any(lessThan(p.xy, vec2(0.0))) || any(greaterThan(p.xy, vec2(1.0)))) return 1.0;
  p.z -= 0.0012;
  float sum = 0.0, turn = hash(gl_FragCoord.xy) * 6.2832;
  for (int i = 0; i < 14; i++) {
    float a = turn + float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 14.0) * uSoft / 2048.0;
    sum += texture(uDepth, vec3(p.xy + vec2(cos(a), sin(a)) * r, p.z));
  }
  return sum / 14.0;
}
// gạch bông: bốn cung tròn ở góc, hình thoi ở giữa
vec3 cementTile(vec2 p) {
  vec2 cell = floor(p), q = abs(fract(p) - 0.5);
  float corner = length(vec2(0.5) - q);
  float w = fwidth(p.x) * 1.5;
  vec3 paper = vec3(0.86, 0.84, 0.77), blue = vec3(0.17, 0.31, 0.29), light = vec3(0.60, 0.70, 0.64), red = vec3(0.62, 0.34, 0.24);
  vec3 c = mix(paper, light, 1.0 - smoothstep(0.34 - w, 0.34 + w, corner));
  c = mix(c, paper, 1.0 - smoothstep(0.27 - w, 0.27 + w, corner));
  c = mix(c, blue, 1.0 - smoothstep(0.19 - w, 0.19 + w, corner));
  float diamond = q.x + q.y;
  c = mix(c, red, 1.0 - smoothstep(0.17 - w, 0.17 + w, diamond));
  c = mix(c, paper, 1.0 - smoothstep(0.085 - w, 0.085 + w, diamond));
  float seam = max(q.x, q.y);
  c = mix(c, c * 0.72, smoothstep(0.487, 0.497, seam));
  return c * (0.95 + 0.07 * hash(cell));
}
vec3 surface(int kind) {
  vec3 base = vColor.rgb;
  if (kind == 0) {
    if (vFace.z > 0.5) return (vColor.a > 0.3 ? texture(uHero, vec2(vLocal.x + 0.5, 0.5 - vLocal.y)).rgb : texture(uCovers, vec3(vLocal.x + 0.5, 0.5 - vLocal.y, vLook.y)).rgb) * mix(0.72, 1.0, smoothstep(0.0, 0.05, vLocal.x + 0.5));
    if (vFace.x < -0.5) { float u = vLocal.z + 0.5; return texture(uSpines, vec3(u, 0.5 - vLocal.y, vLook.y)).rgb * (0.8 + 0.28 * sin(u * 3.14159)); }
    if (vFace.z < -0.5) return base;
    float across = vFace.x > 0.5 ? vLocal.z * vSize.z : vLocal.z * vSize.z;
    float edge = 0.5 - abs(vLocal.z);
    vec3 sheet = vec3(0.97, 0.95, 0.89) * (0.86 + 0.14 * step(0.5, fract(across * 160.0)));
    return edge * vSize.z < 0.006 ? base : sheet;
  }
  if (kind == 2) {
    vec3 s = vLocal * vSize;
    vec2 grain = vSize.x > vSize.y ? (abs(vFace.y) > 0.5 ? s.zx : s.yx) : (abs(vFace.x) > 0.5 ? s.zy : s.xy);
    // vân gỗ: các vòng năm kéo dài theo thớ, bẻ cong nhẹ, cộng thớ mịn
    vec2 seed = vWorld.xz * 0.13;
    float bend = noise(vec2(grain.x * 5.0, grain.y * 0.7) + seed) * 3.4;
    float rings = 0.5 + 0.5 * sin(grain.x * 62.0 + bend * 6.0);
    float fine = noise(vec2(grain.x * 210.0, grain.y * 6.0));
    // tấm lớn thì vân dịu lại, kẻo nhìn thành sọc vằn
    float calm = smoothstep(0.35, 1.4, min(max(vSize.x, vSize.z), vSize.y > 0.3 ? vSize.y * 1.6 : 9.0) * step(0.3, max(min(vSize.x, vSize.z), vSize.y)));
    return base * (mix(0.72, 0.84, calm) + mix(0.26, 0.10, calm) * rings + 0.2 * fine);
  }
  if (kind == 3 && vFace.z > 0.5) return texture(uCovers, vec3(vLocal.x + 0.5, 0.5 - vLocal.y, vLook.y)).rgb;
  if (kind == 4 && vFace.y > 0.5) return cementTile(vWorld.xz * 1.55);
  if (kind == 8 && vFace.y > 0.5) {
    // ván sàn: mỗi thanh dài chừng 1,7 m, so le nhau, khe hở mảnh, vân chạy dọc
    float row = floor(vWorld.z / 0.2), along = vWorld.x / 1.7 + hash(vec2(row, 3.0));
    float board = hash(vec2(row, floor(along)));
    vec2 seam = vec2(min(fract(along), 1.0 - fract(along)) * 1.7, min(fract(vWorld.z / 0.2), 1.0 - fract(vWorld.z / 0.2)) * 0.2);
    float gap = smoothstep(0.0, 0.006, min(seam.x, seam.y));
    float grain = noise(vec2(vWorld.x * 2.2 + board * 40.0, vWorld.z * 46.0)) * 0.6 + noise(vec2(vWorld.x * 7.0, vWorld.z * 170.0 + board * 9.0)) * 0.4;
    return base * (0.8 + board * 0.24) * (0.86 + 0.2 * grain) * mix(0.45, 1.0, gap);
  }
  if (kind == 7) return base * (0.95 + 0.07 * noise(vWorld.xy * 9.0 + vWorld.z * 7.0) + 0.04 * noise(vWorld.xy * 60.0));
  if (kind == 6 && vFace.z > 0.5) return texture(uSigns, vec3(vLocal.x + 0.5, 0.5 - vLocal.y, vLook.y)).rgb;
  return base;
}
void main() {
  int kind = int(vLook.x + 0.5);
  vec3 n = normalize(vNormal);
  float shade = lit();
  vec3 albedo = linear(surface(kind));
  if (kind == 5) { color = vec4(vColor.rgb, 1.0); return; }
  float sun = max(dot(n, uSun), 0.0) * shade;
  vec3 light = mix(uGround, uSky, n.y * 0.5 + 0.5) + uSunColor * sun;
  for (int i = 0; i < 8; i++) {
    if (uLamps[i].w < 0.02) continue;
    vec3 d = uLamps[i].xyz - vWorld;
    float r = dot(d, d);
    light += vec3(1.0, 0.82, 0.56) * uLamps[i].w * (0.35 + 0.65 * max(dot(n, normalize(d)), 0.0)) / (0.6 + r);
  }
  vec3 c = albedo * light;
  vec3 look = normalize(uEye - vWorld);
  // gạch men và gỗ đánh bóng phản chiếu đèn, bìa cán mờ chỉ có một vệt nhẹ
  float shine = kind == 4 ? 0.55 : kind == 8 ? 0.34 : kind == 2 ? 0.20 : 0.10, tight = kind == 4 || kind == 8 ? 90.0 : 34.0;
  if (kind != 7) {
    c += uSunColor * pow(max(dot(n, normalize(uSun + look)), 0.0), tight) * shine * shade;
    for (int i = 0; i < 8; i++) {
      if (uLamps[i].w < 0.02) continue;
      vec3 d = uLamps[i].xyz - vWorld;
      c += vec3(1.0, 0.80, 0.52) * uLamps[i].w * pow(max(dot(n, normalize(normalize(d) + look)), 0.0), tight) * shine / (0.8 + dot(d, d) * 0.5);
    }
  }
  if (kind == 0) c *= 0.80 + 0.20 * smoothstep(0.0, 0.16, vLocal.y + 0.5); // tối dần ở chân sách, chỗ chạm mặt kệ
  c += albedo * vColor.a;
  c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); // đường cong màu kiểu phim
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 0.86);
  color = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;
