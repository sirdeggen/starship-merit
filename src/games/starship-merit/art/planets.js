// One WebGL canvas draws every planet; its pixels are copied into 2D canvases or cached as pictures.
// If WebGL is missing or lost, the same textures are drawn in 2D (dev flag ?gl=off forces that).
import { WebGLRenderer, Scene, OrthographicCamera, Mesh, SphereGeometry, RingGeometry, ShaderMaterial, CanvasTexture, Vector3, Quaternion, Euler, IcosahedronGeometry, DoubleSide, LinearFilter, RepeatWrapping, ClampToEdgeWrapping, Group, Color } from 'three';
import { paintPlanet } from './paint.js';
import { makeCanvas } from './noise.js';

const STAGE = 1536;
const RING_FRAME = 2.4;
const RIM = { earth: '#7FD6FF', mars: '#F2A66A', jupiter: '#F2D9B0', saturn: '#F0D9A0', gas: '#CFE6F5', ringed: '#F0D9A0', ocean: '#7FD6FF', desert: '#F2A66A', ice: '#DDF0FF', titan: '#F2B84A' };
const NO_RIM = new Set(['moon', 'phobos', 'rocky', 'moonlet']);
export const hasRings = (kind) => kind === 'saturn' || kind === 'ringed';

const RING_GLSL = `
float ringAlpha(float r) {
  if (r < 1.24 || r > 2.3) return 0.0;
  float a = 0.3 * smoothstep(1.24, 1.32, r);
  if (r > 1.53 && r < 1.95) a = 0.72 + 0.28 * (0.5 + 0.5 * sin(r * 120.0)) * (0.6 + 0.4 * sin(r * 37.0));
  if (r >= 1.95 && r < 2.03) a = 0.06;
  if (r >= 2.03 && r < 2.27) a = 0.62 + 0.18 * sin(r * 160.0);
  if (r >= 2.27) a = 0.0;
  if (abs(r - 2.21) < 0.009) a = 0.08;
  return clamp(a, 0.0, 1.0);
}`;

const VERT = `varying vec3 vN; varying vec3 vNv; varying vec3 vPv; varying vec2 vUv; varying vec3 vP;
void main() { vN = normal; vNv = normalize(normalMatrix * normal); vUv = uv; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vPv = mv.xyz; gl_Position = projectionMatrix * mv; }`;
const FRAG = `precision highp float;
uniform sampler2D map; uniform sampler2D lights; uniform sampler2D clouds; uniform vec3 sunDir; uniform vec3 sunView; uniform vec3 rim;
uniform float hasLights; uniform float hasClouds; uniform float cloudShift; uniform float spin; uniform float flatShade; uniform float ringShadow; uniform float noRim;
varying vec3 vN; varying vec3 vNv; varying vec3 vPv; varying vec2 vUv; varying vec3 vP;
${RING_GLSL}
void main() {
  vec3 n = normalize(vN); vec3 nv = normalize(vNv); vec3 s = normalize(sunDir);
  if (flatShade > 0.5) { nv = normalize(cross(dFdx(vPv), dFdy(vPv))); if (nv.z < 0.0) nv = -nv; s = normalize(sunView); n = nv; }
  float d = dot(n, s);
  float day = smoothstep(-0.06, 0.2, d);
  vec2 uv = vec2(vUv.x + spin, vUv.y);
  vec3 a = texture2D(map, uv).rgb;
  if (hasClouds > 0.5) { float c = texture2D(clouds, uv + vec2(cloudShift, 0.0)).r; a = mix(a, vec3(1.0), c * 0.85); }
  float limb = 0.55 + 0.45 * pow(max(nv.z, 0.0), 0.6);
  vec3 lit = a * (0.07 + 1.12 * max(d, 0.0)) * limb;
  vec3 dark = a * vec3(0.05, 0.07, 0.16) + hasLights * texture2D(lights, uv).rgb * (1.0 - day);
  vec3 col = mix(dark, lit, day);
  if (ringShadow > 0.5 && s.y != 0.0) { vec3 p = normalize(vP); float t = -p.y / s.y; if (t > 0.0) { vec3 hit = p + t * s; float r = length(hit.xz); col *= 1.0 - 0.55 * ringAlpha(r); } }
  float fres = pow(1.0 - max(nv.z, 0.0), 3.0);
  col += rim * fres * (0.25 + 0.75 * day) * (1.0 - noRim);
  gl_FragColor = vec4(col, 1.0);
}`;
const RING_FRAG = `precision highp float;
uniform vec3 sunDir; varying vec3 vRp;
${RING_GLSL}
void main() {
  float r = length(vRp.xz); float al = ringAlpha(r); if (al < 0.01) discard;
  vec3 s = normalize(sunDir); vec3 p = vRp;
  float t = 0.5 + 0.5 * sin(r * 70.0 + sin(r * 23.0) * 2.0);
  vec3 col = mix(vec3(0.78, 0.66, 0.46), vec3(0.96, 0.86, 0.64), t);
  col *= 0.5 + 0.55 * abs(s.y) + 0.12;
  float b = dot(p, s); float c = dot(p, p) - 1.0;
  if (b < 0.0 && b * b - c > 0.0) col *= 0.25;
  gl_FragColor = vec4(col, al * 0.92);
}`;
const RING_VERT = `varying vec3 vRp; void main() { vRp = vec3(position.x, 0.0, -position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

let gl = null; let glFailed = typeof document === 'undefined';
const forced = () => typeof location !== 'undefined' && /[?&]gl=off/.test(location.search);
export const glAvailable = () => !forced() && !glFailed;
const textures = new Map(); const geos = {};
const rig = {};

function stage() {
  if (gl) return gl;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = STAGE;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(STAGE, STAGE, false); renderer.setClearColor(0x000000, 0);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); glFailed = true; gl = null; });
  gl = { canvas, renderer, scene: new Scene(), cam: new OrthographicCamera(-1, 1, 1, -1, -10, 10) };
  return gl;
}

function tex(canvas) {
  if (!textures.has(canvas)) { const t = new CanvasTexture(canvas); t.wrapS = RepeatWrapping; t.wrapT = ClampToEdgeWrapping; t.minFilter = LinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = false; textures.set(canvas, t); }
  return textures.get(canvas);
}

function phobosGeo() {
  if (geos.phobos) return geos.phobos;
  const g = new IcosahedronGeometry(1, 3); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i);
    const n = Math.sin(x * 5.3 + y * 3.1) * Math.cos(z * 4.7 - x * 2.2) + 0.5 * Math.sin(y * 9.1 + z * 7.3);
    const k = 1 + 0.12 * n; p.setXYZ(i, x * 1.25 * k, y * 1.0 * k, z * 0.85 * k);
  }
  g.computeVertexNormals(); const uv = g.attributes.uv; // spherical uvs from the position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); uv.setXY(i, 0.5 + Math.atan2(z, x) / (2 * Math.PI), 0.5 - Math.asin(Math.max(-1, Math.min(1, y / Math.hypot(x, y, z)))) / Math.PI); }
  geos.phobos = g; return g;
}

/**
 * Draw a planet centred on (cx, cy) with a disc diameter of `disc` CSS pixels. opts:
 * sun [x,y,z] in screen space (x right, y up, z toward the viewer), spin (turns), tilt (degrees, north toward the viewer), roll (degrees),
 * clouds (turns), dpr, seed. Returns false when it had to fall back to 2D.
 */
export function drawPlanet(ctx, kind, cx, cy, disc, opts = {}) {
  const { sun = [0.8, 0.35, 0.5], spin = 0, tilt = 12, roll = 0, cloud = 0, dpr = 1, seed = 1 } = opts;
  const frame = hasRings(kind) ? RING_FRAME : 1;
  if (glAvailable()) {
    try {
      const st = stage(); const size = Math.min(STAGE, Math.max(8, Math.round(disc * frame * dpr)));
      const q = new Quaternion().setFromEuler(new Euler((tilt * Math.PI) / 180, 0, (roll * Math.PI) / 180, 'ZXY'));
      const sunV = new Vector3(...sun).normalize(); const sg = sunV.clone().applyQuaternion(q.clone().invert());
      const { scene, cam, renderer } = st;
      while (scene.children.length) scene.remove(scene.children[0]);
      const maps = paintPlanet(kind === 'ringed' ? 'saturn' : kind, seed);
      const phobos = kind === 'phobos';
      const key = kind;
      if (!rig[key]) {
        const group = new Group();
        const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: null }, lights: { value: null }, clouds: { value: null }, sunDir: { value: new Vector3() }, sunView: { value: new Vector3() }, rim: { value: new Color() }, hasLights: { value: 0 }, hasClouds: { value: 0 }, cloudShift: { value: 0 }, spin: { value: 0 }, flatShade: { value: phobos ? 1 : 0 }, ringShadow: { value: hasRings(kind) ? 1 : 0 }, noRim: { value: NO_RIM.has(kind) ? 1 : 0 } } });
        const mesh = new Mesh(phobos ? phobosGeo() : (geos.sphere ||= new SphereGeometry(1, 64, 48)), mat); group.add(mesh);
        let ring = null;
        if (hasRings(kind)) { ring = new Mesh(new RingGeometry(1.24, 2.3, 160), new ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, uniforms: { sunDir: { value: new Vector3() } }, transparent: true, side: DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; group.add(ring); }
        rig[key] = { group, mat, mesh, ring };
      }
      const r = rig[key]; const u = r.mat.uniforms;
      u.map.value = tex(maps.map); u.lights.value = maps.lights ? tex(maps.lights) : u.map.value; u.clouds.value = maps.clouds ? tex(maps.clouds) : u.map.value;
      u.hasLights.value = maps.lights ? 1 : 0; u.hasClouds.value = maps.clouds ? 1 : 0; u.cloudShift.value = cloud;
      u.sunDir.value.copy(sg); u.sunView.value.copy(sunV); u.rim.value.set(RIM[kind] || '#ffffff'); u.spin.value = phobos ? 0 : spin;
      if (phobos) r.mesh.rotation.y = spin * Math.PI * 2;
      if (r.ring) r.ring.material.uniforms.sunDir.value.copy(sg);
      r.group.setRotationFromQuaternion(q); scene.add(r.group);
      cam.left = -frame; cam.right = frame; cam.top = frame; cam.bottom = -frame; cam.updateProjectionMatrix();
      renderer.setViewport(0, 0, size, size); renderer.setScissor(0, 0, size, size); renderer.setScissorTest(true); renderer.clear(); renderer.render(scene, cam);
      const dw = disc * frame;
      ctx.drawImage(st.canvas, 0, STAGE - size, size, size, cx - dw / 2, cy - dw / 2, dw, dw);
      return true;
    } catch (err) { glFailed = true; gl = null; }
  }
  drawPlanet2D(ctx, kind, cx, cy, disc, opts); return false;
}

/** The 2D version: the same painted map, clipped to a disc and shaded by two gradients. */
export function drawPlanet2D(ctx, kind, cx, cy, disc, opts = {}) {
  const { sun = [0.8, 0.35, 0.5], spin = 0, seed = 1, tilt = 12 } = opts; const R = disc / 2;
  const maps = paintPlanet(kind === 'ringed' ? 'saturn' : kind, seed); const sx = sun[0]; const sy = -sun[1];
  const ring = (back) => {
    if (!hasRings(kind)) return;
    ctx.save(); ctx.translate(cx, cy); const k = Math.max(0.12, Math.abs(Math.sin((Math.max(tilt, 8) * Math.PI) / 180))); ctx.rotate(0);
    for (const [r0, r1, a, c] of [[1.3, 1.52, 0.25, '#CBB07A'], [1.56, 1.94, 0.8, '#EBD9A8'], [2.05, 2.26, 0.6, '#D8C28C']]) {
      ctx.strokeStyle = c; ctx.globalAlpha = a; ctx.lineWidth = (r1 - r0) * R;
      ctx.beginPath(); ctx.ellipse(0, 0, ((r0 + r1) / 2) * R, ((r0 + r1) / 2) * R * k, 0, back ? Math.PI : 0, back ? 2 * Math.PI : Math.PI); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  };
  ring(true);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  const w = maps.w; const h = maps.h; const off = (((spin % 1) + 1) % 1) * w; const sw = w * 0.5;
  for (const dx of [0, -w]) ctx.drawImage(maps.map, off + dx, 0, sw, h, cx - R, cy - R, 2 * R, 2 * R);
  const lit = ctx.createRadialGradient(cx + sx * R * 0.55, cy + sy * R * 0.55, R * 0.05, cx, cy, R * 1.05);
  lit.addColorStop(0, 'rgba(255,255,255,0.12)'); lit.addColorStop(0.55, 'rgba(0,0,0,0.05)'); lit.addColorStop(1, 'rgba(0,0,0,0.8)');
  ctx.fillStyle = lit; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const term = ctx.createLinearGradient(cx + sx * R, cy + sy * R, cx - sx * R, cy - sy * R);
  term.addColorStop(0, 'rgba(0,0,0,0)'); term.addColorStop(0.5, 'rgba(0,0,10,0.25)'); term.addColorStop(0.75, 'rgba(2,4,20,0.78)'); term.addColorStop(1, 'rgba(2,4,20,0.9)');
  ctx.fillStyle = term; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();
  ring(false);
}

const urls = new Map();
/** A planet as a picture (cached): for rooms, cards and anything that does not move. */
export function planetUrl(kind, disc, opts = {}) {
  const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  const frame = hasRings(kind) ? RING_FRAME : 1; const key = `${kind}|${disc}|${JSON.stringify(opts)}|${glAvailable()}`;
  if (urls.has(key)) return urls.get(key);
  const size = Math.ceil(disc * frame * dpr); const c = makeCanvas(size, size); const g = c.getContext('2d');
  if (!g) return '';
  drawPlanet(g, kind, size / 2, size / 2, disc * dpr, { ...opts, dpr: 1 });
  const url = c.toDataURL('image/png'); urls.set(key, url); return url;
}
export const planetFrame = (kind) => (hasRings(kind) ? RING_FRAME : 1);
