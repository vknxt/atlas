"use client";
import { gsap, useGSAP, allowMotion, afterLogoReveal } from "./motion-core";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { useRef, type RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);
export { gsap, useGSAP, allowMotion, afterLogoReveal, ScrollTrigger };
type ElementRef = RefObject<HTMLElement | null>;

function animateSections(root: HTMLElement) {
  const media = gsap.matchMedia();
  media.add(allowMotion, () => {
    const enter = gsap.timeline({
      paused: true,
      defaults: {
        ease: "power3.out",
        duration: 0.65,
        clearProps: "transform,opacity",
      },
    });
    const text = root.querySelectorAll(
      "main > section:first-child :is(h1,h1 + p,.study-links,.help-search,.help-topics,.workflow, .walk-actions, .compare-action)",
    );
    const visual = root.querySelectorAll(
      "main > section:first-child :is(.preview-stage, .quiz, .answers, .coin-gallery, .coin-offer, .guide-paper)",
    );
    if (text.length)
      enter.from(text, { y: 17, opacity: 0.06, stagger: 0.065 }, 0);
    if (visual.length)
      enter.from(
        visual,
        { opacity: 0, y: 21, scale: 0.98, stagger: 0.075 },
        0.1,
      );
    const cancel = afterLogoReveal(() => enter.play());
    const finish = () => enter.progress(1);
    root.addEventListener("focusin", finish, { once: true });
    root.addEventListener("pointerdown", finish, { once: true });
    const waves = root.querySelectorAll(".voice-wave i");
    if (waves.length)
      gsap.from(waves, {
        scaleY: 0.1,
        duration: 0.6,
        stagger: 0.008,
        ease: "back.out(1.4)",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".voice-player",
          start: "top 85%",
          once: true,
        },
      });
    for (const selector of [
      ".voice-tracks button",
      ".references .sourceitem",
      ".people figure",
    ]) {
      const items = root.querySelectorAll(selector);
      if (items.length)
        gsap.from(items, {
          y: 16,
          opacity: 0.2,
          duration: 0.58,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: items[0], start: "top 94%", once: true },
        });
    }
    const photos = root.querySelectorAll(".course img");
    if (photos.length)
      gsap.from(photos, {
        scale: 1.1,
        duration: 1.2,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: ".academy", start: "top 77%", once: true },
      });
    return () => {
      cancel?.();
      root.removeEventListener("focusin", finish);
      root.removeEventListener("pointerdown", finish);
    };
  });
  return () => media.revert();
}

export function useLandingMotion(root: ElementRef, isHome: boolean) {
  useGSAP(
    () => {
      if (!root.current) return;
      const home = root.current;
      if (!isHome) return animateSections(home);
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const entrance = gsap.timeline({
          paused: true,
          defaults: {
            duration: 0.62,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        });
        entrance
          .fromTo(
            ".fld-opening",
            { clipPath: "inset(0% 0% 96% 0% round 32px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 32px)",
              duration: 0.86,
              ease: "power3.inOut",
              clearProps: "clipPath",
            },
            0,
          )
          .from(".topbar", { opacity: 0, y: -10, duration: 0.42 }, 0.25)
          .from(".home-offer", { opacity: 0, y: 10, duration: 0.48 }, 0.33)
          .fromTo(
            ".home-title-line",
            { opacity: 0, y: 20, clipPath: "inset(80% -0.24em -0.3em)" },
            {
              opacity: 1,
              y: 0,
              clipPath: "inset(-0.3em -0.24em -0.3em)",
              stagger: 0.1,
              duration: 0.7,
              clearProps: "transform,opacity,clipPath",
            },
            0.4,
          )
          .from(
            ".hero__lead, .audiences, .hero .askbox, .home-actions, .fld-scroll",
            {
              opacity: 0,
              y: 13,
              stagger: 0.07,
            },
            0.62,
          )
          .from(
            ".hero__window",
            { opacity: 0, y: 32, scale: 0.975, duration: 0.8 },
            0.8,
          );

        const start = afterLogoReveal(() => {
          if (window.scrollY > window.innerHeight / 2) {
            entrance.progress(1);
          } else if (entrance.progress() < 1) {
            entrance.play();
          }
        });
        const revealNow = () => entrance.progress(1);
        home.addEventListener("focusin", revealNow, { once: true });
        home.addEventListener("pointerdown", revealNow, { once: true });
        return () => {
          start?.();
          home.removeEventListener("focusin", revealNow);
          home.removeEventListener("pointerdown", revealNow);
        };
      });

      media.add(`${allowMotion} and (min-width: 961px)`, () => {
        gsap.from(".writing .manuscript", {
          y: 28,
          scale: 0.99,
          duration: 0.82,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: ".writing", start: "top 70%", once: true },
        });
        gsap.from(".resources .workitem", {
          y: 30,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".resources .trio",
            start: "top 93%",
            once: true,
          },
        });
        gsap.fromTo(
          ".resources .scene img",
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: ".resources .trio",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.45,
            },
          },
        );
      });

      return () => media.revert();
    },
    { scope: root, dependencies: [isHome], revertOnUpdate: true },
  );
}

export function useAudienceMotion(
  group: ElementRef,
  copy: ElementRef,
  mode: number,
) {
  const previousMode = useRef(mode);

  useGSAP(
    () => {
      const container = group.current;
      const indicator = container?.querySelector(".audience-highlight");
      const selected = container?.querySelector<HTMLButtonElement>(
        '[aria-pressed="true"]',
      );
      if (!indicator || !selected || !container) return;
      const previous =
        container.querySelectorAll("button")[previousMode.current];
      const changed = previousMode.current !== mode && !!previous;
      previousMode.current = mode;
      const media = gsap.matchMedia();
      const positionOf = (button: HTMLButtonElement) => ({
        x: button.offsetLeft,
        y: button.offsetTop,
        width: button.offsetWidth,
        height: button.offsetHeight,
      });

      media.add(
        { animated: allowMotion, reduced: "(prefers-reduced-motion: reduce)" },
        (context) => {
          container.dataset.indicator = "ready";
          if (context.conditions?.animated && changed) {
            gsap.fromTo(indicator, positionOf(previous), {
              ...positionOf(selected),
              duration: 0.42,
              ease: "power3.inOut",
            });
            if (copy.current) {
              gsap.from(copy.current.children, {
                opacity: 0.2,
                y: 10,
                duration: 0.42,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform,opacity",
              });
            }
          } else {
            gsap.set(indicator, positionOf(selected));
          }
          const resize = context.add("resizeAudience", () => {
            gsap.killTweensOf(indicator);
            gsap.set(indicator, positionOf(selected));
          }) as () => void;
          window.addEventListener("resize", resize);
          return () => window.removeEventListener("resize", resize);
        },
      );

      return () => {
        media.revert();
        delete container.dataset.indicator;
      };
    },
    { scope: group, dependencies: [mode], revertOnUpdate: true },
  );
}
