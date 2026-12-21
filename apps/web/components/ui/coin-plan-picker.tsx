"use client";

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  type KeyboardEvent,
} from "react";
import {
  Check,
  Minus,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Star,
} from "lucide-react";
import { markPath } from "@/lib/atlas-mark";
import type { SceneLive } from "./coin-scene";
import "./coin-plan-picker.css";

export interface CoinMetal {
  /** Polished outer ring */
  rim: string;
  /** Satin inner face */
  face: string;
  /** Raised emblem */
  emblem: string;
  /** Neon glow behind the coin */
  glow: string;
}

export type CoinMetalName = "bronze" | "silver" | "gold";

export const COIN_METALS: Record<CoinMetalName, CoinMetal> = {
  bronze: {
    rim: "#d9946c",
    face: "#70402b",
    emblem: "#f8d9c5",
    glow: "#ff8a4c",
  },
  silver: {
    rim: "#f0f3f7",
    face: "#868d98",
    emblem: "#ffffff",
    glow: "#9dbdff",
  },
  gold: { rim: "#f4d27a", face: "#8f6a1e", emblem: "#fff4cf", glow: "#ffc940" },
};

export interface CoinPlan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  metal: CoinMetalName;
  badge?: string;
  exclusion?: string;
  href?: string;
}

const priceOf = (plan: CoinPlan) =>
  plan.price.toLocaleString("pt-BR", {
    minimumFractionDigits: plan.price ? 2 : 0,
  });

export function CoinPlanPicker({
  plans,
  register,
}: {
  plans: CoinPlan[];
  register: () => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const [active, select] = useState(() =>
    Math.max(
      0,
      plans.findIndex((p) => p.badge),
    ),
  );
  const [ready, setReady] = useState(false);
  const metals = useMemo(() => plans.map((p) => COIN_METALS[p.metal]), [plans]);
  const live = useRef<SceneLive>({
    active,
    pick: select,
    step: (dir) => select((i) => (i + dir + plans.length) % plans.length),
  });
  const plan = plans[active];

  useEffect(() => {
    live.current.active = active;
    live.current.wake?.();
  }, [active]);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const state = live.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let cleanup: (() => void) | undefined;
    function fallback() {
      cleanup?.();
      cleanup = undefined;
      setReady(false);
    }
    async function load() {
      if (motion.matches) return fallback();
      try {
        const { createScene } = await import("./coin-scene");
        if (disposed || motion.matches || cleanup || !el) return;
        cleanup = createScene(el, metals, markPath, state, fallback);
        setReady(true);
      } catch {
        if (!disposed) fallback();
      }
    }
    void load();
    motion.addEventListener("change", load);
    return () => {
      disposed = true;
      motion.removeEventListener("change", load);
      cleanup?.();
    };
  }, [metals]);

  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const offsets: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      Home: -active,
      End: plans.length - 1 - active,
    };
    const dir = offsets[e.key];
    if (dir === undefined) return;
    e.preventDefault();
    const next = (active + dir + plans.length) % plans.length;
    select(next);
    e.currentTarget
      .querySelectorAll<HTMLButtonElement>("[role=radio]")
      [next]?.focus();
  };

  return (
    <div className="coin-picker" data-plan={plan.id}>
      <div className="coin-gallery">
        <div className="coin-stage">
          {metals.map((metal, i) => (
            <div
              className="cpp-glow"
              key={plans[i].id}
              style={{
                opacity: active === i ? 1 : 0,
                background: `radial-gradient(closest-side, ${metal.glow}66, ${metal.glow}22 60%, transparent)`,
              }}
            />
          ))}
          <div className="coin-canvas" ref={mount} aria-hidden="true" />
          {!ready && (
            <div className="coin-stills">
              {[-1, 0, 1].map((offset) => {
                const i = (active + offset + plans.length) % plans.length;
                const { face, rim, emblem } = metals[i];
                return (
                  <button
                    key={plans[i].id}
                    tabIndex={-1}
                    type="button"
                    aria-label={"Mostrar plano " + plans[i].name}
                    aria-pressed={active === i}
                    onClick={() => select(i)}
                    style={{
                      background: `conic-gradient(from 20deg,${rim}, white, ${face}, ${rim}, white, ${face}, ${rim})`,
                      color: emblem,
                    }}
                  >
                    <span
                      style={{
                        background: `linear-gradient(145deg,${rim},${face} 63%,${rim})`,
                      }}
                    >
                      <svg viewBox="0 0 40 40" fill="currentColor">
                        <path d={markPath} />
                      </svg>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div
          role="radiogroup"
          aria-label="Escolha seu plano"
          className="coin-options"
          onKeyDown={onKeys}
        >
          <span
            className="coin-slider"
            style={{ transform: `translateX(${100 * active}%)` }}
          />
          {plans.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={i === active}
              aria-label={p.name}
              aria-describedby={"price-" + p.id}
              tabIndex={i === active ? 0 : -1}
              onClick={() => select(i)}
            >
              <span>
                <i
                  style={{
                    background: `linear-gradient(135deg, #fff, ${metals[i].rim} 42%, ${metals[i].face})`,
                  }}
                />
                {p.name}
              </span>
              <small id={"price-" + p.id}>R$ {priceOf(p)}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="coin-offer">
        <div aria-live="polite" aria-atomic="true">
          <div className="coin-heading cpp-rise" key={plan.id}>
            <h2>{plan.name}</h2>
            {plan.badge && (
              <span className="cpp-pop">
                <Star fill="currentColor" />
                {plan.badge}
              </span>
            )}
          </div>
          <p className="cpp-rise" key={plan.id + "-desc"}>
            {plan.description}
          </p>
          <div className="coin-price cpp-rise" key={plan.id + "-price"}>
            R$ <strong>{priceOf(plan)}</strong>{" "}
            {plan.price > 0 && <small>/ mês</small>}
          </div>
        </div>
        <ul key={plan.id + "-features"}>
          {plan.features.map((label, i) => (
            <li
              key={label}
              className="cpp-rise"
              style={{ animationDelay: `${60 + i * 45}ms` }}
            >
              <Check aria-hidden="true" />
              {label}
            </li>
          ))}
          {plan.exclusion && (
            <li className="cpp-rise excluded">
              <Minus aria-hidden="true" />
              {plan.exclusion}
            </li>
          )}
        </ul>
        {plan.href ? (
          <a className="cta" href={plan.href} target="_blank" rel="noreferrer">
            Ver {plan.name} <ArrowUpRight />
          </a>
        ) : (
          <button type="button" className="cta" onClick={register}>
            Começar grátis <ArrowRight />
          </button>
        )}
        <small className="coin-note">
          <ShieldCheck />
          {plan.href
            ? "Pix, boleto ou cartão via Asaas"
            : "Sem cartão de crédito"}
        </small>
      </div>
    </div>
  );
}
