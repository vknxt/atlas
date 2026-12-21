const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const HEX = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, "0"),
);
const byte = (v: number) => HEX[v <= 0 ? 0 : v >= 255 ? 255 : v | 0];
const hexRGBA = (r: number, g: number, b: number, a: number) =>
  "#" + byte(r) + byte(g) + byte(b) + byte(Math.round(clamp01(a) * 255));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function bezierEase(x1: number, y1: number, x2: number, y2: number) {
  const bx = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  const N = 256;
  const lut = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 22; k++) {
      const m = (lo + hi) / 2;
      if (bx(m) < x) lo = m;
      else hi = m;
    }
    lut[i] = by((lo + hi) / 2);
  }
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const k = x * N;
    const i = k | 0;
    return lut[i] + (lut[i + 1] - lut[i]) * (k - i);
  };
}

const OPEN_EASE = bezierEase(0.03, 0.15, 0.7, 1);

const CLOSE_EASE = bezierEase(0.5, 0, 0.45, 0.86);

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Cell = {
  hx: number;
  hy: number;
  rf: number;
  r1: number;
  r2: number;
  r3: number;
  r4: number;
  dn: number;
  aa: number;
  ar: number;
  ag: number;
  ab: number;
  sr: number;
  sg: number;
  sb: number;
};

// Pixel Swarm adapted from the supplied component. The canvas only paints
// the transition. Text, focus and the selected value belong to the DOM.
export function animateSwarm(
  button: HTMLButtonElement,
  menu: HTMLDivElement,
  opening: boolean,
  finish: () => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const menuCv = document.createElement("canvas");
  const mctx = menuCv.getContext("2d", { willReadFrequently: true });
  if (reduced.matches || !ctx || !mctx) {
    const id = requestAnimationFrame(finish);
    return () => cancelAnimationFrame(id);
  }
  const rect = menu.getBoundingClientRect();
  const pill = button.getBoundingClientRect();
  const up = rect.top < pill.top;
  const ph = pill.height,
    my = up ? pill.bottom - rect.bottom : rect.top - pill.top;
  const Lm = { mw: menu.offsetWidth, mh: menu.offsetHeight };
  const cs = 4,
    u = 0.64,
    spread = 0.54,
    arc = 1.5;
  const { mw, mh } = Lm;
  const cxm = mw / 2,
    cy = ph / 2;
  const origin = pill.left - rect.left + pill.width / 2;
  const valueW = Math.max(30, pill.width - 46),
    valueX = origin - valueW / 2;
  const theme = getComputedStyle(menu);
  const color = parseInt(
    getComputedStyle(button).getPropertyValue("--swarm-color").trim().slice(1),
    16,
  );
  menuCv.width = mw;
  menuCv.height = mh;
  // Capture the menu's surface in its own coordinates, including its active row.
  if (up) {
    mctx.translate(0, mh);
    mctx.scale(1, -1);
  }
  mctx.beginPath();
  mctx.roundRect(0, 0, mw, mh, 19);
  mctx.clip();
  mctx.fillStyle = theme.backgroundColor;
  mctx.fillRect(0, 0, mw, mh);
  for (const row of menu.querySelectorAll<HTMLElement>("[role=option]")) {
    const style = getComputedStyle(row);
    const y = row.offsetTop - menu.scrollTop;
    mctx.fillStyle = style.backgroundColor;
    mctx.beginPath();
    mctx.roundRect(row.offsetLeft, y, row.offsetWidth, row.offsetHeight, 12);
    mctx.fill();
    mctx.fillStyle = style.getPropertyValue("--swarm-color");
    mctx.beginPath();
    mctx.arc(33, y + row.offsetHeight / 2, 10, 0, 2 * Math.PI);
    mctx.fill();
    mctx.fillStyle = style.color;
    mctx.font = "600 14px " + style.fontFamily;
    mctx.fillText(row.querySelector("strong")?.textContent ?? "", 58, y + 23);
  }
  const cssH = Math.ceil(my + mh + 8);
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.ceil((mw + 48) * scale);
  canvas.height = Math.ceil(cssH * scale);
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    pointerEvents: "none",
    left: "-24px",
    width: mw + 48 + "px",
    height: cssH + "px",
    ...(up ? { top: "-8px", transform: "scaleY(-1)" } : { bottom: "-8px" }),
  });
  menu.parentElement!.appendChild(canvas);
  ctx.setTransform(scale, 0, 0, scale, 24 * scale, 0);
  // Let particles emerge behind the trigger without obscuring its text.
  ctx.beginPath();
  ctx.rect(-24, 0, mw + 48, cssH);
  ctx.roundRect(pill.left - rect.left, 0, pill.width, ph, ph / 2);
  ctx.clip("evenodd");
  const cols = Math.max(1, Math.round(Lm.mw / cs));
  const rows = Math.max(1, Math.round(Lm.mh / cs));
  const csx = Lm.mw / cols;
  const csy = Lm.mh / rows;
  const MW = menuCv.width;
  const MH = menuCv.height;
  let data: Uint8ClampedArray;
  try {
    data = mctx.getImageData(0, 0, MW, MH).data;
  } catch {
    data = new Uint8ClampedArray(MW * MH * 4);
  }
  const rand = mulberry32(7919);
  const sh = 0.3;
  const dens = 0.51;
  const [vr, vg, vb] = [color >> 16, (color >> 8) & 255, color & 255];
  const cells: Cell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hx = c * csx;
      const hy = r * csy;
      const cw = csx;
      const ch = csy;
      let sr = 0,
        sg = 0,
        sb = 0,
        sa = 0;
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 4; i++) {
          const px = Math.min(MW - 1, Math.floor(hx + ((i + 0.5) * cw) / 4));
          const py = Math.min(MH - 1, Math.floor(hy + ((j + 0.5) * ch) / 4));
          const o = (py * MW + px) * 4;
          const al = data[o + 3];
          sr += data[o] * al;
          sg += data[o + 1] * al;
          sb += data[o + 2] * al;
          sa += al;
        }
      }
      const cf = (c + 0.5) / cols;
      const rf = (r + 0.5) / rows;
      const s = Math.max(
        -1,
        Math.min(1, (rand() - 0.5) * 2 * sh + (0.5 - cf) * sh * 0.6),
      );
      const to = s > 0 ? 255 : 0;
      const k = Math.abs(s);
      cells.push({
        hx,
        hy,
        rf,
        r1: rand(),
        r2: rand(),
        r3: rand(),
        r4: rand(),
        dn: rand() < dens ? 1 : 0.35,
        aa: sa / (16 * 255),
        ar: sa > 0 ? sr / sa : 0,
        ag: sa > 0 ? sg / sa : 0,
        ab: sa > 0 ? sb / sa : 0,
        sr: vr + (to - vr) * k,
        sg: vg + (to - vg) * k,
        sb: vb + (to - vb) * k,
      });
    }
  }

  const gx = csx,
    gy = csy;
  const duration = opening ? 390 : 300;
  const start = performance.now();
  let raf = 0;
  const paint = (now: number) => {
    const t = clamp01((now - start) / duration);
    const appear = opening ? smooth(0, 0.14, t) : 1;
    const opacity = opening ? smooth(0.52, 0.97, t) : 1 - smooth(0, 0.36, t);
    menu.style.opacity = String(opacity);
    ctx.clearRect(-24, 0, mw + 48, cssH);
    ctx.globalAlpha = 1 - opacity;
    for (const c of cells) {
      if (c.aa < 0.2) continue;
      const delay = (opening ? c.rf : 1 - c.rf) * 0.35 + c.r1 * 0.1;
      const p = clamp01((t - delay) / 0.55);
      if (!opening && p >= 1) continue;
      const hxA = c.hx,
        hyA = my + c.hy;
      let x: number, y: number, r: number, g: number, b: number, a: number;
      let s = 1;
      if (opening) {
        const e = OPEN_EASE(p);
        const sx =
          origin +
          (hxA + gx / 2 - cxm) * spread +
          (c.r3 - 0.5) * 16 * u -
          gx / 2;
        const sy = cy + c.r2 * ph * 0.95;
        const side =
          Math.max(-1, Math.min(1, (hxA + gx / 2 - cxm) / (mw / 2))) *
          c.r4 *
          12 *
          u;
        x = sx + (hxA - sx) * e + side * Math.sin(Math.PI * e);
        y = sy + (hyA - sy) * e;
        const k = smooth(0.55, 1, p);
        r = lerp(c.sr, c.ar, k);
        g = lerp(c.sg, c.ag, k);
        b = lerp(c.sb, c.ab, k);
        a = lerp(c.dn, c.aa, k) * appear;
      } else {
        const e = CLOSE_EASE(p);
        const tx =
          valueX +
          ((c.hx + gx / 2) / mw) * valueW -
          gx / 2 +
          (c.r3 - 0.5) * 8 * u;
        const ty = cy + (c.r2 - 0.5) * ph * 0.4 - gy / 2;
        const qx = lerp(hxA, tx, 0.55) + (c.r3 - 0.5) * 40 * u;
        const qy = Math.max(0, ph - ph * arc * (0.2 + 0.8 * c.r4));
        const m = 1 - e;
        x = m * m * hxA + 2 * e * m * qx + e * e * tx;
        y = m * m * hyA + 2 * e * m * qy + e * e * ty;
        const k = smooth(0, 0.2, p);
        r = lerp(c.ar, c.sr, k);
        g = lerp(c.ag, c.sg, k);
        b = lerp(c.ab, c.sb, k);
        a = lerp(c.aa, c.dn, k);
        const fade = 1 - smooth(0.72, 1, p);
        s = 0.3 + 0.7 * fade;
        a *= fade;
      }
      x = Math.round(x / gx) * gx;
      y = my + Math.round((y - my) / gy) * gy;
      const w = Math.max(1, gx * s);
      const h = Math.max(1, gy * s);
      const x0 = Math.round(x + (gx - w) / 2);
      const y0 = Math.round(y + (gy - h) / 2);
      ctx.fillStyle = hexRGBA(r, g, b, a);
      ctx.fillRect(
        x0,
        y0,
        Math.round(x + (gx + w) / 2) - x0,
        Math.round(y + (gy + h) / 2) - y0,
      );
    }
    if (t < 1) raf = requestAnimationFrame(paint);
    else finish();
  };
  paint(start);
  const stop = () => {
    cancelAnimationFrame(raf);
    finish();
  };
  reduced.addEventListener("change", stop);
  return () => {
    cancelAnimationFrame(raf);
    reduced.removeEventListener("change", stop);
    canvas.remove();
    menu.style.removeProperty("opacity");
  };
}
