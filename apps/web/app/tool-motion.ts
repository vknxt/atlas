"use client";

import { useRef } from "react";
import { allowMotion, gsap, useGSAP } from "./motion-core";

// Keep the actual forms mounted. During a handoff the outgoing view is inert
// and outside the layout, so drafts, file selection and focus stay in React.
export function useToolMotion(active: number) {
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef<number | null>(null);
  useGSAP(
    () => {
      const box = root.current!;
      const viewport = box.querySelector<HTMLElement>(".tool-viewport")!;
      const stack = box.querySelector<HTMLElement>(".tool-pages")!;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        let height = 0;
        let tween: gsap.core.Tween | undefined;
        const observer = new ResizeObserver(([event]) => {
          const next = event.contentRect.height;
          if (!next || Math.abs(next - height) < 1) return;
          if (height) {
            const start = tween?.isActive() ? viewport.offsetHeight : height;
            tween?.kill();
            tween = gsap.fromTo(
              viewport,
              { height: start },
              {
                height: next,
                clearProps: "height",
                duration: 0.36,
                ease: "power3.out",
              },
            );
          }
          height = next;
        });
        observer.observe(stack);
        return () => {
          observer.disconnect();
          tween?.kill();
          viewport.style.removeProperty("height");
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );

  useGSAP(
    () => {
      const box = root.current!;
      const prev = previous.current;
      previous.current = active;
      const pane = box.querySelector<HTMLElement>("[data-page]:not([hidden])")!;
      const old = box.querySelector<HTMLElement>('[data-page="' + prev + '"]');
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const direction = prev !== null && prev > active ? -1 : 1;
        const tl = gsap.timeline({
          defaults: { ease: "power3.out", duration: 0.36 },
        });
        if (old && old !== pane) {
          tl.set(old, {
            display: prev === -1 ? "grid" : "block",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            pointerEvents: "none",
          }).to(old, {
            x: -direction * 32,
            opacity: 0,
            duration: 0.19,
            ease: "power2.in",
            clearProps:
              "display,position,top,left,width,pointerEvents,transform,opacity",
          });
        }
        tl.from(
          pane,
          {
            x: prev !== null ? direction * 38 : 0,
            y: prev === null ? 14 : 0,
            opacity: 0,
            clearProps: "transform,opacity",
          },
          old && old !== pane ? 0.12 : 0,
        );
        if (active === -1) {
          const art = pane.querySelectorAll(".tool-icon");
          if (art.length)
            tl.from(
              art,
              {
                scale: 0.68,
                rotation: -12,
                y: 9,
                stagger: 0.045,
                duration: 0.51,
                ease: "back.out(1.65)",
                clearProps: "transform,opacity",
              },
              0.1,
            );
        }
        const stamp = box.closest("dialog")?.querySelector(".tool-stamp");
        if (stamp)
          tl.from(
            stamp,
            {
              rotation: -15,
              scale: 0.72,
              opacity: 0,
              clearProps: "transform,opacity",
            },
            0,
          );
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [active], revertOnUpdate: true },
  );
  return root;
}

export function useReveal<T extends HTMLElement = HTMLDivElement>(
  change: unknown,
) {
  const ref = useRef<T>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!change || !el) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        if (el.classList.contains("version-pair")) {
          gsap.from(el.querySelectorAll("textarea"), {
            x: (i) => (i ? -18 : 18),
            opacity: 0.45,
            duration: 0.35,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
        } else {
          gsap.from(el, {
            opacity: 0.4,
            y: 9,
            duration: 0.38,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [change], revertOnUpdate: true },
  );
  return ref;
}

export function useStudyMotion(index: number, visible: boolean, deck: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const card = ref.current;
      if (!card) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const faces = card.querySelectorAll<HTMLElement>(".study-face");
        if (visible) {
          gsap.fromTo(
            faces,
            { rotationY: (i) => (i ? 180 : 0) },
            {
              rotationY: (i) => (i ? 0 : -180),
              duration: 0.62,
              ease: "power2.inOut",
              clearProps: "transform",
            },
          );
        } else {
          gsap.from(card, {
            y: 13,
            rotation: -1.5,
            opacity: 0.22,
            duration: 0.45,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [index, visible, deck], revertOnUpdate: true },
  );
  return ref;
}
