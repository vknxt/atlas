"use client";

import { useRef, type RefObject } from "react";
import { allowMotion, afterLogoReveal, gsap, useGSAP } from "./motion-core";

type Root = RefObject<HTMLDivElement | null>;

// Stagger the orbit strokes independently from the mark's page transition.
export function ChatMark() {
  return (
    <div className="chat-sky" aria-hidden="true">
      <svg viewBox="0 0 260 100" fill="none" className="chat-orbits">
        <g transform="rotate(-12 130 50)">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <ellipse
              key={i}
              pathLength="1"
              cx="130"
              cy="50"
              rx={110 - i * 7}
              ry={23 + i * 3}
              stroke="currentColor"
              strokeWidth={i === 2 ? 1.3 : 0.85}
              opacity={i === 2 ? 0.51 : 0.14 + i * 0.023}
            />
          ))}
          <circle cx="34" cy="50" r="3" fill="currentColor" />
          <circle cx="215" cy="36.5" r="2.5" fill="currentColor" />
        </g>
        {[
          [60, 30, 5],
          [201, 70, 6],
          [222, 60, 2.4],
          [86, 87, 2.2],
        ].map(([x, y, r]) => (
          <path
            key={x}
            fill="currentColor"
            transform={`translate(${x} ${y}) scale(${r / 8})`}
            d="M0 -9 Q1 -1 8 0 Q1 1 0 9 Q-1 1 -8 0 Q-1 -1 0 -9"
          />
        ))}
      </svg>
      <span className="chat-emblem">
        <span className="atlas-glyph" />
      </span>
    </div>
  );
}

export function useChatMotion(
  desk: Root,
  empty: boolean,
  mode: number,
  night: boolean,
) {
  const lastMode = useRef(mode);
  const lastTheme = useRef(night);

  useGSAP(
    () => {
      const root = desk.current;
      if (!root) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const lift = gsap
          .timeline({ paused: true })
          .fromTo(
            ".dock .submit",
            { scale: 1 },
            {
              scale: 1.09,
              duration: 0.2,
              ease: "power2.out",
              immediateRender: false,
            },
          )
          .to(".dock .submit", {
            scale: 1,
            duration: 0.34,
            ease: "power2.out",
            clearProps: "transform",
          });
        const onFocus = (event: FocusEvent) => {
          if (event.target instanceof HTMLTextAreaElement) lift.restart();
        };
        root.addEventListener("focusin", onFocus);
        return () => root.removeEventListener("focusin", onFocus);
      });
      return () => media.revert();
    },
    { scope: desk, dependencies: [empty], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const root = desk.current;
      if (!root || !empty) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power3.out", duration: 0.52 },
        });
        tl.from(
          ".welcome h1, .welcome p, .start-panel .dock",
          {
            opacity: 0,
            y: 17,
            stagger: 0.07,
            clearProps: "opacity,transform",
          },
          0.18,
        )
          .from(
            ".quick-tools button, .example-link",
            {
              opacity: 0,
              y: 14,
              stagger: 0.055,
              clearProps: "opacity,transform",
            },
            0.42,
          )
          .fromTo(
            ".chat-orbits ellipse",
            { strokeDasharray: "1 1", strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 1.28,
              stagger: 0.045,
              ease: "power2.inOut",
            },
            0.17,
          )
          .from(
            ".chat-orbits path, .chat-orbits circle",
            {
              opacity: 0,
              scale: 0,
              transformOrigin: "50% 50%",
              stagger: 0.09,
              ease: "back.out(1.5)",
            },
            0.7,
          );
        const stopWatching = afterLogoReveal(() => tl.play());
        const finish = () => tl.progress(1);
        root.addEventListener("pointerdown", finish, { once: true });
        root.addEventListener("keydown", finish, { once: true });
        return () => {
          stopWatching?.();
          root.removeEventListener("pointerdown", finish);
          root.removeEventListener("keydown", finish);
        };
      });
      return () => media.revert();
    },
    { scope: desk, dependencies: [empty], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (lastMode.current === mode) return;
      lastMode.current = mode;
      if (!empty) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        gsap.from(".welcome h1, .welcome p", {
          opacity: 0.2,
          y: 8,
          stagger: 0.04,
          duration: 0.38,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
        gsap.from(".tool-art", {
          rotate: -12,
          scale: 0.76,
          stagger: 0.065,
          duration: 0.46,
          ease: "back.out(1.55)",
          clearProps: "transform",
        });
      });
      return () => media.revert();
    },
    { scope: desk, dependencies: [empty, mode], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (lastTheme.current === night) return;
      lastTheme.current = night;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        if (desk.current?.querySelector(".chat-orbits"))
          gsap.from(".chat-orbits", {
            rotation: night ? -16 : 16,
            scale: 0.88,
            opacity: 0.28,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
      });
      return () => media.revert();
    },
    { scope: desk, dependencies: [night], revertOnUpdate: true },
  );
}

// A streamed reply updates its text often. Animate once per new turn.
export function useTurnMotion(
  panel: Root,
  count: number,
  id: string | undefined,
  example: boolean,
  mode: number,
) {
  useGSAP(
    () => {
      const feed = panel.current;
      if (!feed || !count) return;
      const entries = Array.from(feed.querySelectorAll(".chat-turn"));
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const tl = gsap.timeline({
          defaults: {
            duration: 0.42,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
        });
        tl.from(example ? entries : entries.slice(-1), {
          y: 12,
          opacity: 0.15,
          stagger: 0.14,
        });
        if (example) {
          tl.from(
            ".chat-sources a, .replyactions button",
            { y: 7, opacity: 0, stagger: 0.045 },
            0.34,
          );
        }
      });
      return () => media.revert();
    },
    {
      scope: panel,
      dependencies: [count, id, example, mode],
      revertOnUpdate: true,
    },
  );
}
