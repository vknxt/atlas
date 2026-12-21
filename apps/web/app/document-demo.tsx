"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FilePenLine,
  RotateCcw,
} from "lucide-react";
import type { WarpCard, WarpMotion } from "@/components/ui/warp-carousel";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import { lease } from "./sources";
import type { Project } from "./search";
import "./document-demo.css";

const WarpCarousel = dynamic(() => import("@/components/ui/warp-carousel"), {
  ssr: false,
});
const paragraphs = [
  "EXCELENTÍSSIMO(A) SENHOR(A) DOUTOR(A) JUIZ(A) DE DIREITO DA [PREENCHER] VARA CÍVEL DA COMARCA DE [PREENCHER]",
  "[PREENCHER: nome do autor], por seu advogado, vem propor AÇÃO REVISIONAL DE CLÁUSULA PENAL em face de [PREENCHER: nome do réu], pelos fatos e fundamentos a seguir.",
  "I. DOS FATOS",
  "O contrato de locação prevê multa de três aluguéis em qualquer data de saída, sem proporcionalidade ao tempo restante.",
  "II. DO DIREITO",
  "Em regra, a multa deve ser proporcional ao período de cumprimento do contrato. Confira as exceções aplicáveis ao caso.[1]",
  "[1] Lei 8.245/1991, art. 4º. Confira o texto vigente na fonte oficial antes de protocolar.",
];
const draft = paragraphs.join("\n\n");

const stages = [
  {
    title: "Partes e foro",
    tip: "Complete a vara, a comarca e os nomes das partes.",
    lines: [0, 1],
    tone: "#174fc9",
  },
  {
    title: "Fatos",
    tip: "Confira a cláusula do contrato e o valor da multa.",
    lines: [2, 3],
    tone: "#007569",
  },
  {
    title: "Fundamentos",
    tip: "Compare o argumento com o texto da lei.",
    lines: [4, 5],
    tone: "#994123",
  },
  {
    title: "Revisão final",
    tip: "Confira a fonte e exporte em Word pelo editor.",
    lines: [6],
    tone: "#2146ae",
  },
];

const cards: WarpCard[] = [
  {
    detail: "ring",
    accent: "#a0e4ff",
    glow: "#4ca5fc",
    mesh: [
      "#102c73",
      "#011338",
      "#071b5d",
      "#204bd6",
      "#001946",
      "#006eea",
      "#457eff",
      "#62defe",
      "#061776",
      "#659fff",
      "#0238ae",
      "#081631",
    ],
  },
  {
    detail: "wave",
    accent: "#92ffea",
    glow: "#54d6bf",
    mesh: [
      "#075163",
      "#002d48",
      "#074f53",
      "#0d939a",
      "#064354",
      "#23c4a9",
      "#023450",
      "#148394",
      "#8cf5de",
      "#054477",
      "#036f76",
      "#061535",
    ],
  },
  {
    detail: "slider",
    accent: "#ffebc6",
    glow: "#ffa472",
    mesh: [
      "#653629",
      "#471926",
      "#8d4033",
      "#b34429",
      "#4d1124",
      "#e86846",
      "#8f351d",
      "#ffbb64",
      "#8c3626",
      "#f17e3d",
      "#773431",
      "#2d1d37",
    ],
  },
  {
    detail: "ring",
    accent: "#d9ecff",
    glow: "#618dff",
    mesh: [
      "#191f69",
      "#1e3274",
      "#061842",
      "#096eee",
      "#153585",
      "#071e45",
      "#779aff",
      "#0956cf",
      "#032950",
      "#1c86cc",
      "#053089",
      "#050f33",
    ],
  },
].map((art, i) => ({
  ...art,
  detail: art.detail as WarpCard["detail"],
  title: stages[i].title,
  value: "0" + (i + 1),
  footer: "ATLAS  /  JURIS",
  numeral: ["#ffffff", "#d7f8ff"],
}));

// Keep the complete text in the flow so the page never shifts during writing.
const rows = paragraphs.map((text, index) => ({
  start: paragraphs
    .slice(0, index)
    .reduce((len, row) => len + row.length + 2, 0),
  parts: text.split(/(\[PREENCHER[^\]]*\])/).map((part, i, parts) => ({
    part,
    field: i % 2 === 1,
    offset: parts.slice(0, i).join("").length,
  })),
}));

function TypedLine({ index, limit }: { index: number; limit: number }) {
  const row = rows[index];
  return (
    <div className="draft-line" data-heading={index === 2 || index === 4}>
      {row.parts.map(({ part, field, offset }, i) => {
        const end = Math.max(0, limit - row.start - offset);
        return (
          <span key={i}>
            <span className={field ? "field" : undefined}>
              {part.slice(0, end)}
            </span>
            {end < part.length && end > 0 && <i className="draft-caret" />}
            <span className="draft-pending">{part.slice(end)}</span>
          </span>
        );
      })}
    </div>
  );
}

const Guide = memo(function Guide({
  night,
  index,
  select,
  pause,
  playing,
  hover,
  motionRef,
}: {
  night: boolean;
  motionRef: React.RefObject<WarpMotion | null>;
  index: number;
  select: (i: number) => void;
  pause: () => void;
  playing: boolean;
  hover: (over: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "750px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="draft-guide" ref={ref} onFocusCapture={pause}>
      <div className="draft-cycle">
        {stages.map(({ title, tone }, i) => (
          <button
            type="button"
            key={title}
            className="cycle-stop"
            aria-label={`Etapa ${i + 1}, ${title}`}
            aria-pressed={i === index}
            onClick={() => select(i)}
            style={{ "--stop-color": tone } as React.CSSProperties}
          >
            <span>
              <i />
            </span>
          </button>
        ))}
      </div>
      <div
        className="draft-stage"
        onPointerDownCapture={pause}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" && e.buttons === 0) hover(true);
        }}
        onPointerLeave={() => hover(false)}
      >
        {near && (
          <WarpCarousel
            cards={cards}
            index={index}
            onIndexChange={select}
            autoplay={false}
            rotating={playing}
            step={1}
            motionRef={motionRef}
            warp={0.36}
            background={night ? "#0b1d34" : "#edf5ff"}
            font='"Host Grotesk Variable", Arial, sans-serif'
            ariaLabel="Etapas de revisão da minuta"
            style={{ minHeight: 0, aspectRatio: "auto" }}
          />
        )}
      </div>
      <div className="draft-navigation">
        <button
          aria-label="Etapa anterior"
          onClick={() => select((index + 3) % 4)}
        >
          <ArrowLeft />
        </button>
        <div className="draft-captions">
          {stages.map((stage, i) => (
            <div
              key={stage.title}
              aria-hidden={i !== index}
              className={i === index ? "draft-advice" : "draft-inactive"}
              style={{ "--caption-tone": stage.tone } as React.CSSProperties}
            >
              <strong>
                {i + 1} de 4 <span>·</span> {stage.title}
              </strong>
              <span>{stage.tip}</span>
            </div>
          ))}
        </div>
        <button
          aria-label="Próxima etapa"
          onClick={() => select((index + 1) % 4)}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
});

export function DocumentDemo({
  edit,
  night,
}: {
  edit: (draft: Project) => void;
  night: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const [limit, setLimit] = useState(draft.length);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const motionRef = useRef<WarpMotion>(null);
  const startAt = useRef<number | null>(0);
  const cycle = useRef<gsap.core.Timeline | null>(null);
  const manual = useRef(false);
  const typing = useRef(true);
  const hovered = useRef(false);
  const visible = useRef(false);
  const sync = useCallback(() => {
    const run = visible.current && !manual.current && !document.hidden;
    cycle.current?.paused(!run || hovered.current);
    setPlaying(run);
  }, []);
  const hover = useCallback(
    (over: boolean) => {
      if (hovered.current === over) return;
      hovered.current = over;
      sync();
    },
    [sync],
  );
  const pause = useCallback(() => {
    manual.current = true;
    sync();
  }, [sync]);
  const select = useCallback(
    (index: number) => {
      pause();
      typing.current = false;
      startAt.current = index;
      cycle.current?.seek("stage" + index, true);
      setActive(index);
      setLimit(draft.length);
    },
    [pause],
  );

  useGSAP(
    () => {
      const section = root.current!;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        // During the lead-in there are no typed characters yet, even if
        // the visitor pauses before the first update of the writing tween.
        if (!manual.current) {
          typing.current = true;
          startAt.current = 0;
          setLimit(0);
          setActive(0);
        }
        const seconds = 3.6;
        const handoff = (p: number) => {
          const t = Math.min(1, Math.max(0, p / 0.46 + 0.5));
          return t * t * t * (10 + t * (6 * t - 15));
        };
        const fills = section.querySelectorAll<HTMLElement>(".cycle-stop i");
        // One clock for the card, caption, progress, and highlighted paragraph.
        // Only the first lap writes the document. Later laps leave it readable.
        const timeline = gsap.timeline({
          paused: true,
          repeat: -1,
          onRepeat: () => {
            typing.current = false;
            setLimit(draft.length);
            setActive(0);
          },
          onUpdate: () => {
            // A slow drift during reading time continues through each handoff.
            // Both ends have the same non-zero velocity, including 04 → 01.
            const phase = timeline.time() / seconds;
            const slot = Math.floor(phase);
            const t = phase - slot;
            // The incoming card passes the centre of the pair at the
            // chapter boundary. A direct selection starts on the chosen face.
            if (t >= 0.23 || slot !== startAt.current) startAt.current = null;
            const incoming = startAt.current === slot ? 1 : handoff(t);
            const position =
              slot + 0.1 * (t - 0.5) + 0.9 * (incoming - 1 + handoff(t - 1));
            motionRef.current?.render(position);
          },
        });
        cycle.current = timeline;
        stages.forEach((stage, i) => {
          const at = i * seconds;
          const start = rows[stage.lines[0]].start;
          const end = stages[i + 1]
            ? rows[stages[i + 1].lines[0]].start
            : draft.length;
          const cursor = { count: start };
          timeline
            .addLabel("stage" + i, at)
            .call(() => setActive(i), [], at)
            .fromTo(
              fills[i],
              { scaleX: 0 },
              { scaleX: 1, duration: seconds, ease: "none" },
              at,
            )
            .to(
              cursor,
              {
                count: end,
                duration: 2.35,
                ease: "none",
                onUpdate: () => {
                  if (typing.current) setLimit(Math.round(cursor.count));
                },
              },
              at + 0.26,
            );
        });
        const inView = new Set<Element>();
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) inView.add(entry.target);
              else inView.delete(entry.target);
            }
            visible.current = inView.size > 0;
            sync();
          },
          { threshold: 0.15 },
        );
        section
          .querySelectorAll(".draft-guide,.manuscript")
          .forEach((el) => observer.observe(el));
        document.addEventListener("visibilitychange", sync);
        return () => {
          observer.disconnect();
          document.removeEventListener("visibilitychange", sync);
          cycle.current = null;
          visible.current = false;
          if (section.isConnected) {
            setPlaying(false);
            typing.current = false;
            setLimit(draft.length);
          }
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );

  function restart() {
    if (!cycle.current) return;
    typing.current = true;
    manual.current = false;
    hovered.current = false;
    setActive(0);
    setLimit(0);
    startAt.current = 0;
    cycle.current.restart();
    sync();
  }
  return (
    <section
      ref={root}
      className="section writing"
      id="minuta"
      style={{ "--draft-tone": stages[active].tone } as React.CSSProperties}
    >
      <div className="wrap split">
        <div className="draft-intro">
          <h2>
            Uma minuta <em>para revisar.</em>
          </h2>
          <p>
            Da identificação das partes à revisão final, acompanhe cada trecho
            da minuta.
          </p>
          <Guide
            night={night}
            index={active}
            select={select}
            pause={pause}
            playing={playing}
            hover={hover}
            motionRef={motionRef}
          />
          <div className="draft-actions">
            <button
              className="cta"
              onClick={() => {
                pause();
                edit({
                  id: 0,
                  docs: [],
                  version: 0,
                  note: draft + "\n" + lease,
                  title: "Revisão de cláusula penal",
                });
              }}
            >
              Editar esta minuta <ArrowRight />
            </button>
            <button
              className="draft-jump"
              onClick={() => {
                select(active);
                root.current
                  ?.querySelector<HTMLElement>(".manuscript")
                  ?.focus({ preventScroll: true });
                root.current
                  ?.querySelector(".draft-part[data-current=true]")
                  ?.scrollIntoView({
                    block: "center",
                    behavior: matchMedia(allowMotion).matches
                      ? "smooth"
                      : "instant",
                  });
              }}
            >
              Ver trecho <ArrowDown />
            </button>
          </div>
        </div>
        <div
          className="manuscript app-frame"
          tabIndex={-1}
          data-writing={playing}
          role="region"
          aria-label={
            "Demonstração de escrita da minuta. " + stages[active].title
          }
        >
          <div className="sheetbar">
            <span className="draft-icon">
              <FilePenLine />
            </span>
            <div>
              <strong>Minuta ilustrativa</strong>
              <span>Revisão de cláusula penal</span>
            </div>
            <button className="writing-replay" onClick={restart}>
              <RotateCcw /> Repetir
            </button>
          </div>
          <progress
            aria-label="Progresso da minuta"
            max={draft.length}
            value={limit}
          />
          <div className="paper">
            <span className="reader">{draft}</span>
            <div aria-hidden="true">
              {stages.map(({ lines }, i) => (
                <div key={i} className="draft-part" data-current={active === i}>
                  {lines.map((line) => (
                    <TypedLine key={line} index={line} limit={limit} />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="draft-source">
            <a href={lease} target="_blank" rel="noreferrer">
              <BookOpen />
              Consultar a Lei do Inquilinato <ArrowUpRight />
            </a>
            <span>Pág. 1 de 1</span>
          </div>
        </div>
      </div>
    </section>
  );
}
