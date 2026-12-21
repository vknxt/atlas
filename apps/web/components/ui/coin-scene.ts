import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import type { CoinMetal } from "./coin-plan-picker";

/** Procedural studio lighting (no external HDR files). */
function makeEnvironment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x1b1c20);
  const trash: Array<{ dispose: () => void }> = [];
  const panel = (
    w: number,
    h: number,
    power: number,
    pos: [number, number, number],
    color = 0xffffff,
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(power),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    env.add(mesh);
    trash.push(geo, mat);
  };
  panel(22, 12, 7, [0, 14, 4]); // overhead softbox
  panel(3, 16, 12, [-14, 2, 8], 0xfff1e2); // warm strip, left
  panel(3, 16, 9, [14, 3, 7], 0xe4eeff); // cool strip, right
  panel(10, 7, 2.2, [-7, 5, 16]); // front fill
  panel(7, 6, 5, [8, 8, 15]); // front key
  panel(1, 12, 9, [1.5, 4, 17]); // thin strip for a crisp streak
  panel(26, 8, 2.6, [0, 6, -15]); // back rim
  panel(40, 40, 0.5, [0, -10, 0]); // floor bounce
  const target = pmrem.fromScene(env, 0.03);
  trash.forEach((t) => t.dispose());
  pmrem.dispose();
  return target;
}

/** Turns SVG path data into a centered, beveled 3D emblem about 1.1 units wide. */
function emblemGeometry(d: string) {
  const data = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d.replace(/"/g, "")}"/></svg>`,
  );
  const shapes = data.paths.flatMap((path) => path.toShapes());
  if (!shapes.length) return null;
  const box = new THREE.Box2();
  shapes.forEach((shape) =>
    shape.getPoints(8).forEach((p) => box.expandByPoint(p)),
  );
  const size = box.getSize(new THREE.Vector2());
  const scale = 1.04 / Math.max(size.x, size.y, 1e-6);
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.125 / scale,
    bevelEnabled: true,
    bevelThickness: 0.028 / scale,
    bevelSize: 0.02 / scale,
    bevelOffset: -0.012 / scale,
    bevelSegments: 5,
    curveSegments: 28,
  });
  geo.rotateX(Math.PI); // SVG is y-down
  geo.scale(scale, scale, scale);
  geo.center();
  return geo;
}

/** Soft disc + thin ring, used as the neon behind the selected coin. */
function glowTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const halo = ctx.createRadialGradient(c, c, 0, c, c, c);
  halo.addColorStop(0, "rgba(255,255,255,.95)");
  halo.addColorStop(0.3, "rgba(255,255,255,.5)");
  halo.addColorStop(0.55, "rgba(255,255,255,.14)");
  halo.addColorStop(0.8, "rgba(255,255,255,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);
  ctx.filter = "blur(3px)";
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.3, 0, Math.PI * 2);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Cross-section of the polished ring (radius, height), spun around the coin's axis.
const RIM_PROFILE: Array<[number, number]> = [
  [0.79, 0.05],
  [0.8, 0.084],
  [0.826, 0.108],
  [0.862, 0.116],
  [0.94, 0.116],
  [0.976, 0.105],
  [0.995, 0.08],
  [1, 0.044],
  [1, -0.044],
  [0.995, -0.08],
  [0.976, -0.105],
  [0.94, -0.116],
  [0.862, -0.116],
  [0.826, -0.108],
  [0.8, -0.084],
  [0.79, -0.05],
];

export interface SceneLive {
  active: number;
  wake?: () => void;
  pick: (index: number) => void;
  step: (dir: number) => void;
}

export function createScene(
  mount: HTMLDivElement,
  coinsIn: CoinMetal[],
  emblemPath: string,
  live: SceneLive,
  fallback: () => void,
) {
  const surface = document.createElement("canvas");
  const context = surface.getContext("webgl2", {
    alpha: true,
    antialias: true,
  });
  if (!context) throw new Error("WebGL2 indisponível");
  const renderer = new THREE.WebGLRenderer({
    canvas: surface,
    context,
    antialias: true,
    alpha: true,
  });
  // Some drivers expose WebGL 2 but fail to link a material program.
  let shaderFailed = false;
  renderer.debug.onShaderError = () => {
    shaderFailed = true;
  };
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.94;
  const canvas = renderer.domElement;
  canvas.style.cssText =
    "display:block;width:100%;height:100%;outline:none;touch-action:pan-y";

  const scene = new THREE.Scene();
  const envTarget = makeEnvironment(renderer);
  scene.environment = envTarget.texture;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  camera.position.set(0, 0.15, 9);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const neon = new THREE.PointLight(0xffffff, 26, 9, 2);
  neon.position.set(0, 0.1, -1.4);
  scene.add(neon);

  const trash: Array<{ dispose: () => void }> = [envTarget];
  const keep = <T extends { dispose: () => void }>(item: T) => (
    trash.push(item),
    item
  );

  const rimGeo = keep(
    new THREE.LatheGeometry(
      RIM_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
      128,
    ),
  );
  const faceGeo = keep(new THREE.CylinderGeometry(0.805, 0.805, 0.1, 96));
  const grooveGeo = keep(new THREE.TorusGeometry(0.69, 0.012, 12, 96));
  const hitGeo = keep(new THREE.CircleGeometry(1.08, 40));
  const hitMat = keep(
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const emblemGeo = emblemGeometry(emblemPath);
  if (!emblemGeo) throw new Error("Símbolo do Atlas indisponível");
  keep(emblemGeo);
  const count = coinsIn.length;
  const stepAngle = (Math.PI * 2) / Math.max(count, 3);
  const SPREAD = 2.95; // how far the side coins sit to the left and right
  const DEPTH = 1.5; // how far back they sit
  const GLOW = 6.5; // size of the neon plane

  const coins = coinsIn.map((input, index) => {
    const rimMat = keep(
      new THREE.MeshPhysicalMaterial({
        color: input.rim,
        metalness: 1,
        roughness: 0.13,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        side: THREE.DoubleSide,
      }),
    );
    const faceMat = keep(
      new THREE.MeshPhysicalMaterial({
        color: input.face,
        metalness: 1,
        roughness: 0.46,
      }),
    );
    const emblemMat = keep(
      new THREE.MeshPhysicalMaterial({
        color: input.emblem,
        metalness: 0.85,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
    );
    const group = new THREE.Group();
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    group.add(tilt);
    tilt.add(spin);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.rotation.x = Math.PI / 2;
    spin.add(rim, face);
    [1, -1].forEach((side) => {
      const groove = new THREE.Mesh(grooveGeo, rimMat);
      groove.position.z = side * 0.05;
      spin.add(groove);
      const emblem = new THREE.Mesh(emblemGeo, emblemMat);
      emblem.position.z = side * 0.1;
      if (side < 0) emblem.rotation.y = Math.PI;
      spin.add(emblem);
    });
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.userData.index = index;
    group.add(hit);
    scene.add(group);
    return {
      group,
      tilt,
      spin,
      hit,
      mats: [rimMat, faceMat, emblemMat],
      spinAt: -10,
      kickAt: -10,
      hover: 0,
      glow: new THREE.Color(input.glow),
    };
  });

  const glowTex = keep(glowTexture());
  const glowMat = keep(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.9,
    }),
  );
  const glowGeo = keep(new THREE.PlaneGeometry(1, 1));
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.set(0, 0, -3.2); // behind every coin
  glow.scale.setScalar(GLOW);
  scene.add(glow);

  /* ----- interaction ----- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(0, 0);
  const pointer = {
    x: 0,
    y: 0,
    inside: false,
    downX: 0,
    downY: 0,
    down: false,
    moved: false,
  };
  let hovered = -1;
  const hits = coins.map((c) => c.hit);
  const locate = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    pointer.x = ndc.x;
    pointer.y = ndc.y;
  };
  const probe = () => {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(hits, false)[0];
    return hit ? (hit.object.userData.index as number) : -1;
  };
  const onMove = (e: PointerEvent) => {
    locate(e);
    wake();
    pointer.inside = true;
    if (pointer.down && Math.abs(e.clientX - pointer.downX) > 8)
      pointer.moved = true;
    const next = probe();
    if (next !== hovered) {
      hovered = next;
      if (next >= 0) coins[next].kickAt = elapsed;
      canvas.style.cursor = next >= 0 ? "pointer" : "";
    }
  };
  const onLeave = () => {
    wake();
    pointer.inside = false;
    pointer.down = false;
    hovered = -1;
    canvas.style.cursor = "";
  };
  const onDown = (e: PointerEvent) => {
    locate(e);
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointer.down = true;
    pointer.moved = false;
    pointer.downX = e.clientX;
    pointer.downY = e.clientY;
  };
  const onUp = (e: PointerEvent) => {
    if (!pointer.down) return;
    pointer.down = false;
    const dx = e.clientX - pointer.downX;
    if (
      Math.abs(dx) > 36 &&
      Math.abs(dx) > Math.abs(e.clientY - pointer.downY)
    ) {
      live.step(dx < 0 ? 1 : -1);
      return;
    }
    if (pointer.moved || Math.abs(e.clientY - pointer.downY) > 12) return;
    locate(e);
    const index = probe();
    if (index < 0) return;
    wake();
    if (index === live.active) coins[index].spinAt = elapsed;
    else live.pick(index);
  };
  canvas.addEventListener("webglcontextlost", fallback);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onLeave);

  /* ----- loop ----- */
  let last = performance.now();
  let elapsed = 0;
  let position = live.active;
  let lastActive = live.active;

  let tiltX = 0;
  let tiltY = 0;
  let raf = 0;
  let running = false;
  let visible = true;
  let restAt = 0;
  const glowColor =
    coins[live.active]?.glow.clone() ?? new THREE.Color("#ffffff");

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const time = performance.now();
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    elapsed += dt;
    const now = elapsed;
    const ease = (k: number) => 1 - Math.exp(-dt * k);

    if (live.active !== lastActive) {
      lastActive = live.active;
      if (coins[lastActive]) coins[lastActive].spinAt = now;
    }

    let diff = (live.active - position) % count;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    position += diff * ease(5.2);
    tiltX += ((pointer.inside ? pointer.y : 0) - tiltX) * ease(6);
    tiltY += ((pointer.inside ? pointer.x : 0) - tiltY) * ease(6);

    coins.forEach((coin, i) => {
      let d = (i - position) % count;
      if (d > count / 2) d -= count;
      if (d < -count / 2) d += count;
      const angle = d * stepAngle;
      const front = Math.max(0, 1 - Math.abs(d));
      coin.hover += ((hovered === i ? 1 : 0) - coin.hover) * ease(9);
      coin.group.position.set(
        Math.sin(angle) * SPREAD,
        Math.sin(now * 1.1 + i * 2.1) * 0.05,
        (Math.cos(angle) - 1) * DEPTH,
      );
      coin.group.scale.setScalar(1 + front * 0.2 + coin.hover * 0.06);
      coin.tilt.rotation.set(
        -0.16 - tiltX * 0.3 * front,
        -angle * 0.22 - 0.42 * front + tiltY * 0.38 * front,
        -0.16,
      );
      const spinP = Math.min(1, (now - coin.spinAt) / 1.15);
      const spin = (1 - Math.pow(1 - spinP, 3)) * Math.PI * 2;
      const kickP = Math.min(1, (now - coin.kickAt) / 0.7);
      const kick = Math.sin(kickP * Math.PI * 2) * (1 - kickP) * 0.42;
      coin.spin.rotation.y =
        spin + kick + Math.sin(now * 0.8 + i) * 0.14 * front;
      coin.spin.rotation.x = Math.cos(now * 0.65 + i) * 0.05 * front;
      const power = 0.5 + front * 0.62 + coin.hover * 0.18;
      coin.mats.forEach((mat) => (mat.envMapIntensity = power));
    });

    const target = coins[live.active]?.glow;
    if (target) glowColor.lerp(target, ease(4));
    glowMat.color.copy(glowColor);
    glowMat.opacity = 0.78 + Math.sin(now * 1.7) * 0.1;
    glow.scale.setScalar(GLOW + Math.sin(now * 1.7) * 0.2);
    neon.color.copy(glowColor);
    try {
      renderer.render(scene, camera);
    } catch {
      fallback();
      return;
    }
    if (shaderFailed) {
      fallback();
      return;
    }
    if (time > restAt) stop();
  };
  const start = () => {
    if (running || !visible) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  // Settle after a few seconds rather than keeping the GPU busy when idle.
  const wake = () => {
    restAt = performance.now() + 3600;
    start();
  };
  live.wake = wake;
  const resize = () => {
    const w = mount.clientWidth || 1;
    const h = mount.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the side coins fully visible even on narrow screens.
    camera.fov = Math.max(
      24,
      2 * THREE.MathUtils.radToDeg(Math.atan(3.06 / (9 * camera.aspect))),
    );
    camera.updateProjectionMatrix();
    wake();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(mount);
  resize();
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else stop();
    },
    { threshold: 0.05 },
  );
  io.observe(mount);
  mount.appendChild(canvas);

  return () => {
    stop();
    delete live.wake;
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener("webglcontextlost", fallback);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onLeave);
    trash.forEach((t) => t.dispose());
    renderer.dispose();
    canvas.remove();
  };
}
