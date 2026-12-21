import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  FileCheck2,
  FilePenLine,
  GraduationCap,
  KeyRound,
  Mail,
  MessageCircle,
  MessagesSquare,
  Monitor,
  ReceiptText,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { guides, type Guide } from "./public-guide";

const icons = {
  sobre: [FilePenLine, GraduationCap, Building2],
  contato: [Mail, MessageCircle, MessagesSquare],
  privacidade: [Monitor, KeyRound, Trash2],
  termos: [FileCheck2, ShieldCheck, ReceiptText],
};
export function isGuide(slug: string): slug is Guide {
  return Object.hasOwn(guides, slug);
}

export function GuideSection({ page }: { page: Guide }) {
  const { heading, description, sections } = guides[page];
  return (
    <section className="atlas-guide">
      <div className="wrap guide-flow">
        <div className="guide-intro">
          <h1>
            {heading[0]} <em>{heading[1]}</em>
          </h1>
          <p>{description}</p>
          <nav aria-label="Informações do Atlas">
            {Object.entries(guides).map(([id, info]) => (
              <a
                href={"/" + id}
                key={id}
                aria-current={id === page ? "page" : undefined}
              >
                {info.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="guide-paper">
          {sections.map(([title, body, cta, url], index) => {
            const Icon = icons[page][index];
            const external = url.startsWith("https:");
            return (
              <article
                key={title}
                id={
                  page === "termos" && index === 0
                    ? "responsabilidade"
                    : undefined
                }
              >
                <Icon aria-hidden />
                <div>
                  <h2>{title}</h2>
                  <p>{body}</p>
                  <a
                    href={url}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                  >
                    {cta} {external ? <ArrowUpRight /> : <ArrowRight />}
                  </a>
                </div>
              </article>
            );
          })}
          <a className="guide-help" href="/ajuda">
            <BookOpen />
            Central de ajuda
            <ArrowRight />
          </a>
        </div>
      </div>
    </section>
  );
}
