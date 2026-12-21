import { useRef } from "react";
import { gsap, useGSAP, allowMotion } from "./motion-core";
import { Flip } from "gsap/dist/Flip";

gsap.registerPlugin(Flip);

export function useEditorMotion(
  reading: boolean,
  focus: boolean,
  saved: boolean,
  finding: boolean,
) {
  const editor = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const previous = useRef<ReturnType<typeof Flip.getState> | null>(null);
  function capture() {
    if (editor.current && matchMedia(allowMotion).matches)
      previous.current = Flip.getState(editor.current);
  }
  useGSAP(
    () => {
      const wrap = grid.current;
      if (!wrap || !matchMedia(allowMotion).matches) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(wrap.children, {
          y: 16,
          opacity: 0,
          stagger: 0.065,
          duration: 0.42,
        })
        .from(
          wrap.querySelectorAll(".formats button, .review-modes button"),
          { opacity: 0, y: 4, stagger: 0.028, duration: 0.26 },
          0.14,
        );
    },
    { scope: grid },
  );
  useGSAP(
    () => {
      const state = previous.current;
      previous.current = null;
      if (!state || !editor.current || !matchMedia(allowMotion).matches) return;
      Flip.from(state, { duration: 0.48, ease: "power3.inOut", scale: true });
      const sources = grid.current?.querySelector(".sources-pane");
      if (!focus && sources)
        gsap.from(sources, {
          opacity: 0,
          x: -12,
          duration: 0.36,
          delay: 0.15,
          ease: "power3.out",
        });
    },
    { dependencies: [focus], scope: grid, revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (!matchMedia(allowMotion).matches) return;
      gsap.from(reading ? ".paper-view" : ".manuscript", {
        opacity: 0.4,
        y: reading ? 9 : -6,
        duration: 0.32,
        ease: "power3.out",
      });
      if (reading)
        gsap.from(".paper-view h2, .paper-view h3", {
          x: -8,
          opacity: 0,
          duration: 0.34,
          stagger: { amount: 0.15 },
        });
    },
    { scope: editor, dependencies: [reading], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (finding && matchMedia(allowMotion).matches)
        gsap.from(".review-find", {
          opacity: 0,
          y: -6,
          duration: 0.25,
          ease: "power3.out",
        });
    },
    { scope: editor, dependencies: [finding], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (saved && matchMedia(allowMotion).matches)
        gsap.from(".save-review svg", {
          rotation: -24,
          scale: 0.45,
          duration: 0.34,
          ease: "back.out(2)",
        });
    },
    { scope: editor, dependencies: [saved], revertOnUpdate: true },
  );
  return { grid, editor, capture };
}
