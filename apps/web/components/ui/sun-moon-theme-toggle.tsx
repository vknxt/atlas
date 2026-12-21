"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

export type SunMoonTheme = "light" | "dark";

// Sun / Moon Theme Toggle by CCgather, controlled by the Atlas preference store.
type CelestialBody = { side: -1 | 1; spin: number };

const MOON: CelestialBody = { side: -1, spin: 25 };
const SUN: CelestialBody = { side: 1, spin: 120 };
const ARC_RADIUS = 115;
const QUARTER_TURN = Math.PI / 2;
const KEYFRAME_STEPS = 30;
const BODY_CLASS =
  "pointer-events-none absolute inset-0 flex items-center justify-center";
const SKY_CLASS = "pointer-events-none absolute inset-0 -z-10";
const NIGHT_SKY =
  "linear-gradient(180deg, #090f2a 0%, #16204b 60%, #2a2f66 100%)";
const DAY_SKY =
  "linear-gradient(180deg, #4ea8ff 0%, #9fd3ff 60%, #e3f3ff 100%)";
const STARS = [
  { x: 24, y: 22, r: 1.6, t: 2100 },
  { x: 66, y: 16, r: 1.2, t: 2600 },
  { x: 80, y: 42, r: 1.8, t: 1900 },
  { x: 38, y: 58, r: 1.1, t: 2900 },
  { x: 58, y: 74, r: 1.4, t: 2300 },
  { x: 14, y: 72, r: 1.2, t: 2500 },
];
const SKY_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";
// Both bodies ride one circle centered below the button, like a sky dome:
// angle 0 is the middle of the button, a quarter turn is past the lower corner.
function arcPoint(side: number, angle: number) {
  return {
    x: side * ARC_RADIUS * Math.sin(angle),
    y: ARC_RADIUS * (1 - Math.cos(angle)),
  };
}

function easeInCubic(t: number) {
  return t * t * t;
}

function easeOutBack(t: number) {
  const overshoot = 1.4;
  return 1 + (overshoot + 1) * (t - 1) ** 3 + overshoot * (t - 1) ** 2;
}

function settingKeyframes({ side, spin }: CelestialBody): Keyframe[] {
  return Array.from({ length: KEYFRAME_STEPS + 1 }, (_, i) => {
    const t = i / KEYFRAME_STEPS;
    const travelled = easeInCubic(t);
    const { x, y } = arcPoint(side, travelled * QUARTER_TURN);
    return {
      offset: t,
      transform: `translate(${x}%, ${y}%) rotate(${side * spin * travelled}deg)`,
      opacity: t < 0.55 ? 1 : (1 - t) / 0.45,
    };
  });
}

function risingKeyframes({ side, spin }: CelestialBody): Keyframe[] {
  return Array.from({ length: KEYFRAME_STEPS + 1 }, (_, i) => {
    const t = i / KEYFRAME_STEPS;
    const remaining = 1 - easeOutBack(t);
    const { x, y } = arcPoint(side, remaining * QUARTER_TURN);
    return {
      offset: t,
      transform: `translate(${x}%, ${y}%) rotate(${side * spin * remaining}deg) scale(${1 - 0.28 * remaining})`,
      opacity: Math.min(1, t / 0.3),
    };
  });
}

const KEYFRAMES = {
  moonSets: settingKeyframes(MOON),
  moonRises: risingKeyframes(MOON),
  sunSets: settingKeyframes(SUN),
  sunRises: risingKeyframes(SUN),
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function swapBodies(
  moon: HTMLElement | null,
  sun: HTMLElement | null,
  skies: { night: HTMLElement | null; day: HTMLElement | null },
  flight: { current: Animation[] },
  next: SunMoonTheme,
  duration: number,
) {
  // Toggling again mid-flight asks for the previous theme, which is exactly
  // the running swap played backwards from where it is now.
  if (flight.current.length > 0) {
    for (const animation of flight.current) animation.reverse();
    return;
  }
  if (
    !moon ||
    !sun ||
    typeof moon.animate !== "function" ||
    prefersReducedMotion()
  )
    return;
  const toLight = next === "light";
  const setting = (toLight ? moon : sun).animate(
    toLight ? KEYFRAMES.moonSets : KEYFRAMES.sunSets,
    {
      duration: duration * 0.65,
      endDelay: duration * 0.35,
      fill: "both",
    },
  );
  const rising = (toLight ? sun : moon).animate(
    toLight ? KEYFRAMES.sunRises : KEYFRAMES.moonRises,
    {
      duration: duration * 0.64,
      delay: duration * 0.36,
      fill: "both",
    },
  );
  const pair = [setting, rising];
  if (skies.night && skies.day) {
    const skyOptions = { duration, easing: SKY_EASING, fill: "both" as const };
    pair.push(
      skies.night.animate(
        [{ opacity: toLight ? 1 : 0 }, { opacity: toLight ? 0 : 1 }],
        skyOptions,
      ),
      skies.day.animate(
        [{ opacity: toLight ? 0 : 1 }, { opacity: toLight ? 1 : 0 }],
        skyOptions,
      ),
    );
  }
  flight.current = pair;
  Promise.all(pair.map((animation) => animation.finished)).then(
    () => {
      if (flight.current !== pair) return;
      flight.current = [];
      for (const animation of pair) animation.cancel();
    },
    (error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        throw error;
    },
  );
}

export function SunMoonThemeToggle({
  night,
  changeTheme,
  className = "",
  duration = 1740,
}: {
  night: boolean;
  changeTheme: () => void;
  className?: string;
  duration?: number;
}) {
  const theme: SunMoonTheme = night ? "dark" : "light";
  const label = night ? "Usar modo claro" : "Usar modo escuro";
  const moonRef = React.useRef<HTMLSpanElement>(null);
  const sunRef = React.useRef<HTMLSpanElement>(null);
  const nightRef = React.useRef<HTMLSpanElement>(null);
  const dayRef = React.useRef<HTMLSpanElement>(null);
  const flight = React.useRef<Animation[]>([]);
  const previous = React.useRef(theme);
  React.useLayoutEffect(() => {
    if (previous.current === theme) return;
    previous.current = theme;
    swapBodies(
      moonRef.current,
      sunRef.current,
      { night: nightRef.current, day: dayRef.current },
      flight,
      theme,
      duration,
    );
  }, [theme, duration]);
  React.useEffect(() => {
    const pending = flight;
    return () => {
      for (const animation of pending.current) animation.cancel();
    };
  }, []);

  const restingStyle = (
    body: CelestialBody,
    visible: boolean,
  ): React.CSSProperties => ({
    transform: visible
      ? "none"
      : `translate(${body.side * ARC_RADIUS}%, ${ARC_RADIUS}%)`,
    opacity: visible ? 1 : 0,
  });

  return (
    <button
      type="button"
      data-slot="theme-toggle"
      data-state={theme}
      aria-label={label}
      title={label}
      className={"atlas-theme " + className}
      onClick={changeTheme}
    >
      <span
        ref={nightRef}
        aria-hidden
        data-sky="night"
        className={SKY_CLASS}
        style={{ background: NIGHT_SKY, opacity: night ? 1 : 0 }}
      >
        {STARS.map((star, index) => (
          <span
            key={index}
            data-star
            className="absolute rounded-full bg-white"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.r * 2,
              height: star.r * 2,
              opacity: 0.6,
              animationDuration: star.t + "ms",
              animationDelay: -index * 530 + "ms",
            }}
          />
        ))}
      </span>
      <span
        ref={dayRef}
        aria-hidden
        data-sky="day"
        className={SKY_CLASS}
        style={{ background: DAY_SKY, opacity: night ? 0 : 1 }}
      />
      <span
        ref={moonRef}
        aria-hidden
        data-body="moon"
        className={BODY_CLASS}
        style={restingStyle(MOON, theme === "dark")}
      >
        <Moon className="size-1/2" fill="currentColor" />
      </span>
      <span
        ref={sunRef}
        aria-hidden
        data-body="sun"
        className={BODY_CLASS}
        style={restingStyle(SUN, theme === "light")}
      >
        <Sun className="size-1/2" />
      </span>
    </button>
  );
}

export default SunMoonThemeToggle;
