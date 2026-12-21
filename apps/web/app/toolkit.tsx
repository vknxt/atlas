import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  FileUp,
  Check,
  Copy,
  Search,
  X,
  BookOpen,
  LockKeyhole,
  ChevronRight,
  Download,
  Eye,
  GitCompareArrows,
  Undo2,
} from "lucide-react";
import { diffWordsWithSpace } from "diff";
import { redact } from "./redact";
import type { Project } from "./search";
import { readFile } from "./files";
import { useToolMotion, useStudyMotion, useReveal } from "./tool-motion";

import { tools } from "./tool-list";
import "./toolkit.css";
export function ToolPanel({
  title,
  choose,
  start,
  append = false,
}: {
  title: string;
  choose: (name: string) => void;
  start: Start;
  append?: boolean;
}) {
  const active = tools.findIndex((t) => t.title === title);
  const box = useToolMotion(active);
  const [visited, visit] = useState(() => [title]);
  const [query, setQuery] = useState("");
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const aliases = [
    "peça inicial petição documento",
    "flashcards oab questões",
    "diferenças contratos alterações",
    "cpf anonimizar cnpj proteção privacidade",
  ];
  const results = tools.filter((tool, i) =>
    norm(query.trim())
      .split(/\s+/)
      .every((word) =>
        norm([tool.title, tool.description, aliases[i]].join(" ")).includes(
          word,
        ),
      ),
  );
  function go(name: string) {
    visit((items) => (items.includes(name) ? items : [...items, name]));
    setQuery("");
    choose(name);
  }
  return (
    <div className="tool-surface" ref={box}>
      {active >= 0 && (
        <div
          className="tool-tabs"
          role="group"
          aria-label="Alternar ferramenta"
        >
          <i
            aria-hidden="true"
            style={{ transform: "translateX(" + active * 100 + "%)" }}
          />
          {tools.map(({ short, icon: Icon, title: name }, i) => (
            <button
              key={name}
              type="button"
              aria-label={"Ir para " + name}
              aria-pressed={active === i}
              onClick={() => go(name)}
            >
              <Icon />
              {short}
            </button>
          ))}
        </div>
      )}
      <div className="tool-viewport">
        <div className="tool-pages">
          <div
            hidden={active !== -1}
            inert={active !== -1}
            data-page="-1"
            className="toolkit"
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              const buttons = Array.from(
                e.currentTarget.querySelectorAll<HTMLButtonElement>(
                  ".tool-choice",
                ),
              );
              if (!buttons.length) return;
              e.preventDefault();
              const at = buttons.findIndex((b) => b === e.target);
              const next =
                at < 0
                  ? e.key === "ArrowDown"
                    ? 0
                    : buttons.length - 1
                  : (at + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
                    buttons.length;
              buttons[next].focus();
            }}
          >
            <div className="with-icon tool-search">
              <Search />
              <input
                type="search"
                autoFocus={active === -1}
                aria-label="Buscar ferramentas"
                placeholder="Buscar por nome ou tarefa…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results.length === 1) {
                    e.preventDefault();
                    go(results[0].title);
                  }
                  if (e.key === "Escape" && query) {
                    e.preventDefault();
                    setQuery("");
                  }
                }}
              />
              {query && (
                <button
                  aria-label="Limpar pesquisa"
                  onClick={() => setQuery("")}
                >
                  <X />
                </button>
              )}
            </div>
            {!results.length && (
              <p role="status">
                Nenhuma ferramenta encontrada. Tente “contrato” ou “OAB”.
              </p>
            )}
            <div className="tool-grid">
              {results.map(({ title, icon: Icon, description }) => (
                <button
                  className="tool-choice"
                  data-tool={tools.findIndex((item) => item.title === title)}
                  key={title}
                  onClick={() => go(title)}
                >
                  <span className="tool-icon">
                    <Icon />
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>
            <small className="tool-note">
              <LockKeyhole />
              {append
                ? "Só o que você adicionar à revisão será salvo com o projeto."
                : "Suas edições ficam nesta janela. Exporte o que quiser guardar antes de fechar."}
            </small>
          </div>
          {tools.map(
            ({ title: name }, i) =>
              visited.includes(name) && (
                <div
                  hidden={title !== name}
                  inert={title !== name}
                  data-page={i}
                  key={name}
                  className="tool-body"
                >
                  {i === 0 ? (
                    <Draft start={start} append={append} />
                  ) : i === 1 ? (
                    <Practice />
                  ) : i === 2 ? (
                    <Compare start={start} append={append} />
                  ) : (
                    <PrivacyTool />
                  )}
                </div>
              ),
          )}
        </div>
      </div>
    </div>
  );
}
type Start = (project: Project) => void;
function Draft({ start, append }: { start: Start; append: boolean }) {
  const labels = ["Fatos", "Fundamentos", "Pedidos"] as const;
  const [fields, setFields] = useState({
    Título: "",
    Fatos: "",
    Fundamentos: "",
    Pedidos: "",
  });
  const [show, preview] = useState(false);
  const previewRef = useReveal<HTMLElement>(show);
  const filled = labels.filter((key) => fields[key].trim()).length;
  const title = fields.Título.trim() || "Minuta";
  const note = labels
    .map(
      (label) =>
        "## " + label + "\n\n" + (fields[label].trim() || "[Preencher]"),
    )
    .join("\n\n");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start({ id: 0, title, note, docs: [], version: 0 });
      }}
    >
      <div className="draft-bar">
        <small>
          Comece pelos fatos. As seções vazias ficam marcadas para completar
          depois.
        </small>
        <button
          type="button"
          aria-expanded={show}
          onClick={() => preview(!show)}
        >
          <Eye />
          {show ? "Editar texto" : "Prévia"}
        </button>
      </div>
      <div className="draft-meter" role="status">
        <span>{filled} de 3 seções preenchidas</span>
        {labels.map((key) => (
          <i key={key} data-filled={!!fields[key].trim()} />
        ))}
      </div>
      {show && (
        <article ref={previewRef} className="draft-preview">
          <h3>{title}</h3>
          {labels.map((label, i) => (
            <div key={label}>
              <strong>
                {["I", "II", "III"][i]}. {label}
              </strong>
              {fields[label].trim() || <mark>[Preencher]</mark>}
            </div>
          ))}
        </article>
      )}
      <div hidden={show}>
        <div className="draft-fields">
          <label>
            Título
            <input
              name="Título"
              value={fields.Título}
              onChange={(e) => setFields({ ...fields, Título: e.target.value })}
              placeholder="Minuta"
              maxLength={120}
            />
          </label>
          {labels.map((l, i) => (
            <label key={l}>
              {l}
              <textarea
                name={l}
                value={fields[l]}
                onChange={(e) => setFields({ ...fields, [l]: e.target.value })}
                rows={i === 0 ? 4 : 3}
                required={!i && !show}
                maxLength={20000}
                placeholder={
                  [
                    "Descreva os acontecimentos em ordem.",
                    "Inclua as fontes que você conferiu.",
                    "Liste os pedidos em tópicos.",
                  ][i]
                }
              />
            </label>
          ))}
        </div>
      </div>
      <button className="primary" disabled={!fields.Fatos.trim()}>
        {append ? "Adicionar à revisão" : "Abrir no editor"} <ChevronRight />
      </button>
    </form>
  );
}
function textFile(text: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

export function Mask({
  body,
  apply,
}: {
  body: string;
  apply?: (text: string) => void;
}) {
  const [terms, setTerms] = useState("");
  const [copyState, copyNotice] = useState("");
  useEffect(() => {
    if (!copyState) return;
    const id = setTimeout(() => copyNotice(""), 2500);
    return () => clearTimeout(id);
  }, [copyState]);
  const result = useMemo(() => redact(body, terms), [body, terms]);
  const summary = useReveal(result.total);
  return (
    <div className="mask">
      <small>
        Procura CPF, CNPJ numérico, número de processo, telefone e e-mail.
        Confira a prévia para identificar dados que ficaram visíveis ou
        substituições indevidas.
      </small>
      <label>
        Nomes ou termos a ocultar
        <textarea
          spellCheck={false}
          rows={2}
          maxLength={800}
          placeholder="Um por linha, incluindo variações"
          value={terms}
          onChange={(e) => setTerms(e.target.value)}
        />
      </label>
      <div className="summary" role="status" ref={summary}>
        <b>
          {result.total === 1
            ? "1 substituição"
            : result.total + " substituições"}
        </b>
        {result.counts.map(([kind, n]) => (
          <span key={kind}>
            {kind} · {n}
          </span>
        ))}
      </div>
      <label>
        Prévia do texto
        <textarea rows={6} readOnly value={result.text} />
      </label>
      {apply ? (
        <button
          type="button"
          className="primary"
          disabled={!result.total || result.text.length > 500000}
          onClick={() => apply(result.text)}
        >
          <Check />
          Usar texto revisado
        </button>
      ) : (
        <div className="mask-export">
          <button
            type="button"
            disabled={!result.total}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(result.text);
                copyNotice("Texto copiado.");
              } catch {
                copyNotice("Selecione a prévia para copiar.");
              }
            }}
          >
            <Copy />
            Copiar prévia
          </button>
          <button
            type="button"
            className="primary"
            disabled={!body.trim() || !result.total}
            onClick={() => textFile(result.text, "texto-revisado.txt")}
          >
            <Download />
            Baixar texto revisado
          </button>
          {copyState && <small role="status">{copyState}</small>}
        </div>
      )}
      {apply && result.text.length > 500000 && (
        <p role="alert">
          A prévia ultrapassa 500 mil caracteres. Reduza o texto antes de
          aplicar.
        </p>
      )}
    </div>
  );
}
export function FilePicker({
  disabled,
  read,
}: {
  disabled: boolean;
  read: (file: File) => Promise<void>;
}) {
  const [name, setName] = useState("");
  return (
    <label className="document-picker">
      <input
        type="file"
        aria-label="Arquivo PDF, TXT ou MD"
        accept=".pdf,.txt,.md"
        disabled={disabled}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          e.target.value = "";
          setName(file.name);
          await read(file);
        }}
      />
      <FileUp />
      <span>
        <strong>{name || "Escolher arquivo"}</strong>
        <small>PDF, TXT ou MD · até 10 MB</small>
      </span>
      <ChevronRight />
    </label>
  );
}
export function PrivacyTool() {
  const [body, setBody] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div className="stack">
      <small>
        O texto é processado neste dispositivo. Você pode baixar uma cópia e
        manter o original.
      </small>
      <FilePicker
        disabled={busy}
        read={async (file) => {
          setBusy(true);
          setError("");
          try {
            const text = await readFile(file);
            if (!text.trim() || text.length > 500000) throw Error();
            setBody(text);
          } catch {
            setError(
              "Use um arquivo com texto extraível de até 10 MB e 500 mil caracteres.",
            );
          } finally {
            setBusy(false);
          }
        }}
      />
      {error && <p role="alert">{error}</p>}
      <label>
        Texto original
        <textarea
          spellCheck={false}
          disabled={busy}
          rows={4}
          maxLength={500000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Cole seu texto ou escolha um arquivo"
        />
      </label>
      {busy ? <p role="status">Lendo arquivo…</p> : <Mask body={body} />}
    </div>
  );
}
function Compare({ start, append }: { start: Start; append: boolean }) {
  const [previous, setPrevious] = useState(""),
    [next, setNext] = useState("");
  const [result, setResult] = useState<ReturnType<typeof diffWordsWithSpace>>(),
    [error, setError] = useState("");
  const changes = useReveal(result);
  const [swaps, swap] = useState(0);
  const pair = useReveal(swaps);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const delta = diffWordsWithSpace(previous, next, {
          maxEditLength: 1800,
          timeout: 700,
        });
        setResult(delta);
        setError(
          delta ? "" : "Muitas diferenças. Compare uma cláusula por vez.",
        );
      }}
    >
      <div className="draft-bar">
        <small>
          Compare até 20 mil caracteres por versão. Confira os efeitos jurídicos
          de cada alteração.
        </small>
        <button
          type="button"
          disabled={!previous && !next}
          onClick={() => {
            swap((n) => n + 1);
            setPrevious(next);
            setNext(previous);
            setResult(undefined);
            setError("");
          }}
        >
          <ArrowLeftRight />
          Inverter
        </button>
      </div>
      <div className="version-pair" ref={pair}>
        <label>
          Versão anterior
          <textarea
            required
            rows={7}
            placeholder="Cole o texto original"
            maxLength={20000}
            value={previous}
            onChange={(e) => {
              setPrevious(e.target.value);
              setResult(undefined);
              setError("");
            }}
          />
        </label>
        <label>
          Versão nova
          <textarea
            required
            rows={7}
            placeholder="Cole o texto alterado"
            maxLength={20000}
            value={next}
            onChange={(e) => {
              setNext(e.target.value);
              setResult(undefined);
              setError("");
            }}
          />
        </label>
      </div>
      <button disabled={!previous.trim() || !next.trim()} className="primary">
        <GitCompareArrows />
        Comparar textos
      </button>
      {error && <p role="alert">{error}</p>}
      {result && (
        <div role="status" className="changes" ref={changes}>
          {previous === next ? (
            <strong>Textos idênticos.</strong>
          ) : (
            <>
              <div className="row">
                <del>Removidos · {result.filter((p) => p.removed).length}</del>
                <ins>Adicionados · {result.filter((p) => p.added).length}</ins>
              </div>
              <div className="delta">
                {result.map((part, i) =>
                  part.added ? (
                    <ins key={i}>{part.value}</ins>
                  ) : part.removed ? (
                    <del key={i}>{part.value}</del>
                  ) : (
                    part.value
                  ),
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  start({
                    id: 0,
                    title: "Comparação de versões",
                    version: 0,
                    note: next,
                    docs: [
                      { id: 1, title: "Versão anterior", body: previous },
                      { id: 2, title: "Versão nova", body: next },
                    ],
                  })
                }
              >
                {append
                  ? "Adicionar versão nova à revisão"
                  : "Revisar versão nova"}{" "}
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      )}
    </form>
  );
}
type Card = { front: string; back: string };
export function Practice() {
  const [source, edit] = useState(""),
    [cards, deal] = useState<Card[]>([]),
    [again, retry] = useState<Card[]>([]),
    [index, advance] = useState(0),
    [visible, reveal] = useState(false);
  const cardRef = useStudyMotion(index, visible, cards);
  const parsed = source
    .split("\n")
    .filter((x) => x.trim())
    .map((line) => {
      const at = line.indexOf("|");
      return {
        front: at < 0 ? "" : line.slice(0, at).trim(),
        back: line.slice(at + 1).trim(),
      };
    });
  const invalid = parsed.findIndex((c) => !c.front || !c.back);
  function begin(items: Card[]) {
    deal(items);
    retry([]);
    advance(0);
    reveal(false);
  }
  if (!cards.length)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          begin(parsed);
        }}
      >
        <div className="draft-bar">
          <small>
            Monte seus cartões de estudo com as próprias anotações. Separe
            pergunta e resposta com a barra vertical (|).
          </small>
          <button
            type="button"
            disabled={!!source.trim()}
            onClick={() =>
              edit(
                "O que organizar em uma cronologia? | Os fatos e suas datas.\nComo conferir uma citação? | Consulte a fonte original e verifique o trecho.",
              )
            }
          >
            <BookOpen />
            Usar exemplo
          </button>
        </div>
        <label>
          Uma pergunta por linha
          <textarea
            value={source}
            onChange={(e) => edit(e.target.value)}
            required
            rows={7}
            maxLength={20000}
            placeholder="Pergunta | Resposta"
          />
        </label>
        <small role="status">
          {invalid !== -1
            ? "Confira o cartão " + (invalid + 1) + ". Preencha os dois lados."
            : parsed.length === 1
              ? "1 cartão pronto"
              : parsed.length + " cartões prontos"}
        </small>
        <button className="primary" disabled={invalid !== -1 || !parsed.length}>
          Iniciar treino
        </button>
      </form>
    );
  const card = cards[index];
  if (!card)
    return (
      <div className="stack">
        <h3>Rodada concluída</h3>
        <p>
          Você marcou {cards.length - again.length} de {cards.length} para
          concluir e {again.length} para revisar.
        </p>
        {!!again.length && (
          <button className="primary" onClick={() => begin(again)}>
            Repetir pendentes
          </button>
        )}
        <button onClick={() => begin(parsed)}>Recomeçar todos</button>
        <button onClick={() => begin([])}>Editar cartões</button>
      </div>
    );
  return (
    <div className="stack" aria-live="polite">
      <small>
        Cartão {index + 1} de {cards.length}
      </small>
      <progress aria-label="Progresso" max={cards.length} value={index + 1} />
      <div className="study" ref={cardRef}>
        <div className="study-face" aria-hidden={visible}>
          <small>Pergunta</small>
          <h3>{card.front}</h3>
        </div>
        <div className="study-face study-back" aria-hidden={!visible}>
          <small>Resposta</small>
          <h3>{card.back}</h3>
        </div>
      </div>
      {visible ? (
        <div className="row">
          <button
            onClick={() => {
              retry([...again, card]);
              reveal(false);
              advance(index + 1);
            }}
          >
            <Undo2 />
            Rever
          </button>
          <button
            className="primary"
            onClick={() => {
              reveal(false);
              advance(index + 1);
            }}
          >
            <Check />
            Lembrei
          </button>
        </div>
      ) : (
        <button className="primary" onClick={() => reveal(true)}>
          <Eye />
          Mostrar resposta
        </button>
      )}
      <button onClick={() => begin([])}>Editar cartões</button>
    </div>
  );
}
