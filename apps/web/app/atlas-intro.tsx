"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { GlassReveal21st } from "@/components/ui/liquid-glass-logo-reveal";
import { atlasMark } from "@/lib/atlas-mark";

export function AtlasIntro() {
  const [done, setDone] = useState(false);
  const dismiss = useCallback(() => setDone(true), []);
  return done ? null : <IntroPlayer dismiss={dismiss} />;
}

function IntroPlayer({ dismiss }: { dismiss: () => void }) {
  const [look, setLook] = useState<"light" | "dark">();
  const [leaving, setLeaving] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    dialog.current?.close();
    delete document.documentElement.dataset.atlasIntro;
    delete document.documentElement.dataset.introNight;
    dismiss();
  }, [dismiss]);

  const leave = useCallback(() => {
    window.clearTimeout(timer.current);
    setLeaving(true);
    timer.current = window.setTimeout(finish, 260);
  }, [finish]);

  const ended = useCallback(
    (result: "complete" | "fallback") => {
      if (timer.current !== undefined) return;
      timer.current = window.setTimeout(
        leave,
        result === "fallback" ? 650 : 80,
      );
    },
    [leave],
  );

  useEffect(() => {
    const root = document.documentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const el = dialog.current;
    if (!root.dataset.atlasIntro || motion.matches || !el?.showModal) {
      const frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }
    root.dataset.atlasIntro = "playing";
    el.showModal();
    el.focus({ preventScroll: true });
    const frame = requestAnimationFrame(() =>
      setLook(root.hasAttribute("data-intro-night") ? "dark" : "light"),
    );
    const limit = window.setTimeout(finish, 4500);
    motion.addEventListener("change", finish);
    window.addEventListener("pagehide", finish);
    return () => {
      el.close();
      window.clearTimeout(timer.current);
      window.clearTimeout(limit);
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", finish);
      window.removeEventListener("pagehide", finish);
    };
  }, [finish]);

  return (
    <dialog
      ref={dialog}
      className="atlas-intro"
      data-stage={leaving ? "leaving" : (look ?? "opening")}
      aria-label="Abertura do Atlas"
      onCancel={(e) => {
        e.preventDefault();
        finish();
      }}
    >
      {look && (
        <GlassReveal21st
          logo={atlasMark}
          label="Atlas"
          className="atlas-glass"
          look={look}
          logoColor={look === "dark" ? "#ffffff" : "#0045ff"}
          loop={false}
          speed={1.65}
          onRevealEnd={ended}
        />
      )}
      <button type="button" onClick={finish} aria-label="Pular abertura">
        Pular <ArrowRight />
      </button>
    </dialog>
  );
}
