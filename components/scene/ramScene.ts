// A 3D RAM stick built with three.js.
// The React component (Pointers3D.tsx) creates it with createRamScene() and
// then only calls setState() / playSpark() as the learner steps through code.
//
// Colours follow CodePulse rules: teal = value (int), pink = pointer/address.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type ChipLayout = { address: string; bytes: number };
export type ChipState = { raised: boolean; kind: 'free' | 'int' | 'pointer'; name?: string; value?: string };
export type SceneState = {
  chips: ChipState[];
  /** Draw the pointer arrow from chip `from` to chip `to`. */
  arrow: { from: number; to: number } | null;
  /** Chip that gently pulses (e.g. the one being printed). */
  focus: number | null;
};
export type RamScene = {
  setState(state: SceneState): void;
  /** Send a spark along the arrow; calls onDone when it arrives. */
  playSpark(onDone: () => void): void;
  cancelSpark(): void;
  setTheme(dark: boolean): void;
  resetView(): void;
  dispose(): void;
};

const COLORS = {
  board: 0x2f8f5b,
  pin: 0xe3b341,
  chip: 0x262b4f,
  teal: 0x4fbfce,
  pink: 0xe86ba3,
  bgLight: 0xe7f0fc,
  bgDark: 0x172042,
};

const CHIP_H = 0.32;
const BOARD_TOP = 0.09;
const REST_Y = BOARD_TOP + CHIP_H / 2;
const RAISED_Y = REST_Y + 0.55;
const CHIP_DEPTH = 1.5;
const UNIT = 1.45; // width of a 4-byte chip
const GAP = 0.3;

/** True if this browser can draw WebGL. */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createRamScene(
  container: HTMLElement,
  opts: { chips: ChipLayout[]; dark: boolean; reducedMotion: boolean; onContextLost?: () => void },
): RamScene {
  const { chips: layout, reducedMotion } = opts;

  // ---- Renderer, camera, controls ----
  const renderer = new THREE.WebGLRenderer({ antialias: true }); // throws if WebGL fails
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    opts.onContextLost?.();
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  // Camera direction (a slight 3/4 view). The distance is worked out by fitView().
  const TARGET = new THREE.Vector3(0, 0.6, 0.4);
  const HOME = new THREE.Vector3(2.4, 8.6, 8.4);
  camera.position.copy(HOME);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reducedMotion;
  controls.enablePan = false;
  controls.minDistance = 7;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.47; // stay above the table
  controls.target.copy(TARGET);
  controls.update();
  let userMoved = false;
  controls.addEventListener('start', () => { userMoved = true; });

  // ---- Lights + soft shadow on an invisible floor ----
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c4e8, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  sun.shadow.camera.left = -9;
  sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 6;
  sun.shadow.camera.bottom = -6;
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.18 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---- Chip positions (widths follow byte size) ----
  const widths = layout.map(c => (c.bytes / 4) * UNIT + (c.bytes / 4 - 1) * GAP);
  const total = widths.reduce((a, b) => a + b, 0) + GAP * (layout.length - 1);
  const xs: number[] = [];
  let x = -total / 2;
  widths.forEach(w => {
    xs.push(x + w / 2);
    x += w + GAP;
  });

  // ---- Board (green PCB) with gold pins ----
  const boardW = total + 1.4;
  const boardD = CHIP_DEPTH + 1.6;
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(boardW, 0.18, boardD, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: COLORS.board, roughness: 0.55 }),
  );
  board.castShadow = true;
  board.receiveShadow = true;
  scene.add(board);

  const pinGeo = new THREE.BoxGeometry(0.13, 0.02, 0.5);
  const pinMat = new THREE.MeshStandardMaterial({ color: COLORS.pin, metalness: 0.6, roughness: 0.3, emissive: 0x5a4210, emissiveIntensity: 0.4 });
  const pinCount = Math.floor((boardW - 0.6) / 0.22);
  const notch = Math.floor(pinCount * 0.42); // the key notch real RAM sticks have
  const pins = new THREE.InstancedMesh(pinGeo, pinMat, pinCount);
  const m = new THREE.Matrix4();
  for (let i = 0; i < pinCount; i++) {
    const px = -boardW / 2 + 0.4 + i * 0.22;
    m.setPosition(i === notch || i === notch + 1 ? 999 : px, BOARD_TOP + 0.01, boardD / 2 - 0.3);
    pins.setMatrixAt(i, m);
  }
  scene.add(pins);

  // ---- Chips with a text label on top ----
  type Chip = {
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    label: THREE.Mesh;
    canvas: HTMLCanvasElement;
    tex: THREE.CanvasTexture;
    state: ChipState;
    glow: number;
    flash: number;
  };
  const chips: Chip[] = layout.map((c, i) => {
    const w = widths[i];
    const mat = new THREE.MeshStandardMaterial({ color: COLORS.chip, roughness: 0.4, metalness: 0.1, emissive: COLORS.teal, emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, CHIP_H, CHIP_DEPTH, 4, 0.08), mat);
    mesh.position.set(xs[i], REST_Y, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(512 * (w / UNIT));
    canvas.height = 512;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.12, CHIP_DEPTH - 0.12),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.y = CHIP_H / 2 + 0.002;
    mesh.add(label);
    scene.add(mesh);

    const chip: Chip = { mesh, mat, label, canvas, tex, state: { raised: false, kind: 'free' }, glow: 0, flash: 0 };
    drawLabel(chip, c.address);
    return chip;
  });

  function drawLabel(chip: Chip, address: string) {
    const ctx = chip.canvas.getContext('2d')!;
    const { width: W, height: H } = chip.canvas;
    const s = chip.state;
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // The top ~quarter of the label (back of the chip) stays empty: the pointer arrow lands there.
    // Text is white with a dark shadow so it stays readable on a glowing chip.
    ctx.shadowColor = 'rgba(14, 17, 40, 0.85)';
    ctx.shadowBlur = 10;
    if (s.kind === 'free') {
      ctx.fillStyle = '#a9aed6';
      ctx.font = '500 60px system-ui, sans-serif';
      ctx.fillText('free', W / 2, 250);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 76px ui-monospace, Consolas, monospace';
      ctx.fillText(s.name ?? '', W / 2, 190);
      ctx.font = `700 ${s.kind === 'pointer' ? 100 : 140}px ui-monospace, Consolas, monospace`;
      ctx.fillText(s.value ?? '', W / 2, 320);
    }
    // Address along the front edge (pink = address)
    ctx.fillStyle = s.kind === 'free' ? '#f09bc2' : '#ffd6e8';
    ctx.font = '700 60px ui-monospace, Consolas, monospace';
    ctx.fillText(address, W / 2, 450);
    ctx.shadowBlur = 0;
    chip.tex.needsUpdate = true;
  }

  // ---- Pointer arrow: a pink tube that arcs up and lands on the target ----
  const arrowMat = new THREE.MeshStandardMaterial({ color: COLORS.pink, emissive: COLORS.pink, emissiveIntensity: 0.35, roughness: 0.4 });
  const SEGMENTS = 80;
  const RADIAL = 10;
  let arrowCurve: THREE.CubicBezierCurve3 | null = null;
  let arrowTube: THREE.Mesh | null = null;
  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 20), arrowMat);
  arrowHead.castShadow = true;
  arrowHead.visible = false;
  scene.add(arrowHead);
  let arrowWanted = false;
  let arrowProgress = 0;
  let arrowKey = '';

  function buildArrow(from: number, to: number) {
    const top = RAISED_Y + CHIP_H / 2;
    const z = -CHIP_DEPTH / 2 + 0.28; // back strip of the chip, behind the text
    const a = new THREE.Vector3(xs[from], top + 0.02, z);
    const b = new THREE.Vector3(xs[to], top + 0.42, z);
    const lift = 2.2 + Math.abs(xs[from] - xs[to]) * 0.15;
    const up = new THREE.Vector3(0, lift, -0.4);
    arrowCurve = new THREE.CubicBezierCurve3(a, a.clone().add(up), b.clone().add(up), b);
    if (arrowTube) {
      scene.remove(arrowTube);
      arrowTube.geometry.dispose();
    }
    arrowTube = new THREE.Mesh(new THREE.TubeGeometry(arrowCurve, SEGMENTS, 0.07, RADIAL, false), arrowMat);
    arrowTube.castShadow = true;
    scene.add(arrowTube);
    arrowHead.position.set(xs[to], top + 0.21, z);
    arrowHead.rotation.set(Math.PI, 0, 0); // point down onto the chip
  }

  // ---- Spark that runs along the arrow ----
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const sparkLight = new THREE.PointLight(COLORS.pink, 8, 4);
  spark.add(sparkLight);
  spark.visible = false;
  scene.add(spark);
  let sparkT = -1;
  let sparkDone: (() => void) | null = null;

  // ---- State ----
  let focus: number | null = null;

  function setState(next: SceneState) {
    next.chips.forEach((s, i) => {
      const chip = chips[i];
      if (!chip) return;
      const changed = s.value !== chip.state.value || s.name !== chip.state.name || s.kind !== chip.state.kind;
      if (changed && chip.state.kind !== 'free' && s.kind !== 'free' && s.value !== chip.state.value) chip.flash = 1;
      chip.state = { ...s };
      if (changed) drawLabel(chip, layout[i].address);
      chip.mat.emissive.setHex(s.kind === 'pointer' ? COLORS.pink : COLORS.teal);
    });
    focus = next.focus;
    arrowWanted = !!next.arrow;
    if (next.arrow) {
      const key = `${next.arrow.from}-${next.arrow.to}`;
      if (key !== arrowKey) {
        arrowKey = key;
        buildArrow(next.arrow.from, next.arrow.to);
      }
    }
    if (reducedMotion) snap();
  }

  /** Jump straight to the end of every animation (reduced motion). */
  function snap() {
    chips.forEach(c => {
      c.mesh.position.y = c.state.raised ? RAISED_Y : REST_Y;
      c.glow = c.state.kind === 'free' ? 0 : 1;
      c.flash = 0;
    });
    arrowProgress = arrowWanted ? 1 : 0;
  }

  // ---- Animation loop ----
  const clock = new THREE.Clock();
  let frame = 0;
  function tick() {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    chips.forEach((c, i) => {
      if (!reducedMotion) {
        const targetY = c.state.raised ? RAISED_Y : REST_Y;
        c.mesh.position.y += (targetY - c.mesh.position.y) * Math.min(1, dt * 5);
        const targetGlow = c.state.kind === 'free' ? 0 : 1;
        c.glow += (targetGlow - c.glow) * Math.min(1, dt * 4);
        c.flash = Math.max(0, c.flash - dt * 1.2);
      }
      const pulse = !reducedMotion && focus === i ? 0.12 + 0.12 * Math.sin(time * 5) : 0;
      c.mat.emissiveIntensity = c.glow * 0.32 + c.flash * 0.6 + pulse;
    });

    // Arrow grows / shrinks.
    if (!reducedMotion) {
      arrowProgress += (arrowWanted ? 1 : -1) * dt * 1.6;
      arrowProgress = Math.min(1, Math.max(0, arrowProgress));
    }
    if (arrowTube) {
      const segs = Math.round(arrowProgress * SEGMENTS);
      arrowTube.geometry.setDrawRange(0, segs * RADIAL * 6);
      arrowTube.visible = segs > 0;
    }
    arrowHead.visible = arrowProgress > 0.98;

    // Spark.
    if (sparkT >= 0 && arrowCurve) {
      sparkT += dt / 1.3;
      if (sparkT >= 1) {
        sparkT = -1;
        spark.visible = false;
        const done = sparkDone;
        sparkDone = null;
        done?.();
      } else {
        spark.visible = true;
        spark.position.copy(arrowCurve.getPointAt(sparkT));
        spark.scale.setScalar(0.85 + 0.3 * Math.sin(time * 20));
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  // ---- Size ----
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!userMoved) fitView();
  }

  /** Move the camera back just far enough that the whole stick (and the arrow) fits. */
  function fitView() {
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const halfH = Math.atan(Math.tan(half) * camera.aspect);
    const needW = (boardW + 1.4) / 2; // stick width plus a little room for the angled view
    const needH = 3.2; // room for the arrow arc above the chips
    const dist = Math.max(needW / Math.tan(halfH), needH / Math.tan(half), controls.minDistance);
    const dir = HOME.clone().sub(TARGET).normalize();
    camera.position.copy(TARGET).addScaledVector(dir, dist);
    controls.target.copy(TARGET);
    controls.update();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  function setTheme(dark: boolean) {
    scene.background = new THREE.Color(dark ? COLORS.bgDark : COLORS.bgLight);
    (floor.material as THREE.ShadowMaterial).opacity = dark ? 0.35 : 0.18;
  }
  setTheme(opts.dark);
  tick();

  return {
    setState,
    playSpark(onDone) {
      if (reducedMotion || !arrowCurve) return onDone();
      // Make sure the arrow is fully drawn before the spark travels.
      arrowProgress = 1;
      sparkT = 0;
      sparkDone = onDone;
    },
    cancelSpark() {
      sparkT = -1;
      sparkDone = null;
      spark.visible = false;
    },
    setTheme,
    resetView() {
      userMoved = false;
      fitView();
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      scene.traverse(obj => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach(mm => {
          (mm as THREE.MeshBasicMaterial).map?.dispose();
          mm.dispose();
        });
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
