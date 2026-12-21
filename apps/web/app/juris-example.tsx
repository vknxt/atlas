"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Landmark,
  RotateCcw,
  Sparkles,
  UserRound,
} from "lucide-react";
import { cases } from "./examples";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import "./juris-example.css";

// Each line starts and ends outside the header so the wave can drift horizontally.
function Engraving() {
  return (
    <svg
      className="juris-engraving"
      aria-hidden="true"
      viewBox="0 0 760 80"
      preserveAspectRatio="none"
      fill="none"
    >
      <g stroke="currentColor">
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            d={`M-40 ${55 + i * 3} C155 ${150 - i * 3} 290 ${-64 + i * 4} 425 ${40 + i * 2} S650 ${-90 + i * 6} 820 ${-5 + i * 3}`}
          />
        ))}
      </g>
      <path
        className="juris-trace"
        pathLength="1"
        stroke="white"
        strokeDasharray=".08 1"
        d="M-40 79 C155 126 290 -32 425 56 S650 -42 820 19"
      />
    </svg>
  );
}

function Answer({ text }: { text: string }) {
  const end = text.indexOf(". ") + 1 || text.length;
  const words = (line: string) =>
    line.split(" ").map((word, i) => (
      <span key={i}>
        <span className="juris-word">{word}</span>{" "}
      </span>
    ));
  return (
    <div className="juris-answer">
      <div className="juris-wait" aria-hidden="true">
        <i />
        <i />
        <i />
        <div className="juris-lines">
          <b />
          <b />
          <b />
        </div>
      </div>
      <div className="juris-result">
        <Sparkles aria-hidden="true" />
        <div>
          <p className="juris-lead">{words(text.slice(0, end))}</p>
          <p>{words(text.slice(end).trimStart())}</p>
        </div>
      </div>
    </div>
  );
}

export function JurisExample({
  mode,
  fillQuestion,
}: {
  mode: number;
  fillQuestion: (value: string) => void;
}) {
  const item = cases[mode];
  const Icon = item.icon;
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<gsap.core.Timeline | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!expanded) return;
    // Let the resize observer refresh the scroll triggers before scrolling.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        root.current?.closest(".fld-demo")?.scrollIntoView({ block: "start" });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [expanded]);

  useGSAP(
    () => {
      const panel = root.current!;
      const media = gsap.matchMedia();
      media.add(
        { animated: allowMotion, compact: "(max-width: 960px)" },
        (ctx) => {
          if (
            !ctx.conditions?.animated ||
            (ctx.conditions.compact && !expanded)
          )
            return;
          const tl = gsap.timeline({
            paused: true,
            defaults: { ease: "power3.out" },
          });
          player.current = tl;
          tl.from(
            ".juris-symbol",
            {
              rotation: -22,
              scale: 0.65,
              duration: 0.62,
              ease: "back.out(1.6)",
            },
            0,
          )
            .from(
              ".juris-engraving",
              { xPercent: -10, duration: 4.65, ease: "sine.inOut" },
              0,
            )
            .fromTo(
              ".juris-trace",
              { strokeDashoffset: 0 },
              { strokeDashoffset: -1.08, duration: 2.8, ease: "sine.inOut" },
              0,
            )
            .from(
              ".juris-avatar",
              {
                opacity: 0,
                scale: 0.35,
                duration: 0.42,
                ease: "back.out(1.7)",
              },
              0.05,
            )
            .from(
              ".juris-bubble",
              {
                opacity: 0,
                x: 22,
                y: 7,
                scale: 0.92,
                transformOrigin: "right bottom",
                duration: 0.46,
              },
              0.12,
            )
            .to(".juris-wait", { opacity: 1, duration: 0.25 }, 0.44)
            .from(
              ".juris-lines b",
              { scaleX: 0.35, opacity: 0, stagger: 0.11, duration: 0.55 },
              0.55,
            )
            .to(
              ".juris-lines",
              {
                opacity: 0.52,
                repeat: 1,
                yoyo: true,
                duration: 0.45,
                ease: "sine.inOut",
              },
              0.91,
            )
            .from(
              ".juris-wait i",
              {
                y: 5,
                duration: 0.25,
                stagger: 0.09,
                repeat: 5,
                yoyo: true,
                ease: "sine.inOut",
              },
              0.47,
            );
          panel.querySelectorAll(".juris-steps li").forEach((row, index) => {
            const at = 0.44 + index * 0.46;
            const line = row.querySelector("i");
            tl.from(
              row.querySelector("span"),
              { opacity: 0.16, x: 6, duration: 0.35 },
              at,
            )
              .from(
                row.querySelector("circle"),
                { strokeDashoffset: 1, duration: 0.38, ease: "power1.inOut" },
                at,
              )
              .from(
                row.querySelector("path"),
                { strokeDashoffset: 1, duration: 0.24 },
                at + 0.28,
              )
              .from(
                row.querySelector("svg"),
                { scale: 0.75, duration: 0.46, ease: "back.out(2)" },
                at,
              );
            if (line) tl.from(line, { scaleY: 0, duration: 0.29 }, at + 0.31);
          });
          tl.to(".juris-wait", { opacity: 0, duration: 0.16 }, 1.88)
            .from(
              ".juris-result > svg",
              {
                opacity: 0,
                scale: 0.3,
                rotate: -70,
                duration: 0.58,
                ease: "back.out(2)",
              },
              1.96,
            )
            .from(
              ".juris-word",
              { opacity: 0, y: 5, duration: 0.24, stagger: { amount: 1.82 } },
              2.04,
            )
            .from(
              ".juris-sources > *",
              {
                opacity: 0,
                y: 8,
                stagger: 0.085,
                duration: 0.31,
                clearProps: "opacity,transform",
              },
              4,
            )
            .fromTo(
              ".juris-shine",
              { xPercent: -125, opacity: 1 },
              { xPercent: 125, duration: 0.75, ease: "sine.inOut" },
              3.9,
            )
            .set(".juris-shine", { opacity: 0 }, 4.65)
            .from(
              ".juris-progress",
              { scaleX: 0, duration: 4.65, ease: "none" },
              0,
            );

          const observer = new IntersectionObserver(
            ([entry]) => {
              if (entry.intersectionRatio >= 0.25) {
                if (tl.progress() < 1) tl.play();
              } else tl.pause();
            },
            { threshold: [0, 0.25] },
          );
          observer.observe(panel);
          return () => {
            observer.disconnect();
            player.current = null;
          };
        },
      );
      return () => media.revert();
    },
    { scope: root, dependencies: [mode, expanded], revertOnUpdate: true },
  );

  function replayExample() {
    setNotice("");
    player.current?.restart();
  }

  async function copyAnswer() {
    player.current?.progress(1);
    try {
      await navigator.clipboard.writeText(
        [
          item.answer,
          ...item.sources.map(([label, url]) => label + " — " + url),
        ].join("\n"),
      );
      setNotice("Copiada");
    } catch {
      setNotice("Copie manualmente");
    }
  }

  return (
    <div
      className="hero__window hero-visual app-frame juris"
      ref={root}
      data-expanded={expanded}
    >
      <div className="juris-head">
        <Engraving />
        <span className="juris-symbol">
          <Icon aria-hidden="true" />
        </span>
        <strong>
          ATLAS <em>{item.name}</em>
        </strong>
        <small>Exemplo ilustrativo</small>
        <button
          className="expand-example"
          aria-controls="example"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Recolher" : "Ver exemplo"} <ChevronDown />
        </button>
        <span className="juris-progress" aria-hidden="true" />
      </div>
      <div id="example">
        <div className="juris-content">
          <div className="juris-user">
            <div
              className="juris-bubble"
              onFocus={() => {
                if (player.current && player.current.time() < 0.58)
                  player.current.time(0.58);
              }}
            >
              <button
                onClick={() => fillQuestion(item.question)}
                title="Usar esta pergunta"
              >
                {item.question}
              </button>
            </div>
            <span className="juris-avatar" aria-hidden="true">
              <UserRound />
            </span>
          </div>
          <ol className="juris-steps">
            {item.steps.map((step, index) => (
              <li key={step}>
                <svg
                  viewBox="0 0 22 22"
                  fill="none"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="9.4" pathLength="1" />
                  <path
                    d="m7 11 2.6 2.6 5.4-5.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength="1"
                  />
                </svg>
                {index < item.steps.length - 1 && <i aria-hidden="true" />}
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <Answer text={item.answer} />
          <div
            className="juris-sources"
            onFocus={() => player.current?.progress(1)}
          >
            <span>Fontes</span>
            {item.sources.map(([label, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                <Landmark aria-hidden="true" />
                {label}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="juris-actions">
          <button
            className="juris-use"
            onClick={() => fillQuestion(item.question)}
          >
            <i className="juris-shine" aria-hidden="true" /> Usar pergunta{" "}
            <ArrowRight />
          </button>
          <span role="status">{notice}</span>
          <button
            className="juris-icon"
            aria-label="Copiar resposta"
            title="Copiar resposta"
            onClick={copyAnswer}
          >
            {notice === "Copiada" ? <Check /> : <Copy />}
          </button>
          <button
            className="juris-icon juris-play"
            aria-label="Repetir exemplo"
            title="Repetir exemplo"
            onClick={replayExample}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
    </div>
  );
}
