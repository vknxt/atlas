"use client";
import "./agenda.css";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FolderOpen,
  Plus,
  Scale,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Flip } from "gsap/dist/Flip";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import type { Entry, NavActions } from "./chat-navigation";

gsap.registerPlugin(Flip);
export type Section = "Prazos" | "Processos";
type Props = Pick<NavActions, "user" | "run" | "error"> & {
  section: Section;
  rows: Entry[];
  setTemporary: (rows: Entry[]) => void;
  night: boolean;
  busy: boolean;
  close: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (date: Date) =>
  String(date.getFullYear()).padStart(4, "0") +
  "-" +
  pad(date.getMonth() + 1) +
  "-" +
  pad(date.getDate());
const asDate = (value: string) => new Date(value + "T12:00:00");
const fullDate = (s: string) => s.split("-").reverse().join("/");
const monthName = (d: Date) =>
  d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
const cnjFormat = (value: string) =>
  value.replace(
    /^(\d{7})(\d{2})(\d{4})(\d)(\d{2})(\d{4})$/,
    "$1-$2.$3.$4.$5.$6",
  );
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function compare(a: Entry, b: Entry) {
  return (
    a.done - b.done || (a.due || "").localeCompare(b.due || "") || b.id - a.id
  );
}
function dueLabel(due: string, today: string) {
  if (due === today) return "Hoje";
  const tomorrow = asDate(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (due === iso(tomorrow)) return "Amanhã";
  return due.slice(0, 4) === today.slice(0, 4)
    ? asDate(due)
        .toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
        .replace(" de ", " ")
        .replace(".", "")
    : fullDate(due);
}

function Calendar({
  days,
  selected,
  today,
  onSelect,
}: {
  days: Set<string>;
  selected: string;
  today: string;
  onSelect: (date: string) => void;
}) {
  const [month, move] = useState(() =>
    asDate((selected || today).slice(0, 7) + "-01"),
  );
  const end = new Date(month);
  end.setMonth(end.getMonth() + 1, 0);
  const grid = useRef<HTMLDivElement>(null);
  const direction = useRef(1);
  const key = iso(month).slice(0, 7);
  function shift(n: number) {
    direction.current = n;
    const next = new Date(month);
    next.setMonth(next.getMonth() + n);
    if (next.getFullYear() > 0 && next.getFullYear() < 10000) {
      if (selected) onSelect("");
      move(next);
    }
  }
  useGSAP(
    () => {
      if (!grid.current || !matchMedia(allowMotion).matches) return;
      gsap.from(grid.current, {
        opacity: 0.3,
        x: direction.current * 18,
        duration: 0.32,
        ease: "power3.out",
      });
    },
    { dependencies: [key], revertOnUpdate: true },
  );
  return (
    <div className="agenda-calendar">
      <div className="month-head">
        <strong aria-live="polite">{monthName(month)}</strong>
        <button aria-label="Mês anterior" onClick={() => shift(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Próximo mês" onClick={() => shift(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="month-weeks" aria-hidden>
        {["D", "S", "T", "Q", "Q", "S", "S"].map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
      <div ref={grid} className="month-days">
        {Array.from({ length: end.getDate() }, (_, i) => {
          const date = key + "-" + pad(i + 1);
          return (
            <button
              key={date}
              style={
                i === 0 ? { gridColumnStart: month.getDay() + 1 } : undefined
              }
              data-marked={days.has(date)}
              aria-current={date === today ? "date" : undefined}
              aria-pressed={date === selected}
              aria-label={
                fullDate(date) + (days.has(date) ? ", com prazo" : "")
              }
              onClick={() => onSelect(selected === date ? "" : date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="calendar-foot">
        <small>
          <i />
          Prazo pendente
        </small>
        <button
          onClick={() => {
            move(asDate(today.slice(0, 7) + "-01"));
            onSelect(today);
          }}
        >
          Hoje
        </button>
      </div>
    </div>
  );
}

type Draft = {
  id?: number;
  kind: Section;
  label: string;
  value: string;
  caseId: number | null;
};
function EntryForm({
  draft,
  cases,
  save,
  remove,
  cancel,
  busy,
}: {
  draft: Draft;
  cases: Entry[];
  save: (d: Draft) => void;
  remove: (id: number) => void;
  cancel: () => void;
  busy: boolean;
}) {
  const deadline = draft.kind === "Prazos";
  const [data, change] = useState(draft);
  const [deleting, ask] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    field.current?.focus();
  }, []);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!busy && data.label.trim() && !deleting) save(data);
  }
  const noun = deadline ? "prazo" : "processo";
  return (
    <form className="agenda-form" onSubmit={submit}>
      <div className="entry-title">
        <button
          type="button"
          aria-label="Voltar"
          onClick={cancel}
          disabled={busy}
        >
          <ArrowLeft />
        </button>
        <h2>
          {draft.id ? "Editar" : "Novo"} {noun}
        </h2>
      </div>
      <label>
        {deadline ? "Compromisso" : "Identificação"}
        <input
          ref={field}
          required
          maxLength={120}
          value={data.label}
          onChange={(e) => change({ ...data, label: e.target.value })}
          placeholder={
            deadline ? "Ex. Revisar o contrato" : "Ex. Revisão contratual"
          }
        />
      </label>
      {deadline ? (
        <div className="entry-pair">
          <label>
            Data do prazo
            <input
              type="date"
              required
              min="0001-01-01"
              max="9999-12-31"
              value={data.value}
              onChange={(e) => change({ ...data, value: e.target.value })}
            />
          </label>
          <label>
            Processo vinculado
            <select
              aria-label="Processo vinculado"
              value={data.caseId || ""}
              onChange={(e) =>
                change({ ...data, caseId: Number(e.target.value) || null })
              }
            >
              <option value="">Sem vínculo</option>
              {cases
                .filter((r) => !r.done || r.id === data.caseId)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} · {cnjFormat(r.cnj!)}
                  </option>
                ))}
            </select>
          </label>
        </div>
      ) : (
        <label>
          Número CNJ
          <input
            required
            inputMode="numeric"
            pattern="[0-9]{20}|[0-9]{7}-[0-9]{2}[.][0-9]{4}[.][0-9][.][0-9]{2}[.][0-9]{4}"
            title="Use os 20 dígitos do número CNJ"
            maxLength={25}
            value={data.value}
            onChange={(e) => change({ ...data, value: e.target.value })}
            onBlur={() =>
              change({ ...data, value: cnjFormat(data.value.trim()) })
            }
            placeholder="0000000-00.0000.0.00.0000"
          />
        </label>
      )}
      <small>
        {deadline
          ? "Informe uma data já conferida. A agenda não calcula vencimentos."
          : "Confira o número antes de salvar. O Atlas não consulta o tribunal."}{" "}
        Evite dados sensíveis.
      </small>
      {deleting ? (
        <div className="entry-delete" role="alert">
          <p>
            Excluir este {noun}?{" "}
            {!deadline && "Os prazos vinculados serão mantidos."}
          </p>
          <button type="button" disabled={busy} onClick={() => ask(false)}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            className="danger"
            onClick={() => remove(draft.id!)}
          >
            Confirmar exclusão
          </button>
        </div>
      ) : (
        <div className="entry-buttons">
          {draft.id && (
            <button
              className="danger"
              aria-label={"Excluir " + noun}
              type="button"
              disabled={busy}
              onClick={() => ask(true)}
            >
              <Trash2 />
              Excluir
            </button>
          )}
          <button type="button" disabled={busy} onClick={cancel}>
            Cancelar
          </button>
          <button className="primary" disabled={busy || !data.label.trim()}>
            {draft.id ? "Salvar alterações" : "Adicionar " + noun}
          </button>
        </div>
      )}
    </form>
  );
}

export function AgendaDialog({
  section,
  rows,
  setTemporary,
  user,
  busy,
  night,
  run,
  error,
  close,
}: Props) {
  const [tab, switchTab] = useState(section);
  const deadline = tab === "Prazos";
  const [draft, edit] = useState<Draft>();
  const [query, search] = useState("");
  const [filter, filterBy] = useState("all");
  const [day, select] = useState("");
  const [problem, warn] = useState("");
  const [copied, copy] = useState(0);
  const [pending, setPending] = useState<number>();
  const [today, setToday] = useState(() => iso(new Date()));
  const root = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const previousHeight = useRef(0);
  const activeSection = draft?.kind ?? tab;
  function measure() {
    previousHeight.current = root.current?.offsetHeight ?? 0;
  }
  const flip = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const last = useRef<HTMLElement | null>(null);
  const entries = [...rows].sort(compare);
  const deadlines = entries.filter((r) => r.due);
  const cases = entries.filter((r) => r.cnj);
  const caseMap = new Map(cases.map((r) => [r.id, r]));
  const linked = (r: Entry) => (r.caseId ? caseMap.get(r.caseId) : undefined);
  const nextDate = new Map<number, string>();
  for (const row of deadlines)
    if (row.caseId && !row.done && !nextDate.has(row.caseId))
      nextDate.set(row.caseId, row.due!);
  const dates = new Set(deadlines.filter((r) => !r.done).map((r) => r.due!));
  const source = deadline ? deadlines : cases;
  const shown = source.filter((r) => {
    if (day && deadline && r.due !== day) return false;
    if (
      filter === "done"
        ? !r.done
        : filter === "open"
          ? r.done
          : filter === "late"
            ? r.done || !r.due || r.due >= today
            : false
    )
      return false;
    const related = linked(r);
    const code = r.cnj || related?.cnj || "";
    return normalize(
      [
        r.title,
        related?.title,
        code,
        cnjFormat(code),
        r.due && fullDate(r.due),
      ].join(" "),
    ).includes(normalize(query.trim()));
  });
  useEffect(() => {
    const dialog = root.current!;
    dialog.showModal();
    const timer = setInterval(() => setToday(iso(new Date())), 30000);
    return () => {
      clearInterval(timer);
      dialog.close();
    };
  }, []);
  useEffect(() => {
    if (!copied) return;
    const clear = setTimeout(() => copy(0), 1800);
    return () => clearTimeout(clear);
  }, [copied]);
  useGSAP(
    () => {
      if (bar.current)
        gsap.set(bar.current, { xPercent: section === "Processos" ? 100 : 0 });
      if (!root.current || !matchMedia(allowMotion).matches) return;
      gsap.from(root.current, {
        opacity: 0,
        y: 18,
        scale: 0.98,
        duration: 0.35,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: root },
  );
  useGSAP(
    () => {
      if (!bar.current) return;
      gsap.to(bar.current, {
        xPercent: activeSection === "Prazos" ? 0 : 100,
        duration: matchMedia(allowMotion).matches ? 0.34 : 0,
        ease: "power3.inOut",
        overwrite: true,
      });
    },
    { scope: root, dependencies: [activeSection] },
  );
  useGSAP(
    () => {
      const el = root.current,
        from = previousHeight.current;
      previousHeight.current = 0;
      if (!el || !from || !matchMedia(allowMotion).matches) return;
      el.style.removeProperty("height");
      const height = el.offsetHeight;
      if (height !== from)
        gsap.fromTo(
          el,
          { height: from },
          {
            height,
            duration: 0.32,
            ease: "power3.inOut",
            clearProps: "height",
          },
        );
    },
    { scope: root, dependencies: [day, tab, !!draft], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (!matchMedia(allowMotion).matches) return;
      const targets = root.current?.querySelectorAll(
        ".agenda-form > *, .agenda-calendar, .agenda-content",
      );
      if (targets?.length)
        gsap.from(targets, {
          opacity: 0.1,
          y: 9,
          duration: 0.3,
          ease: "power3.out",
          stagger: 0.035,
        });
    },
    { scope: root, dependencies: [tab, !!draft], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      const el = list.current;
      if (!el || !matchMedia(allowMotion).matches) return;
      if (flip.current) {
        Flip.from(flip.current, {
          duration: 0.36,
          ease: "power3.inOut",
          simple: true,
        });
        flip.current = null;
      } else {
        el.scrollTop = 0;
        gsap.from(Array.from(el.children).slice(0, 7), {
          opacity: 0.25,
          y: 6,
          stagger: 0.025,
          duration: 0.24,
          ease: "power2.out",
        });
      }
    },
    {
      scope: root,
      dependencies: [rows, tab, day, filter, !!draft],
      revertOnUpdate: true,
    },
  );
  function reset() {
    search("");
    filterBy("all");
    select("");
    warn("");
  }
  function start(kind: Section, row?: Entry, parent?: number) {
    measure();
    last.current = document.activeElement as HTMLElement;
    warn("");
    edit({
      kind,
      id: row?.id,
      label: row?.title ?? "",
      value:
        row?.due ||
        (row?.cnj && cnjFormat(row.cnj)) ||
        (kind === "Prazos" ? day : ""),
      caseId: row?.caseId ?? parent ?? null,
    });
  }
  function back() {
    measure();
    warn("");
    edit(undefined);
    requestAnimationFrame(() => {
      const el = last.current;
      (el?.isConnected
        ? el
        : root.current?.querySelector<HTMLButtonElement>(".new-entry")
      )?.focus({ preventScroll: true });
    });
  }
  async function save(data: Draft) {
    const isDue = data.kind === "Prazos";
    const due = isDue ? data.value : null,
      cnj = isDue ? null : data.value.replace(/\D/g, "");
    const title = data.label.trim();
    if (cnj && cases.some((r) => r.cnj === cnj && r.id !== data.id)) {
      warn("Este número já está na lista.");
      return;
    }
    if (user) {
      if (
        !(await run({
          action: isDue ? "deadline" : "case",
          id: data.id,
          title,
          cnj,
          due,
          caseId: data.caseId,
        }))
      )
        return;
    } else {
      const previous = rows.find((r) => r.id === data.id);
      const row = {
        id: data.id ?? Math.max(0, ...rows.map((r) => r.id)) + 1,
        title,
        due,
        cnj,
        caseId: data.caseId,
        done: previous?.done ?? 0,
      };
      setTemporary([...rows.filter((r) => r.id !== row.id), row]);
    }
    reset();
    switchTab(data.kind);
    back();
  }
  async function remove(id: number) {
    if (user) {
      if (!(await run({ action: "removeEntry", id }))) return;
    } else
      setTemporary(
        rows
          .filter((r) => r.id !== id)
          .map((r) => (r.caseId === id ? { ...r, caseId: null } : r)),
      );
    back();
  }
  async function toggle(row: Entry) {
    if (busy || pending !== undefined) return;
    const done = !row.done;
    if (list.current && matchMedia(allowMotion).matches)
      flip.current = Flip.getState(
        list.current.querySelectorAll(".agenda-row"),
      );
    setPending(row.id);
    try {
      if (user) {
        if (!(await run({ action: "finishEntry", id: row.id, done })))
          flip.current = null;
      } else
        setTemporary(
          rows.map((r) => (r.id === row.id ? { ...r, done: Number(done) } : r)),
        );
    } finally {
      setPending(undefined);
    }
  }
  function exit() {
    if (!busy) {
      if (draft) back();
      else close();
    }
  }
  const scope =
    day && deadline
      ? fullDate(day)
      : deadline
        ? "Minha agenda"
        : "Meus processos";
  const EmptyIcon = deadline ? CalendarDays : FolderOpen;

  return createPortal(
    <dialog
      className={"agenda-dialog" + (night ? " agenda-night" : "")}
      ref={root}
      aria-label={tab}
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
    >
      <div className="agenda-top">
        <div
          className="agenda-sections"
          role="group"
          aria-label="Área de trabalho"
        >
          <div className="section-glider" ref={bar} />
          {(["Prazos", "Processos"] as const).map((name) => (
            <button
              key={name}
              aria-pressed={activeSection === name}
              disabled={!!draft || busy}
              onClick={() => {
                if (name !== tab) {
                  measure();
                  reset();
                  switchTab(name);
                }
              }}
            >
              {name === "Prazos" ? <CalendarDays /> : <Scale />}
              {name}
            </button>
          ))}
        </div>
        <button aria-label="Fechar" disabled={busy} onClick={close}>
          <X />
        </button>
      </div>
      {draft ? (
        <EntryForm
          draft={draft}
          cases={cases}
          save={save}
          remove={remove}
          cancel={back}
          busy={busy}
        />
      ) : (
        <div className={"agenda-layout" + (deadline ? " with-month" : "")}>
          {deadline && (
            <Calendar
              selected={day}
              days={dates}
              today={today}
              onSelect={(value) => {
                measure();
                select(value);
                search("");
                filterBy("all");
              }}
            />
          )}
          <div className="agenda-content">
            <div className="agenda-heading">
              <h2>{scope}</h2>
              {deadline && day && (
                <button
                  aria-label="Limpar data"
                  title="Ver todas as datas"
                  onClick={() => {
                    measure();
                    select("");
                  }}
                >
                  <X />
                </button>
              )}
              <button
                className="primary new-entry"
                disabled={busy}
                onClick={() => start(tab)}
              >
                <Plus />
                {deadline ? "Novo prazo" : "Novo processo"}
              </button>
            </div>
            <div className="agenda-filters">
              <div>
                <Search />
                <input
                  type="search"
                  aria-label="Filtrar registros"
                  placeholder={deadline ? "Buscar prazo" : "Nome ou CNJ"}
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    if (list.current) list.current.scrollTop = 0;
                  }}
                />
              </div>
              <select
                aria-label="Filtrar por situação"
                value={filter}
                onChange={(e) => filterBy(e.target.value)}
              >
                <option value="all">Todos</option>
                <option value="open">
                  {deadline ? "Pendentes" : "Ativos"}
                </option>
                {deadline && <option value="late">Vencidos</option>}
                <option value="done">
                  {deadline ? "Concluídos" : "Arquivados"}
                </option>
              </select>
            </div>
            <div className="agenda-list" ref={list}>
              {!shown.length && (
                <div className="agenda-empty">
                  <EmptyIcon />
                  <strong>
                    {!source.length
                      ? deadline
                        ? "Sua agenda está livre"
                        : "Nenhum processo cadastrado"
                      : "Nenhum resultado"}
                  </strong>
                  <p>
                    {source.length
                      ? "Tente outra busca ou remova os filtros."
                      : deadline
                        ? "Escolha uma data no calendário ou crie seu primeiro prazo."
                        : "Use o número CNJ para organizar seus processos e vincular prazos."}
                  </p>
                  {!!source.length && (
                    <button onClick={reset}>Limpar filtros</button>
                  )}
                </div>
              )}
              {shown.map((r) => {
                const checked = pending === r.id ? !r.done : !!r.done;
                const due = r.due || nextDate.get(r.id);
                const parent = linked(r);
                const late = !!due && due < today;
                return (
                  <div key={r.id} className="agenda-row" data-done={!!r.done}>
                    {deadline ? (
                      <label className="agenda-check">
                        <input
                          type="checkbox"
                          aria-label={
                            (checked ? "Reabrir " : "Concluir ") + r.title
                          }
                          checked={checked}
                          disabled={busy}
                          onChange={() => toggle(r)}
                        />
                        <span>{checked && <Check />}</span>
                      </label>
                    ) : (
                      <span className="case-mark">
                        <FolderOpen />
                      </span>
                    )}
                    <button
                      className="entry-name"
                      aria-label={"Editar " + r.title}
                      title={"Editar " + r.title}
                      onClick={() => start(tab, r)}
                      disabled={busy}
                    >
                      <b>{r.title}</b>
                      {r.cnj ? (
                        <small>{cnjFormat(r.cnj)}</small>
                      ) : parent ? (
                        <small>{parent.title}</small>
                      ) : null}
                    </button>
                    {due && (!r.done || deadline) ? (
                      <time
                        dateTime={due}
                        title={fullDate(due)}
                        data-urgency={
                          r.done
                            ? "done"
                            : late
                              ? "late"
                              : due === today
                                ? "today"
                                : ""
                        }
                      >
                        {!deadline && <CalendarDays />}
                        {!r.done && late ? "Vencido · " : ""}
                        {dueLabel(due, today)}
                      </time>
                    ) : r.done ? (
                      <small>Arquivado</small>
                    ) : null}
                    {!deadline && (
                      <div className="case-actions">
                        <button
                          aria-label={"Copiar CNJ de " + r.title}
                          title="Copiar número CNJ"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                cnjFormat(r.cnj!),
                              );
                              copy(r.id);
                            } catch {
                              warn("Não foi possível copiar o número.");
                            }
                          }}
                        >
                          {copied === r.id ? <Check /> : <Copy />}
                        </button>
                        {!checked && (
                          <button
                            aria-label={"Novo prazo para " + r.title}
                            title="Vincular novo prazo"
                            disabled={busy}
                            onClick={() => start("Prazos", undefined, r.id)}
                          >
                            <CalendarPlus />
                          </button>
                        )}
                        <button
                          aria-label={
                            (checked ? "Restaurar " : "Arquivar ") + r.title
                          }
                          title={checked ? "Restaurar" : "Arquivar"}
                          disabled={busy}
                          onClick={() => toggle(r)}
                        >
                          {checked ? <ArchiveRestore /> : <Archive />}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {(problem || error) && (
        <p className="agenda-error" role="alert">
          {problem || error}
        </p>
      )}
      <div className="agenda-bottom">
        <span>{user ? "Salvo na conta" : "Temporário · só neste chat"}</span>
        <span>
          {activeSection === "Prazos"
            ? "Datas manuais, sem alertas"
            : "Sem sincronização com tribunais"}
        </span>
      </div>
    </dialog>,
    document.body,
  );
}
