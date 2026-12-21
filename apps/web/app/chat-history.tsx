"use client";
import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Expand,
  History,
  MessageCircle,
  PenLine,
  Search,
  Pin,
  PinOff,
  Trash2,
  X,
  ArrowUpRight,
  Paperclip,
  SearchX,
} from "lucide-react";
import { Flip } from "gsap/dist/Flip";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import type { Thread } from "./conversation";
import type { NavActions } from "./chat-navigation";

gsap.registerPlugin(Flip);
export type Hit = { thread: Thread; turn?: number; snippet: string };
type Props = Pick<NavActions, "user" | "run" | "error"> & {
  busy: boolean;
  current?: Thread;
  visit: (hit: Hit) => void;
  remove: (thread: Thread) => Promise<void>;
};
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
const filters = ["Todas", "Fixadas", "Rascunhos", "Com anexos"];
function lookup(thread: Thread, q: string): Hit | undefined {
  const { messages, draft, title } = thread;
  const fallback = draft || messages.at(-1)?.content || "";
  if (!q) return { thread, snippet: fallback === title ? "" : fallback };
  for (const [turn, m] of messages.entries()) {
    if (fold(m.content).includes(q))
      return { thread, turn, snippet: m.content };
    if (m.file && fold(m.file).includes(q))
      return { thread, turn, snippet: m.file };
  }
  if (fold(draft).includes(q) || fold(title).includes(q))
    return { thread, snippet: draft };
}
function highlight(value: string, q: string, max: number) {
  const s = value.normalize("NFC").replace(/\s+/g, " ");
  const i = q ? fold(s).indexOf(q) : -1;
  if (i < 0) return s;
  const start = Math.max(0, i - Math.floor(max * 0.26));
  return (
    <>
      {start > 0 ? "…" : ""}
      {s.slice(start, i)}
      <mark>{s.slice(i, i + q.length)}</mark>
      {s.slice(i + q.length, i + q.length + max)}
    </>
  );
}
const clock = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});
const date = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
});
function group(t: Thread) {
  if (t.pinned) return "Fixadas";
  const now = new Date();
  const day = now.setHours(0, 0, 0, 0);
  return t.updated >= day
    ? "Hoje"
    : t.updated >= now.setDate(now.getDate() - 1)
      ? "Ontem"
      : t.updated >= now.setDate(now.getDate() - 5)
        ? "Últimos 7 dias"
        : "Anteriores";
}
export function WorkspaceDialog({
  label,
  close,
  variant,
  children,
}: {
  label: string;
  close: () => void;
  variant: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { contextSafe } = useGSAP(
    () => {
      const el = ref.current!;
      el.showModal();
      el.querySelector<HTMLElement>("[data-initial]")?.focus({
        preventScroll: true,
      });
      if (matchMedia(allowMotion).matches) {
        gsap
          .timeline({
            defaults: { ease: "power3.out", clearProps: "transform,opacity" },
          })
          .from(el, { y: 18, scale: 0.976, opacity: 0, duration: 0.36 })
          .from(
            el.querySelectorAll("[data-enter]"),
            { y: 9, opacity: 0, stagger: 0.05, duration: 0.32 },
            0.07,
          );
      }
      return () => el.close();
    },
    { scope: ref },
  );
  const leave = contextSafe((el: HTMLDialogElement | null) => {
    if (!matchMedia(allowMotion).matches) {
      close();
      return;
    }
    gsap.to(el, {
      opacity: 0,
      y: 10,
      scale: 0.99,
      overwrite: true,
      duration: 0.16,
      ease: "power2.in",
      onComplete: close,
    });
  });
  const exit = () => leave(ref.current);
  return (
    <dialog
      ref={ref}
      className={"chat-window " + variant}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
    >
      <button className="cw-close" aria-label="Fechar" onClick={exit}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
function useThreadResults(
  threads: Thread[] | undefined,
  filter: number,
  q: string,
) {
  return useMemo(
    () =>
      threads?.flatMap((t) => {
        if (
          (filter === 1 && !t.pinned) ||
          (filter === 2 && !t.draft) ||
          (filter === 3 && !t.messages.some((m) => m.file))
        )
          return [];
        return lookup(t, q) ?? [];
      }) ?? [],
    [threads, filter, q],
  );
}

function Results({
  expanded = false,
  initial = "",
  ...props
}: Props & {
  expanded?: boolean;
  initial?: string;
  expand?: (q: string) => void;
  remember?: (q: string) => void;
}) {
  const { user, current, busy, visit, remove, run } = props;
  const [term, setTerm] = useState(initial),
    [filter, setFilter] = useState(0);
  const box = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const q = fold(term.trim());
  const reorder = useRef<ReturnType<typeof Flip.getState> | null>(null);
  async function pin(t: Thread) {
    if (box.current && matchMedia(allowMotion).matches && filter === 0)
      reorder.current = Flip.getState(box.current.querySelectorAll(".hs-row"));
    if (!(await run({ action: "pinThread", id: t.id, pinned: !t.pinned })))
      reorder.current = null;
  }
  const hits = useThreadResults(user?.threads, filter, q);
  const sequence = hits
    .map((h) => h.thread.id + ":" + h.thread.pinned)
    .join(",");
  useGSAP(
    () => {
      const list = box.current!;
      list.scrollTop = 0;
      if (!matchMedia(allowMotion).matches) return;
      if (reorder.current) {
        Flip.from(reorder.current, {
          duration: 0.46,
          ease: "power3.inOut",
          prune: true,
        });
        reorder.current = null;
        return;
      }
      const items = Array.from(
        list.querySelectorAll(".hs-row,.hs-empty"),
      ).slice(0, 10);
      if (items.length)
        gsap.from(items, {
          x: expanded ? 0 : -5,
          y: expanded ? 7 : 0,
          opacity: 0.35,
          stagger: 0.021,
          duration: 0.25,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
    },
    { scope: box, dependencies: [sequence, filter], revertOnUpdate: true },
  );
  function clear() {
    props.remember?.("");
    setTerm("");
    input.current?.focus();
  }
  function keys(e: KeyboardEvent) {
    if (e.key === "Escape" && term) {
      e.preventDefault();
      e.stopPropagation();
      clear();
      return;
    }
    if (
      !["ArrowDown", "ArrowUp", "Enter"].includes(e.key) ||
      busy ||
      e.nativeEvent.isComposing
    )
      return;
    if (e.key === "Enter") {
      if (e.target === input.current && hits.length) {
        e.preventDefault();
        visit(hits[0]);
      }
      return;
    }
    const rows = Array.from(
      box.current!.querySelectorAll<HTMLButtonElement>(".hs-open"),
    );
    const n = rows.indexOf(e.target as HTMLButtonElement);
    if (n < 0 && e.target !== input.current) return;
    e.preventDefault();
    const i = e.key === "ArrowDown" ? n + 1 : n - 1;
    (i < 0 || i >= rows.length ? input.current : rows[i])?.focus();
  }
  return (
    <div className="hs-search" onKeyDown={keys}>
      <div className="find-thread" data-enter>
        <Search />
        <input
          ref={input}
          data-initial
          type="text"
          aria-label="Buscar conversas"
          placeholder={
            expanded ? "Título, mensagem ou anexo" : "Buscar conversas"
          }
          value={term}
          maxLength={200}
          onChange={(e) => {
            props.remember?.(e.target.value);
            setTerm(e.target.value);
          }}
        />
        {term ? (
          <button onClick={clear} aria-label="Limpar busca">
            <X />
          </button>
        ) : (
          !expanded && (
            <button
              onClick={() => props.expand?.(term)}
              title="Ampliar busca (Ctrl + Shift + K)"
              aria-label="Ampliar busca"
            >
              <Expand />
            </button>
          )
        )}
      </div>
      {expanded && (
        <div data-enter className="hs-filters">
          {filters.map((name, i) => (
            <button
              key={name}
              onClick={() => setFilter(i)}
              aria-pressed={filter === i}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div ref={box} className="hs-list">
        {hits.length ? (
          hits.map((hit, i) => {
            const t = hit.thread,
              section = group(t),
              Icon = t.pinned
                ? Pin
                : t.messages.length
                  ? MessageCircle
                  : PenLine;
            const stamp = new Date(t.updated);
            return (
              <div key={t.id}>
                {(!i || section !== group(hits[i - 1].thread)) && (
                  <div className="hs-date">{section}</div>
                )}
                <div
                  className="hs-row"
                  data-flip-id={(expanded ? "full-" : "rail-") + t.id}
                  data-selected={current?.id === t.id}
                >
                  <button
                    className="hs-open"
                    disabled={busy}
                    aria-current={current?.id === t.id ? "true" : undefined}
                    onClick={() => visit(hit)}
                    title={t.title}
                    aria-label={t.title}
                  >
                    <Icon />
                    <span className="hs-main">
                      <b>{highlight(t.title, q, 24)}</b>
                      {(expanded || q) && hit.snippet && (
                        <small>
                          {highlight(hit.snippet, q, expanded ? 110 : 32)}
                        </small>
                      )}
                    </span>
                    {expanded && (
                      <span className="hs-time">
                        {t.messages.some((m) => m.file) && <Paperclip />}
                        {section === "Hoje"
                          ? clock.format(stamp)
                          : date.format(stamp)}
                      </span>
                    )}
                  </button>
                  {expanded && (
                    <>
                      <button
                        className="hs-tool"
                        aria-label={
                          (t.pinned ? "Desafixar " : "Fixar ") + t.title
                        }
                        title={t.pinned ? "Desafixar" : "Fixar"}
                        disabled={busy}
                        onClick={() => pin(t)}
                      >
                        {t.pinned ? <PinOff /> : <Pin />}
                      </button>
                      <button
                        className="hs-tool hs-trash"
                        disabled={busy}
                        aria-label={"Excluir " + t.title}
                        title="Excluir conversa"
                        onClick={() => remove(t)}
                      >
                        <Trash2 />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="hs-empty" role="status">
            <SearchX />
            <span>
              {q
                ? "Nenhuma conversa encontrada."
                : "Nenhuma conversa neste filtro."}
            </span>
            <button
              onClick={() => {
                clear();
                setFilter(0);
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>
      {expanded && (
        <div className="hs-foot">
          <span role="status">
            {hits.length} {hits.length === 1 ? "conversa" : "conversas"}
          </span>
          <span>↑ ↓ Navegar　↵ Abrir　Esc Fechar</span>
        </div>
      )}
      {expanded && props.error && <p role="alert">{props.error}</p>}
    </div>
  );
}
export function ChatHistory(
  props: Props & { expand: (text: string) => void; login: () => void },
) {
  const count = props.user?.threads.length ?? 0;
  const [query, remember] = useState("");
  return (
    <div className="archive">
      <div className="hs-top">
        <h2>
          <History />
          Histórico
        </h2>
        {!!count && (
          <button
            disabled={props.busy}
            aria-keyshortcuts="Control+Shift+k Meta+Shift+k"
            onClick={() => props.expand(query)}
          >
            Ver tudo
            <ArrowUpRight />
          </button>
        )}
      </div>
      {count ? (
        <div className="hs-wrap">
          <Results {...props} remember={remember} />
        </div>
      ) : (
        <div className="hs-intro">
          {props.user ? (
            "Suas conversas e rascunhos salvos vão aparecer aqui."
          ) : (
            <>
              <p>Retome suas conversas e encontre rascunhos.</p>
              <button onClick={props.login}>
                Entrar para ver histórico <ArrowUpRight />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
export function HistorySearch(
  props: Props & { initial: string; close: () => void },
) {
  return (
    <WorkspaceDialog
      label="Histórico de conversas"
      close={props.close}
      variant="hs-window"
    >
      <h2 data-enter>Histórico de conversas</h2>
      <Results {...props} expanded />
    </WorkspaceDialog>
  );
}
