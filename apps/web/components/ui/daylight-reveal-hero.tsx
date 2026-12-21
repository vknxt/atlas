"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, RotateCcw } from "lucide-react";
import "./daylight-reveal-hero.css";

const BARE = "/daylight/bare.webp";
const FLOWERING = "/daylight/flowering.webp";

const PLANTED: [number, number][] = [
  [0.2, 0.5],
  [0.29, 0.55],
  [0.38, 0.55],
  [0.47, 0.46],
  [0.56, 0.36],
  [0.65, 0.26],
  [0.76, 0.17],
];

const REST: [number, number] = [0.6, 0.35];

const disc = (r: string, x: string, y: string) =>
  `radial-gradient(circle var(${r}, 0px) at var(${x}, 60%) var(${y}, 35%), #000 0%, #000 30%, rgba(0,0,0,0.75) 50%, rgba(0,0,0,0.38) 68%, rgba(0,0,0,0.12) 85%, transparent 100%)`;
const REVEAL = [
  disc("--r", "--sx", "--sy"),
  disc("--r1", "--ax", "--ay"),
  disc("--r2", "--bx", "--by"),
].join(", ");

type Sprite = { src: string; w: number; h: number };
const BUTTERFLIES: Sprite[] = [
  { src: "/daylight/wing-1.webp", w: 240, h: 165 },
  { src: "/daylight/wing-2.webp", w: 240, h: 170 },
  { src: "/daylight/wing-3.webp", w: 240, h: 173 },
  { src: "/daylight/wing-4.webp", w: 225, h: 159 },
  { src: "/daylight/wing-5.webp", w: 240, h: 175 },
  { src: "/daylight/wing-6.webp", w: 222, h: 176 },
  { src: "/daylight/wing-7.webp", w: 229, h: 178 },
  { src: "/daylight/wing-8.webp", w: 240, h: 164 },
];
const BLOOMS: Sprite[] = [
  { src: "/daylight/bloom-1.webp", w: 187, h: 214 },
  { src: "/daylight/bloom-2.webp", w: 206, h: 227 },
  { src: "/daylight/bloom-3.webp", w: 149, h: 215 },
  { src: "/daylight/bloom-4.webp", w: 136, h: 213 },
  { src: "/daylight/bloom-5.webp", w: 163, h: 190 },
];

const MAX_FLIERS = 20;
const BURST = 7;
const BURST_BLOOMS = 3;
const FOCUS_BURST = 4;
const TRICKLE_EVERY = 560;
const GRAVITY = 230;
const FALL_MAX = 95;

type Flier = {
  bloom: boolean;
  el: HTMLSpanElement;
  halves: HTMLSpanElement[];
  x: number;
  y: number;
  vx: number;
  vy: number;
  drift: number;
  lift: number;
  born: number;
  life: number;
  wander: number;
  rate: number;
  wing: number;
  open: number;
  phase: number;
  rot: number;
  spin: number;
  glideUntil: number;
  nextGlide: number;
};

type Point = { x: number; y: number };
function plantedY(x: number) {
  if (x <= PLANTED[0][0]) return PLANTED[0][1];
  for (let i = 1; i < PLANTED.length; i++) {
    const [x1, y1] = PLANTED[i];
    if (x <= x1) {
      const [x0, y0] = PLANTED[i - 1];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return PLANTED[PLANTED.length - 1][1];
}

function Perched({
  sprite,
  tilt,
  rest,
  disabled,
}: {
  sprite: number;
  tilt: number;
  rest: number;
  disabled: boolean;
}) {
  const { src, w, h } = BUTTERFLIES[sprite];
  const [flight, setFlight] = useState<"resting" | "flying" | "away">(
    "resting",
  );
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const takeOff = () => {
    if (flight !== "resting") return;
    setFlight("flying");
    timer.current = window.setTimeout(() => {
      setFlight("away");
      timer.current = window.setTimeout(() => setFlight("resting"), 3200);
    }, 2200);
  };
  return (
    <button
      type="button"
      aria-label="Soltar borboleta"
      disabled={disabled || flight !== "resting"}
      data-flight={flight}
      data-slot="daylight-butterfly"
      onClick={takeOff}
      onPointerDown={(e) => e.stopPropagation()}
      className="dlr-bf dlr-perch"
      style={
        {
          width: "clamp(36px,8cqw,56px)",
          aspectRatio: `${w} / ${h}`,
          transform: "rotate(" + tilt + "deg)",
          "--rest": `${rest}s`,
          "--rest-delay": "0.5s",
        } as CSSProperties
      }
    >
      <span className="dlr-takeoff">
        <span className="dlr-wing-frame">
          <span
            className="dlr-half"
            style={{ backgroundImage: `url(${src})` }}
          />
          <span
            className="dlr-half"
            style={{ backgroundImage: `url(${src})` }}
          />
        </span>
      </span>
    </button>
  );
}

export type DaylightRevealHeroProps = {
  children: ReactNode;
  ctaLabel: string;
  onAdvance: () => void;
  stage: number;
  bareImage?: string;
  floweringImage?: string;
  revealRadius?: number;
};

export function DaylightRevealHero({
  children,
  ctaLabel,
  onAdvance,
  stage,
  bareImage = BARE,
  floweringImage = FLOWERING,
  revealRadius = 1.25,
}: DaylightRevealHeroProps) {
  const reduced = !!useReducedMotion();
  const section = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const flowering = useRef<HTMLImageElement>(null);

  const target = useRef<Point>({ x: REST[0], y: REST[1] });
  const main = useRef<Point>({ x: REST[0], y: REST[1] });
  const trailA = useRef<Point>({ x: REST[0], y: REST[1] });
  const trailB = useRef<Point>({ x: REST[0], y: REST[1] });
  const radius = useRef(0);
  const steering = useRef(false);
  const releaseAt = useRef(0);
  const start = useRef<number | null>(null);
  const loaded = useRef(false);
  useEffect(() => {
    loaded.current =
      !!flowering.current?.complete &&
      (flowering.current?.naturalWidth ?? 0) > 0;
    start.current = null;
  }, [floweringImage]);

  const view = useRef({ from: 0, to: 1, width: 0 });

  useEffect(() => {
    const box = picture.current;
    const host = section.current;
    if (!box || !host) return;
    const measure = () => {
      const width = box.offsetWidth;
      if (!width) return;
      const from = Math.max(0, -box.offsetLeft / width);
      const to = Math.min(1, (host.offsetWidth - box.offsetLeft) / width);
      view.current = { from, to, width: host.offsetWidth };
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(box);
    measure();
    if (flowering.current?.complete && flowering.current.naturalWidth > 0) {
      loaded.current = true;
    }
    return () => observer.disconnect();
  }, []);

  const inView = useInView(section, { amount: 0.01 });
  const elapsed = useRef(0);

  const playing = inView && !reduced;
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 30) return;
      elapsed.current += Math.min(now - last, 64);
      const t = elapsed.current;
      last = now;
      const el = flowering.current;
      const { from, to, width } = view.current;
      if (!el || !width) return;
      if (start.current === null) {
        if (!loaded.current) return;
        start.current = t;
      }

      if (
        steering.current &&
        releaseAt.current &&
        performance.now() > releaseAt.current
      ) {
        steering.current = false;
        releaseAt.current = 0;
      }

      const run = Math.max(0, Math.min(1, (t - start.current - 300) / 1300));
      const e = 1 - Math.pow(1 - run, 3);
      const full =
        Math.max(120, Math.min(330, width * 0.2)) *
        Math.max(0.25, Math.min(3, revealRadius));

      if (!steering.current) {
        const margin = (to - from) * 0.1;
        const lo = Math.max(PLANTED[0][0], from + margin);
        const hi = Math.min(PLANTED[PLANTED.length - 1][0], to - margin);
        const xi = lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t / 5600 + 1.1));
        const yi = plantedY(xi) + Math.sin(t / 2400) * 0.045;
        target.current.x = REST[0] + (xi - REST[0]) * e;
        target.current.y = REST[1] + (yi - REST[1]) * e;
      }
      const k = 0.15;
      const m = main.current;
      m.x += (target.current.x - m.x) * k;
      m.y += (target.current.y - m.y) * k;
      const a = trailA.current;
      a.x += (m.x - a.x) * 0.115;
      a.y += (m.y - a.y) * 0.115;
      const b = trailB.current;
      b.x += (a.x - b.x) * 0.1;
      b.y += (a.y - b.y) * 0.1;
      radius.current = full * e;

      const s = el.style;
      s.setProperty("--sx", `${(m.x * 100).toFixed(2)}%`);
      s.setProperty("--sy", `${(m.y * 100).toFixed(2)}%`);
      s.setProperty("--ax", `${(a.x * 100).toFixed(2)}%`);
      s.setProperty("--ay", `${(a.y * 100).toFixed(2)}%`);
      s.setProperty("--bx", `${(b.x * 100).toFixed(2)}%`);
      s.setProperty("--by", `${(b.y * 100).toFixed(2)}%`);
      s.setProperty("--r", `${radius.current.toFixed(1)}px`);
      s.setProperty("--r1", `${(radius.current * 0.68).toFixed(1)}px`);
      s.setProperty("--r2", `${(radius.current * 0.44).toFixed(1)}px`);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [playing, revealRadius, floweringImage]);
  const steer = (clientX: number, clientY: number, hold: number) => {
    const box = picture.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    steering.current = true;
    releaseAt.current = hold ? performance.now() + hold : 0;
    target.current.x = (clientX - r.left) / r.width;
    target.current.y = (clientY - r.top) / r.height;
  };

  const cta = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLSpanElement>(null);
  const fliers = useRef<Flier[]>([]);
  const loop = useRef(0);
  const lastFrame = useRef(0);
  const trickle = useRef<number | undefined>(undefined);
  const lastSprite = useRef(-1);
  useEffect(() => {
    if (!playing) return;
    for (const s of [...BUTTERFLIES, ...BLOOMS]) {
      const img = new window.Image();
      img.src = s.src;
    }
  }, [playing]);

  const fly = (now: number) => {
    const dt = Math.min(0.05, (now - lastFrame.current) / 1000);
    lastFrame.current = now;
    const alive: Flier[] = [];
    for (const f of fliers.current) {
      const age = (now - f.born) / 1000;
      if (age >= f.life) {
        f.el.remove();
        continue;
      }
      if (age < 0) {
        alive.push(f);
        continue;
      }
      const k = age / f.life;
      const fade =
        Math.min(1, age / 0.14) * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4);
      const appear = 1 - Math.pow(1 - Math.min(1, age / 0.32), 3);

      if (f.bloom) {
        f.vy += GRAVITY * dt;
        f.vx *= 1 - 1.2 * dt;
        f.vy *= 1 - 0.9 * dt;
        if (f.vy > FALL_MAX) f.vy += (FALL_MAX - f.vy) * Math.min(1, 5 * dt);
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.spin *= 1 - 0.5 * dt;
        f.rot += f.spin * dt;
        const sway = Math.sin(age * f.wander + f.phase) * 8 * Math.min(1, age);
        const turn = 0.72 + 0.28 * Math.cos(age * f.rate + f.phase);
        f.el.style.transform = `translate3d(${(f.x + sway).toFixed(1)}px, ${f.y.toFixed(1)}px, 0) rotate(${f.rot.toFixed(1)}deg) scale(${(0.6 + 0.4 * appear).toFixed(3)}) scaleX(${turn.toFixed(3)})`;
        f.el.style.opacity = fade.toFixed(3);
        alive.push(f);
        continue;
      }

      const gliding = now < f.glideUntil;
      if (!gliding && now > f.nextGlide) {
        f.glideUntil = now + 580 + Math.sin(f.phase + age) * 260;
        f.nextGlide = f.glideUntil + 1700 + Math.cos(f.phase + age) * 800;
      }

      const ease = Math.min(1, 1.5 * dt);
      f.vx += (f.drift - f.vx) * ease;
      f.vy += ((gliding ? 14 : -f.lift) - f.vy) * ease;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const sway =
        Math.sin(age * f.wander + f.phase) * 16 * Math.min(1, age * 1.4);
      const dip = gliding ? 0 : Math.sin(f.wing) * 2.5;

      const hx = f.vx + Math.cos(age * f.wander + f.phase) * 16 * f.wander;
      const heading = (Math.atan2(f.vy, hx) * 180) / Math.PI + 90;
      const aim = Math.max(-70, Math.min(70, ((heading + 540) % 360) - 180));
      f.rot += (aim - f.rot) * Math.min(1, 3 * dt);
      f.wing += f.rate * Math.PI * 2 * dt;
      const beat = gliding
        ? 0.94
        : 0.14 + 0.86 * Math.pow(0.5 + 0.5 * Math.cos(f.wing), 0.7);
      f.open += (beat - f.open) * Math.min(1, 30 * dt);
      const wing = `scaleX(${f.open.toFixed(3)})`;
      f.halves[0].style.transform = wing;
      f.halves[1].style.transform = wing;
      f.el.style.transform = `translate3d(${(f.x + sway).toFixed(1)}px, ${(f.y + dip).toFixed(1)}px, 0) rotate(${f.rot.toFixed(1)}deg) scale(${(0.55 + 0.45 * appear).toFixed(3)})`;
      f.el.style.opacity = fade.toFixed(3);
      alive.push(f);
    }
    fliers.current = alive;
    loop.current = alive.length ? requestAnimationFrame(fly) : 0;
  };

  const release = (butterflies: number, blooms: number) => {
    const layer = field.current;
    const button = cta.current;
    if (!playing || !layer || !button) return;

    const w = button.offsetWidth;
    const h = button.offsetHeight;
    const now = performance.now();
    const room =
      (button.offsetWidth < 94 ? 9 : MAX_FLIERS) - fliers.current.length;
    const kinds = [
      ...Array.from({ length: butterflies }, () => false),
      ...Array.from({ length: blooms }, () => true),
    ]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.max(0, room));
    kinds.forEach((bloom, i) => {
      const pool = bloom ? BLOOMS : BUTTERFLIES;
      let pick = Math.floor(Math.random() * pool.length);
      if (pick === lastSprite.current) pick = (pick + 1) % pool.length;
      lastSprite.current = pick;
      const sprite = pool[pick];
      const el = document.createElement("span");
      const halves: HTMLSpanElement[] = [];
      let width: number;
      let height: number;
      if (bloom) {
        height = 24 + Math.random() * 16;
        width = (height * sprite.w) / sprite.h;
        el.className = "dlr-bloom";
        el.style.backgroundImage = `url(${sprite.src})`;
      } else {
        width = 28 + Math.random() * 28;
        height = (width * sprite.h) / sprite.w;
        el.className = "dlr-bf dlr-flier";
        for (let j = 0; j < 2; j++) {
          const half = document.createElement("span");
          half.className = "dlr-half";
          half.style.backgroundImage = `url(${sprite.src})`;
          el.appendChild(half);
          halves.push(half);
        }
      }
      el.style.width = `${width.toFixed(1)}px`;
      el.style.height = `${height.toFixed(1)}px`;
      el.style.marginLeft = `${(-width / 2).toFixed(1)}px`;
      el.style.marginTop = `${(-height / 2).toFixed(1)}px`;

      const theta =
        -Math.PI *
        (bloom ? 0.42 + Math.random() * 0.5 : 0.4 + Math.random() * 0.55);
      const x = w / 2 + Math.cos(theta) * w * 0.24;
      const y = h / 2 + Math.sin(theta) * h * 0.24;
      const speed = bloom
        ? 170 + Math.random() * 110
        : 140 + Math.random() * 90;
      const rot = bloom ? Math.random() * 360 : (theta * 180) / Math.PI + 90;
      el.style.opacity = "0";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(0.55)`;
      layer.appendChild(el);
      fliers.current.push({
        bloom,
        el,
        halves,
        x,
        y,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed,
        drift: 16 - Math.random() * 96,
        lift: 24 + Math.random() * 56,
        born: now + i * (butterflies + blooms > 1 ? 85 : 0),
        life: bloom ? 2.2 + Math.random() * 0.7 : 3 + Math.random() * 1.2,
        wander: 1.8 + Math.random() * 1.8,
        rate: bloom ? 2.5 + Math.random() * 3 : 7 + Math.random() * 6,
        wing: Math.random() * Math.PI * 2,
        open: 1,
        phase: Math.random() * Math.PI * 2,
        rot,
        spin: (Math.random() - 0.5) * 160,
        glideUntil: 0,
        nextGlide: now + 500 + Math.random() * 1400,
      });
    });
    if (!loop.current && fliers.current.length) {
      lastFrame.current = now;
      loop.current = requestAnimationFrame(fly);
    }
  };

  const stopTrickle = () => {
    window.clearInterval(trickle.current);
    trickle.current = undefined;
  };
  const flutter = () => {
    if (!playing) return;
    release(BURST, BURST_BLOOMS);
    stopTrickle();
    trickle.current = window.setInterval(
      () => release(1, Math.random() < 0.4 ? 1 : 0),
      TRICKLE_EVERY,
    );
  };

  useEffect(
    () => () => {
      window.clearInterval(trickle.current);
      trickle.current = undefined;
      cancelAnimationFrame(loop.current);
      loop.current = 0;
      for (const f of fliers.current) f.el.remove();
      fliers.current = [];
    },
    [playing],
  );

  return (
    <div
      className="dlr-root preview-stage"
      data-step={stage}
      data-playing={playing}
      ref={section}
      onPointerMove={(e) => {
        if (!playing || e.pointerType === "touch") return;
        if ((e.target as Element).closest("[data-dlr-text], .dlr-perch"))
          return;
        steer(e.clientX, e.clientY, 0);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "touch") return;
        releaseAt.current = performance.now() + 1400;
      }}
      onTouchStart={(e) => {
        const p = e.touches[0];
        if (p) steer(p.clientX, p.clientY, 2600);
      }}
      onTouchMove={(e) => {
        const p = e.touches[0];
        if (p) steer(p.clientX, p.clientY, 2600);
      }}
    >
      <div ref={picture} className="dlr-picture" aria-hidden="true">
        <Image
          unoptimized
          priority
          src={bareImage}
          width={1400}
          height={785}
          alt=""
          draggable={false}
          className="dlr-photo dlr-bare"
        />
        <Image
          unoptimized
          priority
          src={floweringImage}
          width={1400}
          height={785}
          alt=""
          draggable={false}
          ref={flowering}
          onLoad={() => {
            loaded.current = true;
          }}
          className="dlr-photo dlr-flowers"
          style={{ maskImage: REVEAL, WebkitMaskImage: REVEAL }}
        />
      </div>
      {children}
      <div className="dlr-insects">
        <Perched sprite={0} tilt={-24} rest={3.5} disabled={!playing} />
        <Perched sprite={3} tilt={18} rest={4.3} disabled={!playing} />
      </div>
      <span className="dlr-action-wrap" data-dlr-text>
        <span ref={field} aria-hidden className="dlr-field" />
        <button
          ref={cta}
          type="button"
          data-slot="daylight-cta"
          aria-label={ctaLabel}
          className="dlr-cta"
          onClick={() => {
            release(4, 2);
            onAdvance();
          }}
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") flutter();
          }}
          onPointerLeave={stopTrickle}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible"))
              release(FOCUS_BURST, 2);
          }}
        >
          <span className="dlr-stone" aria-hidden>
            <span className="dlr-grain" />
          </span>
          {stage === 2 ? <RotateCcw /> : <ArrowRight />}
          <span>{stage === 2 ? "Rever" : ctaLabel}</span>
        </button>
      </span>
    </div>
  );
}
export default DaylightRevealHero;
