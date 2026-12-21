"use client";

import { memo, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { afterLogoReveal } from "@/app/motion-core";

type Phrase = string | { lead: string; accent: string };
type HeroProps = {
  phrases: readonly [Phrase, ...Phrase[]];
  interval?: number;
  paused?: boolean;
};

const rise = {
  active: { y: ["86%", "0%"], opacity: 1 },
  inactive: { y: "-86%", opacity: 0 },
};
const transition = {
  y: { type: "spring", stiffness: 105, damping: 20 },
  opacity: { duration: 0.26 },
} as const;

// Keep the original phrase as the accessible heading throughout the loop.
export const AnimatedHero = memo(function AnimatedHero({
  phrases,
  interval = 3000,
  paused = false,
}: HeroProps) {
  const root = useRef<HTMLSpanElement>(null);
  const visible = useInView(root, { amount: 0.5 });
  const [index, setIndex] = useState(0);
  const count = phrases.length;

  useEffect(() => {
    if (paused || !visible || count < 2) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const sync = () => {
      window.clearInterval(timer);
      if (motion.matches || document.hidden) return;
      timer = window.setInterval(
        () => setIndex((i) => (i + 1) % count),
        interval,
      );
    };
    const cancel = afterLogoReveal(() => {
      sync();
      document.addEventListener("visibilitychange", sync);
      motion.addEventListener("change", sync);
    });
    return () => {
      cancel?.();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [visible, count, interval, paused]);

  return (
    <span className="hero-phrases" ref={root}>
      {phrases.map((phrase, i) => (
        <motion.span
          key={typeof phrase === "string" ? phrase : phrase.lead}
          aria-hidden={i !== 0}
          data-active={i === index}
          initial={false}
          variants={rise}
          animate={i === index ? "active" : "inactive"}
          transition={transition}
        >
          {typeof phrase === "string" ? (
            phrase
          ) : (
            <>
              {phrase.lead} <em>{phrase.accent}</em>
            </>
          )}
        </motion.span>
      ))}
    </span>
  );
});
