"use client";

/**
 * Meniscus — Liquid Bottom Navigation Bar, by Code and Chill.
 * https://codeandchill.store/components/meniscus?utm_source=21st&utm_medium=code
 * Adapted for Atlas links, tool dialogs and responsive labels.
 */
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import "./meniscus-liquid-tab-bar.css";

export type MeniscusItem = {
  label: string;
  shortLabel?: string;
  phoneLabel?: string;
  icon: ReactNode;
  accent: string;
  href?: string;
};

export type MeniscusTabBarProps = {
  items: MeniscusItem[];
  value?: number;
  defaultValue?: number;
  onChange?: (index: number) => void;
  theme?: "dark" | "light";
  stiffness?: number;
  liquid?: number;
  height?: number;
  ariaLabel?: string;
  className?: string;
};

const PALETTE = {
  light: { hi: "#ffffff", lo: "#f0f6ff", rimHi: 1, rimLo: 0.45 },
  dark: { hi: "#193654", lo: "#0a192f", rimHi: 0.52, rimLo: 0.06 },
};
type Geo = {
  W: number;
  H: number;
  R: number;
  RB: number;
  S: number;
  slots: number[];
  span: number;
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const reach = (s: number, rb: number) =>
  Math.sqrt(Math.max((s + rb) ** 2 - s ** 2, 1));
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function hexRgb(s: string) {
  const hex = s.trim().replace("#", "");
  const n = parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixRgb(a: number[], b: number[], t: number) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ");
}

// Two convex shoulders and the concave bowl share tangent points.
function socketPath({ W, H, R, RB }: Geo, bx: number, sL: number, sR: number) {
  function wing(s: number, side: number) {
    const sx = bx + side * reach(s, RB);
    return {
      sx,
      tx: sx + ((bx - sx) * s) / (s + RB),
      ty: s - (s * s) / (s + RB),
    };
  }
  const A = wing(sL, -1),
    B = wing(sR, 1);
  const n = (v: number) => v.toFixed(2);
  return [
    `M0 ${R}A${R} ${R} 0 0 1 ${R} 0`,
    `L${n(clamp(A.sx, R, W - R))} 0`,
    `A${n(sL)} ${n(sL)} 0 0 1 ${n(A.tx)} ${n(A.ty)}`,
    `A${RB} ${RB} 0 0 0 ${n(B.tx)} ${n(B.ty)}`,
    `A${n(sR)} ${n(sR)} 0 0 1 ${n(clamp(B.sx, R, W - R))} 0`,
    `L${W - R} 0A${R} ${R} 0 0 1 ${W} ${R}`,
    `L${W} ${H - R}A${R} ${R} 0 0 1 ${W - R} ${H}`,
    `L${R} ${H}A${R} ${R} 0 0 1 0 ${H - R}Z`,
  ].join("");
}

export default function MeniscusTabBar({
  items,
  value,
  defaultValue = 0,
  onChange,
  theme = "light",
  stiffness = 140,
  liquid = 1,
  height = 78,
  ariaLabel = "Seções",
  className = "",
}: MeniscusTabBarProps) {
  const pal = PALETTE[theme];
  const uid = useId().replace(/:/g, "");
  const [inner, setInner] = useState(defaultValue);
  const current = clamp(value ?? inner, 0, items.length - 1);
  const dockRef = useRef<HTMLDivElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const beadRef = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLElement | null)[]>([]);
  const geo = useRef<Geo>({
    W: 0,
    H: 0,
    R: 17,
    RB: 34,
    S: 12,
    slots: [],
    span: 80,
  });
  const sim = useRef({
    x: 0,
    v: 0,
    target: 0,
    dragging: false,
    tick: null as ((time: number, delta: number) => void) | null,
  });
  const drag = useRef({ pid: -1, startX: 0, suppress: false });
  const pending = useRef<number | undefined>(undefined);
  const active = useRef(current);
  const colors = useRef<number[][]>([]);
  const opts = useRef({ stiffness, liquid });

  const paint = useCallback(() => {
    const g = geo.current,
      s = sim.current,
      path = pathRef.current,
      bead = beadRef.current,
      dock = dockRef.current;
    if (!path || !bead || !dock || !g.slots.length) return;
    const q =
      clamp(s.v / 1100, -1, 1) * (s.dragging ? 0.5 : 1) * opts.current.liquid;
    const mag = Math.abs(q);
    const shoulder = (speed: number) =>
      clamp(g.S * (1 + 0.06 * mag + 0.4 * speed), g.S * 0.55, g.S * 2.1);
    path.setAttribute("d", socketPath(g, s.x, shoulder(q), shoulder(-q)));
    const sx = 1 + 0.06 * Math.min(mag, 1);
    bead.style.translate = `${s.x.toFixed(2)}px 0`;
    bead.style.scale = `${sx} ${1 / sx}`;
    let near = 0;
    g.slots.forEach((slot, i) => {
      const dx = Math.abs(s.x - slot);
      if (dx < Math.abs(s.x - g.slots[near])) near = i;
      tabs.current[i]?.style.setProperty(
        "--mn-t",
        smooth(clamp(1 - dx / (g.span * 0.55), 0, 1)).toFixed(3),
      );
    });
    const other = clamp(
      near + (s.x >= g.slots[near] ? 1 : -1),
      0,
      g.slots.length - 1,
    );
    const t = clamp(Math.abs(s.x - g.slots[near]) / g.span, 0, 1);
    const ac = colors.current;
    if (ac[near] && ac[other])
      dock.style.setProperty("--mn-glow", mixRgb(ac[near], ac[other], t));
    dock.dataset.nearest = String(near);
  }, []);

  const jumpTo = useCallback(
    (to: number, animate = true) => {
      if (!Number.isFinite(to)) return;
      const s = sim.current;
      s.target = to;
      if (!animate || reduced()) {
        if (s.tick) gsap.ticker.remove(s.tick);
        s.tick = null;
        s.x = to;
        s.v = 0;
        paint();
        return;
      }
      if (s.tick) return;
      // Integrate the spring in small steps using the GSAP clock.
      const tick = (_time: number, delta: number) => {
        let step = Math.min(delta / 1000, 1 / 30);
        const K = s.dragging ? 900 : opts.current.stiffness;
        const C = 2 * Math.sqrt(K);
        while (step > 0) {
          const h = Math.min(step, 1 / 240);
          s.v += (-K * (s.x - s.target) - C * s.v) * h;
          s.x += s.v * h;
          step -= h;
        }
        if (Math.abs(s.x - s.target) <= 0.05 && Math.abs(s.v) <= 0.6) {
          gsap.ticker.remove(tick);
          s.tick = null;
          s.x = s.target;
          s.v = 0;
        }
        paint();
      };
      s.tick = tick;
      gsap.ticker.add(tick);
    },
    [paint],
  );

  useLayoutEffect(() => {
    colors.current = items.map((it) => hexRgb(it.accent));
    opts.current = {
      stiffness: Math.max(1, stiffness),
      liquid: clamp(liquid, 0, 1.5),
    };
    active.current = current;
  }, [items, stiffness, liquid, current]);

  useLayoutEffect(() => {
    const dock = dockRef.current,
      row = slotsRef.current,
      s = sim.current;
    if (!dock || !row || !items.length) return;
    // The grid has equal columns and symmetric padding. Measure its content
    // box, even when the individual links are still laying out or animated.
    const ro = new ResizeObserver(([entry]) => {
      const { x: inset, width, height: H } = entry.contentRect;
      const W = width + 2 * inset;
      const span = width / items.length;
      if (!(span > 0 && W >= 40 && H >= 30)) return;
      const slots = items.map((_, i) => inset + (i + 0.5) * span);
      const R = Math.round(clamp(H * 0.25, 12, 20));
      const room = Math.min(slots[0], W - slots[slots.length - 1]) - R - 2;
      let D = Math.min(H * 0.68, span * 0.78);
      for (let i = 0; i < 3; i++) {
        const hw = reach(D * 0.22, D / 2 + 5);
        if (hw <= room) break;
        D *= room / hw;
      }
      D = Math.max(Math.round(D), 28);
      geo.current = { W, H, R, S: D * 0.22, RB: D / 2 + 5, slots, span };
      svgRef.current?.setAttribute("viewBox", `0 0 ${W} ${H}`);
      dock.style.setProperty("--mn-bead", D + "px");
      jumpTo(slots[active.current], false);
      dock.dataset.ready = "";
    });
    ro.observe(row);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => jumpTo(geo.current.slots[active.current], false);
    motion.addEventListener("change", settle);
    return () => {
      ro.disconnect();
      motion.removeEventListener("change", settle);
      if (s.tick) gsap.ticker.remove(s.tick);
      s.tick = null;
      window.clearTimeout(pending.current);
    };
  }, [items, jumpTo]);

  useLayoutEffect(() => {
    const slot = geo.current.slots[current];
    if (slot !== undefined) jumpTo(slot);
  }, [current, jumpTo]);

  const aim = (index: number) => {
    if (!sim.current.dragging && pending.current === undefined)
      jumpTo(geo.current.slots[index]);
  };
  const restore = () => aim(current);

  function keys(e: KeyboardEvent) {
    const focus = tabs.current.findIndex((t) => t === e.target);
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      Home: -focus,
      End: items.length - 1 - focus,
    };
    if (!Object.hasOwn(steps, e.key)) return;
    e.preventDefault();
    const i = (focus + steps[e.key] + items.length) % items.length;
    tabs.current[i]?.focus();
    if (!items.some((it) => it.href)) select(i);
  }

  function select(index: number) {
    if (value === undefined) setInner(index);
    jumpTo(geo.current.slots[index]);
    onChange?.(index);
  }

  function click(e: MouseEvent, index: number) {
    if (drag.current.suppress && e.detail !== 0) {
      e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    window.clearTimeout(pending.current);
    pending.current = undefined;
    const href = items[index].href;
    if (href && e.currentTarget.getAttribute("aria-current") === "page") {
      e.preventDefault();
      select(index);
      return;
    }
    select(index);
    // Give a direct tap the same visible feedback as a mouse hover.
    if (
      href &&
      !reduced() &&
      Math.abs(sim.current.x - sim.current.target) > 6
    ) {
      e.preventDefault();
      pending.current = window.setTimeout(() => {
        pending.current = undefined;
        window.location.assign(href);
      }, 210);
    }
  }

  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    drag.current = { pid: e.pointerId, startX: e.clientX, suppress: false };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current,
      s = sim.current,
      g = geo.current;
    if (e.pointerId !== d.pid || !g.slots.length) return;
    if (!s.dragging && Math.abs(e.clientX - d.startX) < 7) return;
    if (!s.dragging) {
      s.dragging = true;
      d.suppress = true;
      e.currentTarget.dataset.dragging = "";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    e.preventDefault();
    jumpTo(
      clamp(
        e.clientX - e.currentTarget.getBoundingClientRect().left,
        g.slots[0],
        g.slots[g.slots.length - 1],
      ),
    );
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current,
      s = sim.current;
    if (d.pid !== e.pointerId) return;
    d.pid = -1;
    if (!s.dragging) return;
    s.dragging = false;
    delete e.currentTarget.dataset.dragging;
    if (e.type !== "pointerup") {
      restore();
      return;
    }
    const slots = geo.current.slots;
    const near = slots.reduce(
      (best, x, i) =>
        Math.abs(s.target - x) < Math.abs(s.target - slots[best]) ? i : best,
      0,
    );
    const item = items[near];
    select(near);
    if (item.href && near !== current) window.location.assign(item.href);
  }

  if (!items.length) return null;
  const links = items.some((it) => it.href);
  return (
    <div
      ref={dockRef}
      data-theme={theme}
      className={`mn-dock relative w-full select-none ${className}`}
      style={{ height: "var(--mn-height, " + height + "px)" }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={(event) => {
        // A touch first belongs to the icon. Its lost capture bubbles when
        // the dock takes over the drag, before the finger actually lifts.
        if (event.target === event.currentTarget) release(event);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          if (!sim.current.dragging) drag.current.pid = -1;
          restore();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) restore();
      }}
    >
      <span className="mn-shadow" aria-hidden="true" />
      <svg
        ref={svgRef}
        className="mn-surface"
        aria-hidden="true"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id={"mn-plate-" + uid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.hi} />
            <stop offset="1" stopColor={pal.lo} />
          </linearGradient>
          <linearGradient id={"mn-rim-" + uid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity={pal.rimHi} />
            <stop offset="1" stopColor="white" stopOpacity={pal.rimLo} />
          </linearGradient>
        </defs>
        <path
          ref={pathRef}
          fill={`url(#mn-plate-${uid})`}
          stroke={`url(#mn-rim-${uid})`}
          strokeWidth={1}
        />
      </svg>
      <span className="mn-bead" ref={beadRef} aria-hidden="true" />
      <div
        ref={slotsRef}
        className="mn-slots"
        role={links ? "group" : "tablist"}
        aria-label={ariaLabel}
        onKeyDown={keys}
      >
        {items.map((item, i) => {
          const shared = {
            ref: (el: HTMLElement | null) => {
              tabs.current[i] = el;
            },
            className: "mn-tab",
            "aria-label": item.label,
            onPointerEnter: (e: PointerEvent) => {
              if (e.pointerType === "mouse" && drag.current.pid < 0) aim(i);
            },
            onFocus: (e: React.FocusEvent<HTMLElement>) => {
              if (e.currentTarget.matches(":focus-visible")) aim(i);
            },
            onClick: (e: MouseEvent) => click(e, i),
            children: (
              <>
                <span className="mn-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="mn-label" aria-hidden="true">
                  <span>{item.label}</span>
                  {item.phoneLabel && (
                    <span className="mn-phone">{item.phoneLabel}</span>
                  )}
                  {item.shortLabel && (
                    <span className="mn-short">{item.shortLabel}</span>
                  )}
                </span>
              </>
            ),
          };
          return item.href ? (
            <a
              key={item.label}
              {...shared}
              href={item.href}
              draggable={false}
              aria-current={i === current ? "page" : undefined}
            />
          ) : (
            <button
              type="button"
              key={item.label}
              {...shared}
              aria-haspopup={links ? "dialog" : undefined}
              role={links ? undefined : "tab"}
              aria-selected={!links ? i === current : undefined}
              tabIndex={links || i === current ? 0 : -1}
            />
          );
        })}
      </div>
    </div>
  );
}
