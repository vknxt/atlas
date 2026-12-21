"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  Mouse,
  BookOpen,
  Check,
  FilePenLine,
  Files,
  GraduationCap,
  Highlighter,
  Landmark,
  Search,
  ShieldCheck,
  TextSearch,
} from "lucide-react";
import {
  allowMotion,
  gsap,
  ScrollTrigger,
  useGSAP,
} from "@/app/landing-motion";
import "./floo-landing-scroll.css";

/** Floo Landing Scroll, adapted for Atlas. Scenery, live form and demo share
 * the document scroll. No nested scroll area, injected HTML or fixed canvas. */
export type FlooLandingScrollProps = {
  className?: string;
  children: ReactNode;
  example: ReactNode;
  open: (name: string) => void;
};

const chapters = [
  {
    label: "Pesquisa",
    title: "Encontre a cláusula.",
    text: "Pesquise uma expressão no contrato e leve o trecho exato para a revisão, com a referência ao documento.",
    action: "Escolher documento",
    target: "Pesquisar documento",
  },
  {
    label: "Ferramentas",
    title: "Revise cada mudança.",
    text: "Compare as duas versões de um texto, oculte dados pessoais ou prepare uma minuta com os fatos do caso.",
    action: "Explorar ferramentas",
    target: "Ferramentas",
  },
  {
    label: "Editor",
    title: "Escreva sua minuta.",
    text: "Comece com um modelo, ajuste os fundamentos no editor e exporte a versão revisada em Word.",
    action: "Ver minuta ilustrativa",
    target: "#minuta",
  },
  {
    label: "OAB",
    title: "Treine para a prova.",
    text: "Responda a três questões de treino. Confira o artigo citado em cada resposta e revise os pontos que errou.",
    action: "Abrir simulado",
    target: "/academy#simulado",
  },
];

const features = [
  [FilePenLine, "Minutas"],
  [Files, "Comparação"],
  [ShieldCheck, "Privacidade"],
  [Search, "Pesquisa"],
  [BookOpen, "Cartões"],
  [GraduationCap, "Simulado"],
] as const;

function Illustration({ active }: { active: number }) {
  const content = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!content.current) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: content.current,
            start: "top 91%",
            once: true,
          },
          defaults: { ease: "power3.out", clearProps: "transform,opacity" },
        });
        tl.from(".fld-piece", {
          y: 15,
          opacity: 0,
          scale: 0.97,
          stagger: 0.075,
          duration: 0.44,
        });
        if (active === 1) {
          tl.from(".fld-wire", { scaleY: 0, duration: 0.16 }, "-=.2").from(
            ".fld-hub",
            { scale: 0.94, opacity: 0, duration: 0.3 },
            "-=.04",
          );
        }
        if (active === 0)
          tl.from(".fld-mark", { scaleX: 0, duration: 0.55 }, "-=.12");
      });
      return () => media.revert();
    },
    { scope: content, dependencies: [active], revertOnUpdate: true },
  );
  return (
    <div className="fld-illustration" ref={content} aria-hidden="true">
      <div className="fld-rock" />
      <div className="fld-art" key={active}>
        {active === 1 ? (
          <>
            <div className="fld-tools">
              {features.map(([Icon, name]) => (
                <span key={name} className="fld-piece">
                  <Icon />
                  {name}
                </span>
              ))}
            </div>
            <div className="fld-wire" />
            <b className="fld-hub">
              <span className="atlas-glyph" />
              Atlas
            </b>
          </>
        ) : (
          <div className="fld-glass">
            {active === 0 ? (
              <>
                <b className="fld-piece">
                  <TextSearch />
                  Contrato de locação.pdf
                </b>
                <div className="fld-piece fld-search">
                  <Search />
                  multa contratual
                </div>
                <div className="fld-piece fld-note">
                  <strong>
                    <Highlighter />
                    Cláusula 8 · Rescisão
                  </strong>
                  <p>
                    A{" "}
                    <span>
                      multa contratual
                      <i className="fld-mark" />
                    </span>{" "}
                    é de três aluguéis.
                  </p>
                </div>
              </>
            ) : active === 2 ? (
              <>
                <b className="fld-piece">
                  <FilePenLine />
                  Revisão de cláusula penal
                </b>
                <div className="fld-piece fld-note">
                  <strong>I. Dos fatos</strong>
                  <p>
                    O contrato de locação prevê multa de três aluguéis em
                    qualquer data de saída.
                  </p>
                </div>
                <div className="fld-piece fld-status">
                  <Check />
                  Minuta revisada.docx
                </div>
              </>
            ) : (
              <>
                <b className="fld-piece">
                  <GraduationCap />
                  Simulado OAB
                </b>
                <div className="fld-piece fld-note">
                  <strong>Questão 1 de 3</strong>
                  <p>Quais são os Poderes da União segundo a Constituição?</p>
                </div>
                <div className="fld-piece fld-status">
                  <Landmark />
                  Constituição Federal, art. 2º
                </div>
              </>
            )}
          </div>
        )}
      </div>
      <div className="fld-foreground" />
    </div>
  );
}

export function FlooLandingScroll({
  className = "",
  children,
  example,
  open,
}: FlooLandingScrollProps) {
  const root = useRef<HTMLElement>(null);
  const [active, select] = useState(0);
  const manual = useRef(false);
  const id = useId();
  const chapter = chapters[active];
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        const stage = el.querySelector<HTMLElement>(".fld-walk")!;
        const title = stage.querySelector<HTMLElement>(".fld-heading")!;
        const frame = el.querySelector<HTMLElement>(".fld-back")!;
        const demo = el.querySelector<HTMLElement>(".fld-demo")!;
        // The grass masks the sample until it rises above the horizon.
        const climb = gsap.timeline({
          scrollTrigger: {
            trigger: demo,
            start: "top 78%",
            end: "top 19%",
            scrub: 0.24,
          },
        });
        climb
          .to(".fld-land", { scale: 1.045, ease: "none", duration: 1 }, 0)
          .to(".fld-grass", { opacity: 0, duration: 0.26 }, 0.24);

        // Fold both corners of the landscape into the second heading.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: stage,
              start: "top 72%",
              end: "top top",
              scrub: 0.25,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            frame,
            {
              clipPath: `inset(0px 0px 0px 0px round ${getComputedStyle(frame).borderTopLeftRadius})`,
            },
            {
              clipPath: () =>
                `inset(0px 0px ${Math.max(0, frame.offsetHeight - title.offsetHeight)}px 0px round ${getComputedStyle(frame).borderTopLeftRadius})`,
              duration: 1,
              ease: "none",
            },
            0,
          )
          .from(
            ".fld-heading span",
            { y: 20, opacity: 0, duration: 0.52 },
            0.28,
          )
          .from(
            ".fld-panel, .fld-illustration",
            { y: 36, scale: 0.98, stagger: 0.05, duration: 0.55 },
            0.4,
          );
        gsap.to(".fld-rock, .fld-foreground", {
          scale: 1.05,
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
          },
        });
      });
      media.add(allowMotion + " and (min-width: 961px)", () => {
        gsap.from(".fld-window", {
          scale: 0.94,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".fld-demo",
            start: "top 78%",
            end: "top 24%",
            scrub: 0.24,
          },
        });
      });
      media.add(
        allowMotion + " and (min-width: 961px) and (min-height: 680px)",
        () => {
          // Follow the first two chapters on scroll until the reader selects one.
          gsap.to(".fld-progress", {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".fld-walk",
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              onUpdate: ({ progress }) => {
                if (
                  !manual.current &&
                  !el.querySelector(".fld-panel:focus-within")
                )
                  select(progress >= 0.53 ? 1 : 0);
              },
            },
          });
        },
      );
      // Attaching a file or expanding the demo moves all the following triggers.
      let height = el.offsetHeight;
      const observer = new ResizeObserver(() => {
        const next = el.offsetHeight;
        if (next && next !== height) {
          height = next;
          ScrollTrigger.refresh();
        }
      });
      observer.observe(el);
      return () => {
        observer.disconnect();
        media.revert();
      };
    },
    { scope: root },
  );

  const choose = (i: number) => {
    manual.current = true;
    select(i);
  };
  return (
    <section className={`hero home-hero fld ${className}`} ref={root}>
      <div className="fld-layer fld-back" aria-hidden="true">
        <div className="fld-opening">
          <div className="fld-land fld-sky" />
        </div>
      </div>
      <div className="fld-layer fld-front" aria-hidden="true">
        <div className="fld-opening">
          <div className="fld-land fld-grass" />
        </div>
      </div>
      <div className="fld-intro">
        {children}
        <a
          className="fld-scroll"
          href="#exemplo"
          aria-label="Ver conversa de exemplo"
        >
          <Mouse />
          <span>Ver exemplo</span>
        </a>
      </div>
      <div className="fld-demo" id="exemplo">
        <div className="fld-window">
          {example}
        </div>
        <a
          href="#explorar"
          className="fld-hint"
          aria-label="Explorar os recursos do Atlas"
        >
          <ArrowDown />
        </a>
      </div>
      <div className="fld-walk" id="explorar">
        <div className="fld-deck">
          <h2 className="fld-heading">
            <span>
              Como o Atlas <em>pode ajudar?</em>
            </span>
          </h2>
          <div className="fld-panels">
            <div className="fld-panel">
              <div
                className="fld-tabs"
                role="tablist"
                aria-label="Conheça o Atlas"
              >
                {chapters.map(({ label }, i) => (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    id={id + "-tab" + i}
                    aria-controls={id}
                    aria-selected={i === active}
                    tabIndex={i === active ? 0 : -1}
                    onClick={() => choose(i)}
                    onKeyDown={(event) => {
                      const list = event.currentTarget.parentElement!;
                      const end = chapters.length - 1;
                      const next = (
                        {
                          ArrowRight: i === end ? 0 : i + 1,
                          ArrowLeft: i === 0 ? end : i - 1,
                          Home: 0,
                          End: end,
                        } as Record<string, number>
                      )[event.key];
                      if (next === undefined) return;
                      event.preventDefault();
                      choose(next);
                      list
                        .querySelectorAll("button")
                        [next].focus({ preventScroll: true });
                    }}
                  >
                    {label}
                  </button>
                ))}
                <i className="fld-progress" aria-hidden="true" />
              </div>
              <div
                id={id}
                role="tabpanel"
                aria-labelledby={id + "-tab" + active}
                className="fld-copy"
              >
                <div key={active}>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.text}</p>
                  {chapter.target.startsWith("/") ||
                  chapter.target.startsWith("#") ? (
                    <a className="cta" href={chapter.target}>
                      {chapter.action}
                      <ArrowRight />
                    </a>
                  ) : (
                    <button
                      className="cta"
                      type="button"
                      onClick={() => open(chapter.target)}
                    >
                      {chapter.action}
                      <ArrowRight />
                    </button>
                  )}
                </div>
              </div>
            </div>
            <Illustration active={active} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default FlooLandingScroll;
