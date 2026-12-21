"use client";
import { useState, useEffect, type ReactNode } from "react";
import MeadowRiseFooter from "@/components/ui/meadow-rise-footer";
import { AnimatedHero } from "@/components/ui/animated-hero";
import Link from "next/link";
import { ScenePhoto } from "./scene-photo";
import { plans, topics } from "./public-guide";
import dynamic from "next/dynamic";
import type { CoinPlan } from "@/components/ui/coin-plan-picker";
import {
  ArrowUp,
  CalendarDays,
  Wallet,
  Mail,
  Settings2,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Search,
  X,
  CircleCheck,
  CircleX,
  Clock3,
  Layers3,
  MessageCircle,
  BookMarked,
  FileSearch,
  MessagesSquare,
  BookOpen,
  Scale,
  Landmark,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import { atlas, constitution, lease } from "./sources";

const CoinPlanPicker = dynamic(() =>
  import("@/components/ui/coin-plan-picker").then((mod) => mod.CoinPlanPicker),
);

const questions = [
  {
    text: "Quais são os Poderes da União segundo a Constituição?",
    choices: [
      "União, estados e municípios",
      "Legislativo, Executivo e Judiciário",
      "Congresso, Senado e Câmara",
    ],
    correct: 1,
    why: "Os três Poderes são independentes e harmônicos entre si.",
    reference: "Constituição Federal, art. 2º",
    url: constitution,
  },
  {
    text: "Na manifestação do pensamento, qual é a regra constitucional?",
    choices: [
      "É livre, vedado o anonimato",
      "Depende de autorização prévia",
      "Exige identificação só em campanha eleitoral",
    ],
    correct: 0,
    why: "O inciso IV garante a livre manifestação do pensamento e veda o anonimato.",
    reference: "Constituição Federal, art. 5º, IV",
    url: constitution,
  },
  {
    text: "Na locação comum por prazo determinado, qual é a regra geral para a multa na devolução antecipada?",
    choices: [
      "A multa é sempre integral",
      "A multa é sempre dispensada",
      "É proporcional ao cumprimento do contrato",
    ],
    correct: 2,
    why: "O art. 4º prevê a proporcionalidade da multa pactuada. Há exceções, como a hipótese do art. 54-A, § 2º.",
    reference: "Lei 8.245/1991, art. 4º",
    url: lease,
  },
];
const courses = [
  {
    icon: GraduationCap,
    slug: "oab-1a-fase-com-ia",
    photo: "biblioteca",
    title: "OAB 1ª Fase: estudo inteligente com IA",
    desc: "Conheça a prova, faça um diagnóstico e organize a revisão de Ética, lei seca e questões.",
    price: "Grátis",
  },
  {
    icon: Scale,
    slug: "ia-na-advocacia",
    photo: "mesa",
    title: "IA na Advocacia",
    desc: "Pratique a elaboração de pedidos à IA, a conferência de fontes e a proteção do sigilo no escritório.",
    price: "R$ 19,99",
  },
  {
    icon: Landmark,
    slug: "advocacia-digital",
    photo: "cidade",
    title: "Advocacia Digital",
    desc: "Trabalhe posicionamento, conteúdo, atendimento e honorários com atenção às regras da OAB.",
    price: "Grátis",
  },
];
const progressKey = "atlas.oab.simulado.v1";
function Quiz() {
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, go] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const state = JSON.parse(localStorage.getItem(progressKey) || "null");
        if (
          Array.isArray(state?.answers) &&
          state.answers.length <= questions.length &&
          state.answers.every(
            (a: number) => Number.isInteger(a) && a >= 0 && a < 3,
          ) &&
          [state.answers.length, state.answers.length - 1].includes(
            state.index,
          ) &&
          state.index >= 0
        ) {
          go(state.index);
          setAnswers(state.answers);
        }
      } catch {
      } finally {
        setReady(true);
      }
    });
    function reset() {
      setAnswers([]);
      go(0);
    }
    window.addEventListener("atlas:reset-quiz", reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("atlas:reset-quiz", reset);
    };
  }, []);
  useEffect(() => {
    if (ready)
      try {
        if (answers.length)
          localStorage.setItem(progressKey, JSON.stringify({ index, answers }));
        else localStorage.removeItem(progressKey);
      } catch {}
  }, [index, answers, ready]);
  const q = questions[index];
  const chosen = answers[index];
  const score = answers.filter((n, i) => questions[i].correct === n).length;
  return (
    <div className="quiz app-frame" id="simulado" aria-live="polite">
      {q ? (
        <>
          <div className="quiztop">
            <b>
              <GraduationCap /> Simulado OAB
            </b>
            <span>
              Questão {index + 1} de {questions.length}
            </span>
          </div>
          <div className="quizsteps" aria-hidden="true">
            {questions.map((q, i) => (
              <span
                key={q.text}
                className={
                  answers[i] !== undefined
                    ? answers[i] === q.correct
                      ? "passed"
                      : "missed"
                    : i === index
                      ? "current"
                      : ""
                }
              />
            ))}
          </div>
          <h3 key={q.text}>{q.text}</h3>
          {q.choices.map((c, i) => (
            <button
              key={c}
              disabled={!ready || chosen !== undefined}
              className={
                chosen === undefined
                  ? ""
                  : i === q.correct
                    ? "right"
                    : chosen === i
                      ? "wrong"
                      : ""
              }
              onClick={() => setAnswers([...answers, i])}
            >
              <b>{String.fromCharCode(i + 65)}</b>
              {c}
              {chosen !== undefined &&
                (i === q.correct ? (
                  <CircleCheck />
                ) : i === chosen ? (
                  <CircleX />
                ) : null)}
            </button>
          ))}
          {chosen !== undefined && (
            <div className="reason">
              <p>
                <strong>
                  {chosen === q.correct
                    ? "Acertou! "
                    : "Resposta correta: " +
                      String.fromCharCode(65 + q.correct) +
                      ". "}
                </strong>
                {q.why}
              </p>
              <a href={q.url} target="_blank" rel="noreferrer">
                {q.reference}
                <ArrowUpRight />
              </a>
              <button className="jump" onClick={() => go(index + 1)}>
                {index === questions.length - 1
                  ? "Ver resultado"
                  : "Próxima questão"}
                <ArrowRight />
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <h3>
            Você acertou {score} de {questions.length} questões.
          </h3>
          <p>Confira a explicação e a fonte de cada resposta.</p>
          <div className="answer-review">
            {questions.map((item, i) => (
              <details key={item.text} open={answers[i] !== item.correct}>
                <summary>
                  {answers[i] === item.correct ? <CircleCheck /> : <CircleX />}{" "}
                  Questão {i + 1} <ChevronDown />
                </summary>
                <strong>{item.text}</strong>
                <p>Sua resposta foi “{item.choices[answers[i]]}”.</p>
                {answers[i] !== item.correct && (
                  <p>A resposta correta é “{item.choices[item.correct]}”.</p>
                )}
                <p>{item.why}</p>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.reference}
                  <ArrowUpRight />
                </a>
              </details>
            ))}
          </div>
          <button
            className="cta"
            onClick={() => {
              setAnswers([]);
              go(0);
            }}
          >
            Refazer simulado <ArrowRight />
          </button>
        </>
      )}
    </div>
  );
}
export function Study({ open }: { open: (title: string) => void }) {
  return (
    <>
      <section className="section study-area" id="oab">
        <div className="wrap split">
          <div>
            <h1>
              Treine para a OAB{" "}
              <em>
                <AnimatedHero
                  phrases={["no seu ritmo.", "com questões.", "com cartões."]}
                />
              </em>
            </h1>
            <p>
              Resolva três questões de treino e confira o artigo de cada
              resposta. Seu progresso fica salvo neste navegador.
            </p>
            <button className="cta" onClick={() => open("Estudar com cartões")}>
              Estudar com cartões <BookOpen />
            </button>
            <div className="study-links">
              <a className="subaction" href="#cursos">
                <GraduationCap />
                Cursos da Academy <ArrowRight />
              </a>
              <a
                className="subaction"
                href={atlas + "/oab/2-fase"}
                target="_blank"
                rel="noreferrer"
              >
                <Scale />
                Treino da 2ª fase no site atual <ArrowUpRight />
              </a>
            </div>
          </div>
          <Quiz />
        </div>
      </section>
      <section className="section academy" id="cursos">
        <div className="wrap">
          <h2>
            Cursos da <em>Atlas Academy.</em>
          </h2>
          <p>
            Cursos livres com exercícios práticos. O certificado opcional custa
            R$ 49,99 e não equivale a um diploma.
          </p>
          <div className="trio">
            {courses.map(
              ({ title, icon: Icon, price, desc, slug, photo }, i) => (
                <a
                  className="course"
                  key={title}
                  href={atlas + "/curso/" + slug}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className="scene">
                    <ScenePhoto name={photo} />
                    <Icon aria-hidden="true" />
                    <span className="course-price">{price}</span>
                  </div>
                  <small>
                    Direito ·{" "}
                    {i === 0 ? "Iniciante" : "Iniciante a intermediário"}
                  </small>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <b className="course-meta">
                    <Clock3 />
                    20 horas <Layers3 />8 módulos
                  </b>
                  <span className="jump">
                    {i === 1 ? "Conhecer curso" : "Começar grátis"}{" "}
                    <ArrowUpRight />
                  </span>
                </a>
              ),
            )}
          </div>
        </div>
      </section>
    </>
  );
}

const tiers: CoinPlan[] = [
  {
    id: "free",
    name: plans[0].name,
    metal: "bronze",
    price: Number(plans[0].price),
    description: "Para conhecer o Atlas e treinar para a OAB.",
    features: [
      "3 respostas por dia",
      "1 anexo por pergunta",
      "Simulado da OAB",
      "Cursos gratuitos",
    ],
  },
  {
    id: "player",
    name: plans[1].name,
    metal: "silver",
    price: Number(plans[1].price),
    description: "Para criar e vender no digital.",
    href: atlas + "/planos?plano=player",
    features: [
      "Programação, Cyber e Research",
      "Sites, Prospectar e Estúdio",
      "2.000 créditos por mês",
      "Voice e 30 imagens por mês",
    ],
    exclusion: "Não inclui JURIS nem Academy",
  },
  {
    id: "pro",
    name: plans[2].name,
    metal: "gold",
    price: Number(plans[2].price),
    description: "Para estudar para a OAB e advogar.",
    badge: "Recomendado",
    href: atlas + "/planos?plano=pro",
    features: [
      "JURIS, Academy e Voice",
      "6.000 créditos e 100 imagens por mês",
      "Modo Investigação completo",
      "Suporte prioritário",
      "Conta individual",
    ],
  },
];
const differences = [
  ["JURIS", "Não inclui", "Não inclui", "Incluída"],
  ["Academy completa", "Não inclui", "Não inclui", "Incluída"],
  ["Respostas comuns", "3 por dia", "2.000 por mês", "6.000 por mês"],
  ["Anexos por pergunta", "1", "3", "3"],
  ["Voice", "Não inclui", "Incluído", "Incluído"],
  ["Imagens", "Não inclui", "30 por mês", "100 por mês"],
  ["Investigação", "Não inclui", "Incluída", "Ilimitada"],
  ["Suporte prioritário", "Não inclui", "Não inclui", "Incluído"],
];
export function Plans({ register }: { register: () => void }) {
  const [compare, setCompare] = useState(false);
  const [changes, onlyChanges] = useState(false);
  const rows = differences.filter((row) => !changes || row[2] !== row[3]);
  return (
    <section className="section prices" id="planos">
      <div className="wrap">
        <div className="plans-top">
          <h1>
            Planos{" "}
            <em>
              <AnimatedHero
                phrases={["sem fidelidade.", "para estudar.", "para advogar."]}
              />
            </em>
          </h1>
          <button
            className="compare-action"
            aria-controls="comparison"
            aria-expanded={compare}
            onClick={() => setCompare(!compare)}
          >
            {compare ? "Fechar comparação" : "Comparar os três planos"}{" "}
            <ChevronDown />
          </button>
        </div>
        <div id="comparison" hidden={!compare}>
          <div className="compare-header">
            <h2>Comparação de recursos</h2>
            <small aria-live="polite">
              {rows.length} {changes ? "diferenças" : "recursos"}
            </small>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={changes}
              onChange={(e) => onlyChanges(e.target.checked)}
            />
            Mostrar só diferenças entre Player e Pro
          </label>
          <div
            className="comparison-grid"
            tabIndex={0}
            role="region"
            aria-label="Comparativo de recursos"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Recursos</th>
                  {tiers.map(({ name }) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, ...values]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    {values.map((value, i) => (
                      <td data-plan={tiers[i].name} key={tiers[i].name}>
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <a
            className="subaction"
            target="_blank"
            rel="noreferrer"
            href={atlas + "/planos"}
          >
            Conferir condições da assinatura <ArrowUpRight />
          </a>
        </div>
        <CoinPlanPicker plans={tiers} register={register} />
      </div>
    </section>
  );
}

const sources = [
  [
    "Legislação federal",
    "Consulte no Planalto a versão atual de cada lei ou código.",
    "https://www.planalto.gov.br/ccivil_03/",
  ],
  [
    "Dados processuais",
    "Veja quais informações públicas dos processos estão disponíveis no DataJud do CNJ.",
    "https://datajud-wiki.cnj.jus.br/api-publica/",
  ],
  [
    "Súmulas e julgados",
    "Pesquise a decisão no STJ e confira se ela se aplica ao seu caso.",
    "https://scon.stj.jus.br/SCON/",
  ],
  [
    "Revisão profissional",
    "Confira datas, fontes e pontos de incerteza com um advogado antes de protocolar.",
    atlas + "/termos#responsabilidade",
  ],
];
const quotes = [
  [
    "Glauber Paiva",
    "Advogado há mais de 10 anos",
    "Utilizo a plataforma para monitorar processos, identificar movimentações importantes e estruturar estratégias de defesa com mais agilidade.",
  ],
  [
    "Camilla Giglioli",
    "Advogada há mais de 10 anos",
    "Consigo acompanhar meus processos, receber atualizações importantes e organizar melhor minhas estratégias de defesa.",
  ],
  [
    "Bruno Ferullo",
    "Advogado",
    "A plataforma facilita meu trabalho, otimiza meu tempo e me ajuda a ter uma visão mais estratégica de cada caso.",
  ],
];
const faq = [
  [
    CreditCard,
    "Preciso de cartão para começar?",
    "Não. A conta gratuita dispensa cartão. Você pode experimentar o editor e o simulado sem criar conta.",
  ],
  [
    CalendarDays,
    "Tem fidelidade?",
    "Não. No site atual, o acesso continua até o fim do período já pago após o cancelamento.",
  ],
  [
    Wallet,
    "Como pago?",
    "As assinaturas do site atual aceitam Pix, boleto ou cartão via Asaas. Esta prévia não processa pagamentos.",
  ],
  [
    LockKeyhole,
    "Minhas conversas ficam seguras?",
    "Nesta versão, o histórico salvo fica associado à sua conta e pode ser apagado. O envio ao provedor de IA exige confirmação. Evite inserir dados sigilosos em testes.",
  ],
  [
    Scale,
    "As respostas substituem um profissional?",
    "Não. Revise a análise, as fontes e os prazos com um advogado antes de tomar uma decisão.",
  ],
  [
    BookOpen,
    "O que está disponível nesta prévia?",
    "Use o editor, a pesquisa em documentos, os cartões e o simulado. A IA exige um provedor configurado. Cursos, consultas processuais, Windows e compras abrem no site atual.",
  ],
] as const;
const groups = [
  [
    "Para a OAB",
    ["Simulado OAB grátis", "#oab"],
    ["Questões comentadas", "/oab/questoes"],
    ["Ferramentas grátis", "/ferramentas"],
    ["Correção da 2ª fase", "/oab/2-fase"],
    ["Cursos", "#cursos"],
    ["Mentoria", "/mentoria-atlas"],
  ],
  [
    "Para advogados",
    ["IA para advogados", "#inicio"],
    ["Gerador de minutas", "#minuta"],
    ["Planos", "#planos"],
    ["Loja", "/loja"],
    ["Atlas Voice", "#voice"],
    ["Fontes", "#fontes"],
  ],
  [
    "Empresa",
    ["Sobre a ATLAS", "/sobre"],
    ["Central de ajuda", "#ajuda"],
    ["API", "/api"],
    ["Baixar para Windows", "/windows"],
    ["Transparência e suporte", "/transparencia"],
    ["camacho.top", "https://camacho.top"],
  ],
  [
    "Legal e contato",
    ["Deixe seu depoimento", "/depoimento"],
    ["Privacidade", "/privacidade"],
    ["Termos e pagamentos", "/termos"],
    ["Responsabilidade pelo uso", "/termos#responsabilidade"],
    ["Fale conosco", "/contato"],
    ["Pedidos de remoção", "/remocao"],
  ],
] as const;
export function Information() {
  return (
    <>
      <section className="section references" id="fontes">
        <div className="wrap split">
          <div className="resource-library">
            <span className="resource-kicker">
              <BookOpen /> Fontes da Juris
            </span>
            <h2>
              Confira <em>a origem.</em>
            </h2>
            <p>
              Use estas referências para revisar a resposta antes de finalizar a
              peça.
            </p>
            <ScenePhoto name="biblioteca" />
          </div>
          <div>
            {sources.map(([title, desc, url], i) => {
              const Icon = [BookMarked, FileSearch, Landmark, ShieldCheck][i];
              return (
                <a
                  className="sourceitem"
                  key={title}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon />
                  <div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                  <ArrowUpRight />
                </a>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section people">
        <div className="wrap">
          <span className="resource-kicker">
            <MessagesSquare /> Depoimentos
          </span>
          <h2>
            Na rotina <em>de quem usa.</em>
          </h2>
          <div className="trio">
            {quotes.map(([name, role, quote]) => (
              <figure key={name}>
                <span aria-hidden="true">“</span>
                <blockquote>{quote}</blockquote>
                <figcaption>
                  <span aria-hidden="true">
                    {name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div>
                    <b>{name}</b>
                    {role}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <a
            className="quote-source"
            href={atlas}
            target="_blank"
            rel="noreferrer"
          >
            Ver depoimentos originais <ArrowUpRight />
          </a>
        </div>
      </section>
    </>
  );
}
export function Help({ open }: { open: (name: string) => void }) {
  return (
    <section className="section privacy" id="privacidade">
      <div className="wrap split">
        <div>
          <h2>
            Segurança <em>e privacidade.</em>
          </h2>
          <p>
            Proteja seu acesso, veja quais dados ficam na conta e mantenha uma
            cópia dos seus documentos.
          </p>
          <button className="cta" onClick={() => open("Segurança e dados")}>
            Gerenciar segurança <ArrowRight />
          </button>
          <Link className="privacy-guide" href="/privacidade">
            Política de privacidade <ArrowRight />
          </Link>
        </div>
        <div className="trust">
          <div>
            <ShieldCheck />
            <h3>LGPD e seus dados</h3>
            <p>
              Baixe uma cópia dos dados ou exclua sua conta. Para outros
              pedidos, <Link href="/contato">fale com a equipe</Link>.
            </p>
          </div>
          <div>
            <LockKeyhole />
            <h3>Verificação em duas etapas</h3>
            <p>
              Use um aplicativo autenticador para confirmar o acesso e guarde os
              códigos de recuperação.
            </p>
          </div>
          <div>
            <CreditCard />
            <h3>Pagamento pelo Asaas</h3>
            <p>
              A contratação continua no site principal. Informe seus dados de
              pagamento no ambiente de cobrança do Asaas.{" "}
              <Link href="/planos">Ver planos</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Questions() {
  const [term, search] = useState("");
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("resposta-")) return;
    const detail = document.getElementById(id)?.closest("details");
    if (detail) {
      detail.open = true;
      detail.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, []);
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const matches = faq.filter(([, q, a]) =>
    normalize(term)
      .split(/\s+/)
      .every((word) => normalize(q + " " + a).includes(word)),
  );
  return (
    <section className="section questions" id="duvidas">
      <div className="wrap split">
        <div>
          <h1>
            Como podemos{" "}
            <em>
              <AnimatedHero
                phrases={["ajudar?", "te orientar?", "tirar dúvidas?"]}
              />
            </em>
          </h1>
          <p>
            Encontre respostas sobre sua conta, os planos e a privacidade dos
            documentos.
          </p>
          <div className="help-search">
            <Search />
            <input
              type="text"
              aria-label="Buscar nas perguntas"
              value={term}
              placeholder="Busque por assunto…"
              onChange={(e) => search(e.target.value)}
            />
            {term && (
              <button aria-label="Limpar pesquisa" onClick={() => search("")}>
                <X />
              </button>
            )}
          </div>
          <div
            className="help-topics"
            role="group"
            aria-label="Assuntos frequentes"
          >
            {["Cartão", "Cancelamento", "Conversas"].map((topic) => (
              <button
                key={topic}
                aria-pressed={normalize(term) === normalize(topic)}
                onClick={() =>
                  search(normalize(term) === normalize(topic) ? "" : topic)
                }
              >
                {topic}
              </button>
            ))}
          </div>
          <a
            className="subaction"
            href="https://wa.me/5561986751463"
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle /> Falar pelo WhatsApp <ArrowUpRight />
          </a>
        </div>
        <div className="answers">
          <h2 aria-live="polite">
            {term.trim()
              ? matches.length === 1
                ? "1 resposta"
                : matches.length + " respostas"
              : "Perguntas frequentes"}
          </h2>
          {!matches.length && (
            <div className="no-result">
              <p>Tente uma palavra como “cartão”, “conta” ou “assinatura”.</p>
              <button onClick={() => search("")}>Ver todas as perguntas</button>
            </div>
          )}
          {matches.map(([Icon, q, a]) => (
            <details key={q} open={!!term.trim()}>
              <summary>
                <Icon className="topic-icon" aria-hidden="true" />
                {q}
                <ChevronDown aria-hidden="true" />
              </summary>
              <p
                id={
                  "resposta-" + topics[faq.findIndex((item) => item[1] === q)]
                }
              >
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
const destinations: Record<string, string> = {
  "/sobre": "/sobre",
  "/contato": "/contato",
  "/privacidade": "/privacidade",
  "/termos": "/termos",
  "/termos#responsabilidade": "/termos#responsabilidade",
  "#inicio": "/",
  "#ajuda": "/ajuda",
  "#minuta": "/#minuta",
  "#oab": "/academy#simulado",
  "#cursos": "/academy#cursos",
  "#planos": "/planos",
  "#fontes": "/recursos#fontes",
  "#voice": "/recursos#voice",
};

function FooterColumn({
  group,
  index,
}: {
  group: (typeof groups)[number];
  index: number;
}) {
  const [title, ...links] = group;
  const [expanded, setExpanded] = useState(false);
  const id = "atlas-footer-group-" + index;
  return (
    <div
      className="atlas-foot-col mrf-r"
      style={{ "--d": 670 + index * 90 } as React.CSSProperties}
    >
      <h3>
        <span>{title}</span>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {title}
          <ChevronDown />
        </button>
      </h3>
      <ul id={id} data-expanded={expanded}>
        {links.map(([label, path]) => {
          const local = Object.hasOwn(destinations, path);
          const href = local
            ? destinations[path]
            : path.startsWith("/")
              ? atlas + path
              : path;
          return (
            <li key={label}>
              <a
                className="mrf-link"
                href={href}
                target={local ? undefined : "_blank"}
                rel={local ? undefined : "noreferrer"}
              >
                {label}
                {!local && <ArrowUpRight aria-hidden="true" />}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Footer({
  night,
  brand,
  signedIn,
  start,
}: {
  night: boolean;
  brand: ReactNode;
  signedIn: boolean;
  start: () => void;
}) {
  const [notice, setNotice] = useState("");
  return (
    <MeadowRiseFooter
      preset={night ? "moonlit" : "meadow"}
      heading={"Inteligência de apoio.\n*Decisões humanas.*"}
      subheading={
        signedIn
          ? "Continue sua conversa com a Atlas."
          : "3 respostas grátis por dia. Sem cartão."
      }
      cta={{
        label: signedIn ? "Abrir o chat" : "Criar conta grátis",
        onClick: start,
      }}
    >
      <div className="atlas-foot-main">
        <div
          className="atlas-foot-brand mrf-r"
          style={{ "--d": 510 } as React.CSSProperties}
        >
          <Link aria-label="Página inicial do Atlas" prefetch={false} href="/">
            {brand}
          </Link>
          <a className="atlas-foot-email" href="mailto:camacho@atlasbr.top">
            <Mail />
            camacho@atlasbr.top
          </a>
          <a
            className="atlas-whatsapp"
            href="https://wa.me/5561986751463"
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle />
            Falar no WhatsApp <ArrowUpRight />
          </a>
        </div>
        <nav aria-label="Links do rodapé" className="atlas-foot-groups">
          {groups.map((group, i) => (
            <FooterColumn key={group[0]} group={group} index={i} />
          ))}
        </nav>
      </div>
      <div
        className="atlas-foot-end mrf-r"
        style={{ "--d": 1100 } as React.CSSProperties}
      >
        <div className="atlas-foot-line">
          <span>São Paulo, Brasil · Fundador e CEO Lucas Camacho</span>
          <details>
            <summary>
              <Settings2 />
              Configurações de cookies <ChevronDown />
            </summary>
            <div className="atlas-cookie-copy">
              <p>
                Esta prévia usa apenas o cookie da sessão. O tema do chat e o
                progresso do simulado ficam salvos neste navegador.
              </p>
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem(progressKey);
                    setNotice("Progresso apagado neste navegador.");
                  } catch {
                    setNotice(
                      "Não foi possível acessar o armazenamento do navegador.",
                    );
                    return;
                  }
                  window.dispatchEvent(new Event("atlas:reset-quiz"));
                  document
                    .getElementById("simulado")
                    ?.scrollIntoView({ block: "center" });
                }}
              >
                Apagar progresso do simulado
              </button>
              <span role="status">{notice}</span>
            </div>
          </details>
          <a
            href="#inicio"
            aria-label="Voltar ao topo"
            title="Voltar ao topo"
            className="atlas-to-top"
          >
            <ArrowUp />
          </a>
        </div>
        <div className="atlas-foot-fine">
          <small>
            © 2026 ATLAS · Lucas Camacho. Todos os direitos reservados.
          </small>
          <small className="atlas-credits">
            Fotografias via{" "}
            <a
              href="https://unsplash.com/license"
              rel="noreferrer"
              target="_blank"
            >
              Unsplash
            </a>{" "}
            · Benja Godin, Andrea Stuart, Valentin Tatarnikov, Zoshua Colah e
            Nadine E.
          </small>
        </div>
      </div>
    </MeadowRiseFooter>
  );
}
