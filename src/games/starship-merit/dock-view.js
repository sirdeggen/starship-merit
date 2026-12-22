import {
  AmbientLight,
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { lanternsAt, portAngleAt } from './dock.js';
import { DOCK_THREE } from './painting.js';

/**
 * Horizon docking in 3D, drawn light enough for a warm 2018 iPad.
 * One ambient fill and one key light, Lambert (no toon ramp), no antialiasing,
 * and a 1x framebuffer. The camera matches the flat chase view the truss is lined up to.
 * A still ship is not drawn again.
 */

export function createDockView(canvas, { time = 'golden', spec, onFrame, onLost } = {}) {
  const tone = DOCK_THREE[time] || DOCK_THREE.golden;
  const geometries = [];
  const materials = [];
  const geo = (g) => {
    geometries.push(g);
    return g;
  };
  const lambert = (hex) => {
    const material = new MeshLambertMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.16 });
    materials.push(material);
    return material;
  };
  const flat = (hex) => {
    const material = new MeshBasicMaterial({ color: hex });
    materials.push(material);
    return material;
  };

  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
    stencil: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = false;

  const scene = new Scene();
  scene.fog = new Fog(tone.fog, 16, 44);
  const camera = new PerspectiveCamera(42, 1, 0.1, 80);
  scene.add(new AmbientLight(tone.ambient[0], Math.min(1.15, tone.ambient[1] + 0.28)));
  const key = new DirectionalLight(tone.key[0], tone.key[1]);
  key.position.set(...tone.key[2]);
  scene.add(key);

  const station = new Group();
  const drum = new Mesh(geo(new CylinderGeometry(0.62, 0.62, 1.5, 8)), lambert(tone.hull));
  drum.rotation.z = Math.PI / 2;
  drum.position.x = -1.05;
  station.add(drum);
  const cap = new Mesh(geo(new SphereGeometry(0.62, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)), lambert(tone.trim));
  cap.rotation.z = Math.PI / 2;
  cap.position.x = -1.8;
  station.add(cap);
  const ring = new Mesh(geo(new TorusGeometry(0.62, 0.11, 5, 16)), lambert(tone.ring));
  ring.rotation.y = Math.PI / 2;
  ring.position.x = 0.02;
  station.add(ring);
  const collar = new Mesh(geo(new CylinderGeometry(0.5, 0.62, 0.3, 8)), lambert(tone.trim));
  collar.rotation.z = Math.PI / 2;
  collar.position.x = -0.18;
  station.add(collar);
  const windowMat = flat(tone.windows);
  const pane = geo(new BoxGeometry(0.16, 0.14, 0.05));
  for (const [x, y] of [[-0.7, 0.2], [-1.05, -0.15], [-1.4, 0.18], [-0.85, -0.3]]) {
    const glass = new Mesh(pane, windowMat);
    glass.position.set(x, y, 0.62);
    station.add(glass);
  }
  const wing = geo(new BoxGeometry(0.5, 0.03, 1.6));
  const wingMat = lambert(0xc9a77c);
  for (const side of [-1, 1]) {
    const panel = new Mesh(wing, wingMat);
    panel.position.set(-1.1, 0, side * 1.45);
    station.add(panel);
  }
  scene.add(station);

  const ship = new Group();
  const hull = new Mesh(geo(new CapsuleGeometry(0.22, 0.95, 2, 6)), lambert(tone.hull));
  hull.rotation.z = Math.PI / 2;
  ship.add(hull);
  const finMat = lambert(tone.fins);
  const fin = geo(new BoxGeometry(0.34, 0.05, 0.36));
  for (const side of [-1, 1]) {
    const piece = new Mesh(fin, finMat);
    piece.position.set(-0.36, 0, side * 0.28);
    piece.rotation.y = side * 0.35;
    ship.add(piece);
  }
  const tail = new Mesh(fin, finMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(-0.4, 0.2, 0);
  ship.add(tail);
  const cabin = new Mesh(geo(new SphereGeometry(0.12, 8, 6)), windowMat);
  cabin.position.set(0.32, 0.14, 0);
  ship.add(cabin);
  const engine = new Mesh(geo(new TorusGeometry(0.15, 0.04, 4, 10)), lambert(tone.ring));
  engine.rotation.y = Math.PI / 2;
  engine.position.x = -0.68;
  ship.add(engine);
  scene.add(ship);

  const lampOff = lambert(0xc49a48);
  const lampOn = flat(0xffd98c);
  const lampRing = geo(new TorusGeometry(0.2, 0.05, 4, 12));
  const lanterns = lanternsAt(spec).map((spot) => {
    const lamp = new Mesh(lampRing, lampOff);
    lamp.rotation.y = Math.PI / 2;
    lamp.position.set(spot.x, -0.05, spot.y);
    scene.add(lamp);
    return lamp;
  });

  let frame = 0;
  let stamp = '';
  const onLostEvent = (event) => {
    event.preventDefault();
    onLost?.();
  };
  canvas.addEventListener('webglcontextlost', onLostEvent);

  function resize(width, height) {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    stamp = '';
  }

  function update(state, current = spec) {
    const port = portAngleAt(current, state.t);
    const lamps = state.lamps?.map((on) => (on ? '1' : '0')).join('') || '';
    const next = `${state.x.toFixed(3)} ${state.y.toFixed(3)} ${state.angle.toFixed(3)} ${port.toFixed(3)} ${lamps}`;
    const first = frame === 0;
    if (!first && next === stamp) return;
    stamp = next;
    const angle = state.angle;
    ship.position.set(state.x, 0, state.y);
    ship.rotation.y = -angle;
    station.rotation.x = port - current.portAngle;
    lanterns.forEach((lamp, i) => {
      lamp.material = state.lamps?.[i] ? lampOn : lampOff;
    });
    const nx = Math.cos(angle);
    const nz = Math.sin(angle);
    camera.position.set(state.x - nx * 6.2, 2.15, state.y - nz * 6.2);
    camera.lookAt(state.x + nx * 6, 0.35, state.y + nz * 6);
    renderer.render(scene, camera);
    if (first) onFrame?.();
    frame += 1;
  }

  function destroy() {
    canvas.removeEventListener('webglcontextlost', onLostEvent);
    scene.clear();
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    renderer.dispose();
    try {
      renderer.forceContextLoss();
    } catch {
      // The context may already be gone.
    }
  }

  return { mode: '3d', resize, update, destroy };
}
