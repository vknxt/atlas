"use client";
import { memo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  AudioLines,
  FilePenLine,
  FileText,
  ListChecks,
  FileDown,
} from "lucide-react";
import { DaylightRevealHero } from "@/components/ui/daylight-reveal-hero";
import { AnimatedHero } from "@/components/ui/animated-hero";
import { lease } from "./sources";
const chapters = [
  [
    "Envie o documento",
    "Anexe um contrato ou cole o texto que você quer revisar.",
    "Contrato de locação.pdf",
    "Qual é a multa por saída antecipada?",
  ],
  [
    "Confira as fontes",
    "Compare o trecho citado com a fonte oficial.",
    "Cláusula 8 · Rescisão",
    "A multa contratual é de três aluguéis.",
    "Lei 8.245/1991 · Art. 4º",
  ],
  [
    "Exporte a minuta",
    "Preencha os campos no editor e baixe o arquivo em Word.",
    "Minuta revisada.docx",
    "I. Dos fatos",
    "II. Do direito",
    "III. Dos pedidos",
  ],
];
export default memo(function How({ open }: { open: (name: string) => void }) {
  const [active, setActive] = useState(0);
  const example = useRef<HTMLDivElement>(null);
  const [, , file, ...lines] = chapters[active];
  const StepIcon = [FileText, ListChecks, FileDown][active];
  function showStep(index: number) {
    // Preserve the keyboard position when the previous action disappears.
    if (document.activeElement?.matches(":focus-visible")) {
      example.current?.focus({ preventScroll: true });
    }
    setActive(index);
  }
  return (
    <section className="section walkthrough" id="como-funciona">
      <div className="wrap split">
        <div>
          <span className="resource-kicker">
            <FilePenLine /> Revisão de contratos
          </span>
          <h1>
            Da leitura{" "}
            <em>
              <AnimatedHero
                phrases={["à minuta.", "à análise.", "à revisão."]}
              />
            </em>
          </h1>
          <p>Acompanhe a revisão de um contrato de locação em três etapas.</p>
          <div className="workflow" role="group" aria-label="Etapas de revisão">
            {chapters.map(([title, desc], i) => (
              <button
                key={title}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              >
                <span>0{i + 1}</span>
                <span>
                  <strong>{title}</strong>
                  <span className="walk-detail" aria-hidden={active !== i}>
                    <span>{desc}</span>
                  </span>
                </span>
                <ChevronRight />
              </button>
            ))}
          </div>
          <div className="walk-actions">
            <button className="cta" onClick={() => open("Ver demonstração")}>
              Experimentar o editor <ArrowRight />
            </button>
            <a className="subaction" href="#voice">
              <AudioLines />
              Ouvir o Atlas Voice
            </a>
          </div>
        </div>
        <DaylightRevealHero
          stage={active}
          ctaLabel={
            ["Ver a cláusula", "Ver a minuta", "Rever as etapas"][active]
          }
          onAdvance={() => showStep((active + 1) % chapters.length)}
        >
          <div
            className="walk-progress"
            role="group"
            aria-label="Navegar pelo exemplo"
          >
            {chapters.map(([title], i) => (
              <button
                type="button"
                key={title}
                aria-label={`Etapa ${i + 1}, ${title}`}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
          <div
            className="stepfile"
            ref={example}
            tabIndex={-1}
            aria-label="Revisão do contrato"
            role="group"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="stage-sheet" key={active}>
              <small>
                Exemplo de locação <b>Etapa {active + 1} de 3</b>
              </small>
              <div>
                <StepIcon />
                {file}
              </div>
              {active === 0 ? (
                <blockquote>{lines[0]}</blockquote>
              ) : active === 1 ? (
                <>
                  <span>
                    <mark>{lines[0]}</mark>
                  </span>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={lease}
                    aria-label="Abrir a fonte"
                  >
                    <BookOpen />
                    {lines[1]}
                    <ArrowUpRight />
                  </a>
                </>
              ) : (
                <ol>
                  {lines.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              )}
            </div>
            {active === 2 && (
              <Link href="/#minuta">
                Ver minuta completa <ArrowRight />
              </Link>
            )}
          </div>
        </DaylightRevealHero>
      </div>
    </section>
  );
});
