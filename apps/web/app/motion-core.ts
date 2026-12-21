"use client";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);
export { gsap, useGSAP };

export const allowMotion = "(prefers-reduced-motion: no-preference)";

export function afterLogoReveal(play: () => void) {
  const html = document.documentElement;
  if (!html.hasAttribute("data-atlas-intro")) {
    play();
    return;
  }

  const observer = new MutationObserver(() => {
    if (html.hasAttribute("data-atlas-intro")) return;
    observer.disconnect();
    play();
  });
  observer.observe(html, {
    attributes: true,
    attributeFilter: ["data-atlas-intro"],
  });
  return () => observer.disconnect();
}
