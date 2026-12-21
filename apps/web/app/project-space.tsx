import "./project-space.css";
import "./editor-finish.css";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowDownAZ,
  Replace,
  Clock3,
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  Files,
  FileDown,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Heading2,
  List,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Pencil,
  Plus,
  Quote,
  Search,
  Sun,
  Wrench,
  PenLine,
  Save,
  Eye,
  X,
  Minus,
  ListTree,
  MessageSquare,
  Library,
} from "lucide-react";
import { excerpts, type Project } from "./search";
import { Modal, modalGroup } from "./modal";
import { ToolPanel } from "./toolkit";
import { initials } from "./chat-preferences";
import { useEditorMotion } from "./editor-motion";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import { Brand } from "./portal";

type SpaceProps = {
  project?: Project;
  projects: Project[];
  email: string;
  tone: number;
  name: string;
  signedIn: boolean;
  switchProject: (id: number) => boolean;
  exit: () => void;
  logout: () => void;
  changeTheme: () => void;
  dark: boolean;
  demo: boolean;
  example: boolean;
  initialQuery: string;
  mode: number;
  paths: { structure: string; title: string }[];
  dirty: boolean;
  problem: string;
  open: (title: string) => void;
  busy: boolean;
  run: (data: Record<string, unknown>) => Promise<boolean>;
  mark: (dirty: boolean) => void;
};
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function ProjectList({
  space,
  close,
}: {
  space: SpaceProps;
  close?: () => void;
}) {
  const [term, setTerm] = useState("");
  const { project, projects, busy, dirty } = space;
  const [alpha, order] = useState(false);
  const shelf = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const list = shelf.current;
      if (!list || !matchMedia(allowMotion).matches) return;
      gsap.from(Array.from(list.children).slice(0, 10), {
        opacity: 0.3,
        x: -9,
        duration: 0.27,
        stagger: 0.026,
        ease: "power3.out",
      });
    },
    { dependencies: [alpha], revertOnUpdate: true },
  );
  const matches = projects.filter((p) =>
    [p.title, ...p.docs.map((d) => d.title)].some((t) =>
      normalize(t).includes(normalize(term.trim())),
    ),
  );
  if (alpha)
    matches.sort((a, b) =>
      a.title.localeCompare(b.title, "pt-BR", { numeric: true }),
    );
  return (
    <div className="project-list">
      <button
        className="primary"
        disabled={busy}
        onClick={() => {
          if (dirty && !confirm("Descartar mudanças ao criar o projeto?"))
            return;
          close?.();
          space.open("Novo projeto");
        }}
      >
        <Plus />
        Novo projeto
      </button>
      {projects.length > 0 && (
        <>
          <label className="file-search">
            <Search />
            <input
              type="search"
              aria-label="Buscar projetos"
              placeholder="Projeto ou arquivo"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </label>
          <div className="project-label">
            <span>Meus projetos</span>
            <small>{matches.length}</small>
            <button
              aria-label={alpha ? "Ordenar por criação" : "Ordenar por nome"}
              title={alpha ? "Ordem de criação" : "Ordenar de A a Z"}
              aria-pressed={alpha}
              onClick={() => order(!alpha)}
            >
              {alpha ? <Clock3 /> : <ArrowDownAZ />}
            </button>
          </div>
          <div ref={shelf} className="project-scroll">
            {matches.map((p) => {
              const active = p.id === project?.id;
              return (
                <button
                  key={p.id}
                  aria-current={active ? "true" : undefined}
                  disabled={busy}
                  onClick={() => {
                    if (space.switchProject(p.id)) close?.();
                  }}
                >
                  {active ? <FolderOpen /> : <Folder />}
                  <span>
                    <b title={p.title}>{p.title}</b>
                    <small>
                      {p.docs.length === 1
                        ? "1 documento"
                        : p.docs.length + " documentos"}
                      {active && dirty
                        ? " · Em edição"
                        : p.note.trim()
                          ? " · Com revisão"
                          : ""}
                    </small>
                  </span>
                </button>
              );
            })}
            {!matches.length && <p role="status">Nenhum projeto encontrado.</p>}
          </div>
        </>
      )}
    </div>
  );
}

export function ProjectSpace(space: SpaceProps) {
  const {
    project,
    example,
    demo,
    exit,
    logout,
    changeTheme,
    dark,
    open,
    busy,
    problem,
  } = space;
  const [list, setList] = useState(false);
  const [focus, setFocus] = useState(false);
  const theme = (
    <button
      disabled={busy}
      title="Alternar tema"
      aria-label="Alternar tema"
      onClick={changeTheme}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
  const quit = (
    <button
      aria-label="Sair"
      title="Sair da conta"
      disabled={busy}
      onClick={logout}
    >
      <LogOut />
    </button>
  );
  const back = (
    <button disabled={busy} onClick={exit} aria-label="Chat">
      <ArrowLeft />
      Voltar ao chat
    </button>
  );
  return (
    <div
      className={
        "app studio" +
        (dark ? " dark" : "") +
        (demo ? " temporary" : "") +
        (focus ? " zen" : "")
      }
    >
      {!demo && (
        <aside className="library-rail" aria-label="Projetos">
          <div className="rail-brand">
            <Brand />
            {theme}
          </div>
          {back}
          <ProjectList space={space} />
          <div className="library-account">
            <span data-avatar={space.tone}>
              {initials(space.name || space.email.split("@")[0])}
            </span>
            <div>
              <b>{space.name || "Minha conta"}</b>
              {space.email && <small title={space.email}>{space.email}</small>}
            </div>
            {quit}
          </div>
        </aside>
      )}
      <main id="documents" className="workbench">
        {demo ? (
          <div className="temp-bar">
            <Brand />
            <span>{example ? "Demonstração" : "Revisão temporária"}</span>
            {theme}
            <button disabled={busy} onClick={exit}>
              <X />
              {example ? "Sair da demonstração" : "Encerrar teste"}
            </button>
          </div>
        ) : (
          <div className="library-mini">
            <button
              aria-label="Lista de projetos"
              onClick={() => setList(true)}
            >
              <Menu />
              Projetos
            </button>
            <button onClick={exit} disabled={busy}>
              <MessageSquare />
              Chat
            </button>
            {theme}
            {quit}
          </div>
        )}
        {list && (
          <Modal title="Projetos" close={() => setList(false)}>
            <ProjectList space={space} close={() => setList(false)} />
          </Modal>
        )}
        {problem && <div role="alert">{problem}</div>}
        {project ? (
          <Workspace
            key={project.id}
            {...space}
            project={project}
            focus={focus}
            setFocus={setFocus}
          />
        ) : (
          <div className="new-library">
            <span>
              <FolderPlus />
            </span>
            <h1>
              Seu primeiro <em>projeto</em>
            </h1>
            <p>
              Reúna os documentos de um caso, pesquise trechos e escreva sua
              revisão com as fontes ao lado.
            </p>
            <button className="primary" onClick={() => open("Novo projeto")}>
              Criar projeto <ArrowRight />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

type Result = ReturnType<typeof excerpts>[number];
function SourcePanel({
  project,
  busy,
  initialQuery,
  cite,
  remaining,
}: {
  project: Project;
  busy: boolean;
  initialQuery: string;
  cite: (text: string) => void;
  remaining: number;
}) {
  const [term, search] = useState(initialQuery),
    [filter, choose] = useState(0);
  const [source, inspect] = useState<Result>();
  const [recent, flag] = useState("");
  const rows = useMemo(
    () =>
      excerpts(
        project.docs.filter((d) => !filter || d.id === filter),
        term,
      ),
    [project.docs, filter, term],
  );
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => {
    results.current?.scrollTo({ top: 0 });
  }, [term, filter]);
  useEffect(() => {
    if (!recent) return;
    const t = setTimeout(() => flag(""), 2100);
    return () => clearTimeout(t);
  }, [recent]);
  return (
    <div
      className="sources-pane"
      id="sources"
      role="region"
      aria-label="Documentos"
    >
      <div className="pane-heading">
        <Files />
        <h2>Documentos</h2>
        <small>{project.docs.length}</small>
      </div>
      {!project.docs.length ? (
        <div className="no-files">
          <Library />
          <strong>Sem documentos</strong>
          <p>
            Adicione um PDF, TXT ou MD para pesquisar e citar trechos na
            revisão.
          </p>
        </div>
      ) : (
        <>
          <select
            aria-label="Documento"
            value={filter}
            onChange={(e) => choose(Number(e.target.value))}
          >
            <option value={0}>Todos os documentos</option>
            {project.docs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} (#{d.id})
              </option>
            ))}
          </select>
          <label className="file-search">
            <Search />
            <input
              type="search"
              aria-label="Pesquisar expressão"
              maxLength={150}
              placeholder="Buscar nos documentos"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <small className="hit-total" role="status">
            {rows.length === 100
              ? "Primeiras 100 linhas"
              : rows.length === 1
                ? "1 trecho encontrado"
                : rows.length + " trechos encontrados"}
          </small>
          <div className="source-scroll" ref={results}>
            {!rows.length && (
              <div className="no-files">
                <Search />
                <strong>Nenhum trecho encontrado</strong>
                <p>Verifique a acentuação ou selecione outro documento.</p>
                <button
                  onClick={() => {
                    search("");
                    choose(0);
                  }}
                >
                  Limpar filtros
                </button>
              </div>
            )}
            {rows.map((r) => {
              const text = "> " + r.text + "\n\nFonte — " + r.ref;
              return (
                <article key={r.ref}>
                  <button
                    className="source-link"
                    title={"Abrir " + r.ref}
                    onClick={() => inspect(r)}
                  >
                    <FileText />
                    <span>
                      <b>{r.doc.title}</b>
                      <small>
                        p. {r.page} · linha {r.line}
                      </small>
                    </span>
                    <ChevronRight />
                  </button>
                  <p>
                    {r.text.slice(0, r.offset)}
                    {term.trim() && (
                      <mark>
                        {r.text.slice(r.offset, r.offset + term.trim().length)}
                      </mark>
                    )}
                    {r.text.slice(r.offset + term.trim().length)}
                  </p>
                  <button
                    disabled={busy || text.length > remaining}
                    className="cite"
                    onClick={() => {
                      cite(text);
                      flag(r.ref);
                    }}
                  >
                    {recent === r.ref ? (
                      <>
                        <Check />
                        Citação inserida
                      </>
                    ) : (
                      <>
                        <Quote />
                        Citar na revisão
                      </>
                    )}
                  </button>
                  {text.length > remaining && (
                    <small>Não há espaço na revisão para este trecho.</small>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
      {source && (
        <SourceView source={source} close={() => inspect(undefined)} />
      )}
    </div>
  );
}
function SourceView({ source, close }: { source: Result; close: () => void }) {
  const pages = useMemo(() => source.doc.body.split("\f"), [source.doc.body]);
  const [page, select] = useState(source.page);
  const hit = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      hit.current?.scrollIntoView({ block: "center" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [page]);
  return (
    <Modal title={"Fonte · " + source.doc.title} close={close}>
      <div className="source-pager">
        <button
          disabled={page === 1}
          aria-label="Página anterior"
          onClick={() => select(page - 1)}
        >
          <ArrowLeft />
        </button>
        Página {page} de {pages.length}
        <button
          disabled={page === pages.length}
          aria-label="Próxima página"
          onClick={() => select(page + 1)}
        >
          <ArrowRight />
        </button>
      </div>
      <ol className="source-lines">
        {pages[page - 1].split("\n").map((line, i) =>
          page === source.page && i + 1 === source.line ? (
            <li key={i} ref={hit}>
              <mark>{line}</mark>
            </li>
          ) : (
            <li key={i}>{line}</li>
          ),
        )}
      </ol>
    </Modal>
  );
}

type WorkspaceProps = SpaceProps & {
  project: Project;
  focus: boolean;
  setFocus: (value: boolean) => void;
};
function Workspace({
  project,
  initialQuery,
  mode,
  paths,
  open,
  run,
  busy,
  mark,
  demo,
  dirty,
  signedIn,
  focus,
  setFocus,
  problem,
}: WorkspaceProps) {
  const [tool, pick] = useState(""),
    [tooLong, warn] = useState(false);
  const [note, write] = useState(project.note),
    [version, setVersion] = useState(project.version);
  const [saved, confirmSave] = useState(false),
    [savingCopy, copy] = useState(false);
  const [exporting, setExporting] = useState(false),
    [exportError, setExportError] = useState("");
  const [reading, preview] = useState(false),
    [font, resize] = useState(18);
  const [outline, showOutline] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [finding, find] = useState(false);
  const [needle, query] = useState("");
  const [replacement, replace] = useState("");
  const [index, select] = useState(0);
  const searchField = useRef<HTMLInputElement>(null);
  const { grid, editor, capture } = useEditorMotion(
    reading,
    focus,
    saved,
    finding,
  );
  function toggleFocus() {
    capture();
    setFocus(!focus);
  }
  function toggleSearch(show: boolean) {
    find(show);
    if (show) preview(false);
    requestAnimationFrame(() => {
      if (show) {
        if (matchMedia("(max-width:810px)").matches)
          editor.current?.scrollIntoView({ block: "start" });
        searchField.current?.focus({ preventScroll: true });
        searchField.current?.select();
      } else field.current?.focus({ preventScroll: true });
    });
  }
  const hits = useMemo(() => {
    if (!finding || !needle) return [];
    const matches: number[] = [];
    const pattern = new RegExp(
      needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "gi",
    );
    for (const match of note.matchAll(pattern)) matches.push(match.index);
    return matches;
  }, [finding, needle, note]);
  const activeHit = hits.length ? index % hits.length : 0;
  const offset = hits[activeHit];
  function jump(i: number) {
    if (!hits.length) return;
    const n = (i + hits.length) % hits.length;
    select(n);
    const el = field.current;
    if (!el) return;
    el.setSelectionRange(hits[n], hits[n] + needle.length);
    el.focus({ preventScroll: true });
  }
  const stats = useMemo(() => {
    const words =
      note.match(/[^\s]+/g)?.filter((w) => !["##", ">", "-", "—"].includes(w))
        .length ?? 0;
    const headings = Array.from(note.matchAll(/^## (.+)$/gm), (m) => ({
      title: m[1],
      offset: m.index,
    }));
    return { words, headings };
  }, [note]);
  function change(text: string) {
    write(text);
    mark(demo ? Boolean(text.trim()) : text !== project.note);
    confirmSave(false);
  }
  function editAt(text: string, start: number, end = start) {
    change(text);
    preview(false);
    requestAnimationFrame(() => {
      const el = field.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      el.setSelectionRange(start, end);
      if (end === text.length) el.scrollTop = el.scrollHeight;
    });
  }
  function append(text: string) {
    const next = note + (note ? "\n\n" : "") + text;
    editAt(next, next.length);
  }
  function format(prefix: string) {
    const el = field.current;
    if (!el || reading) return;
    const from =
      el.selectionStart === 0
        ? 0
        : note.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const end = note.indexOf(
      "\n",
      Math.max(el.selectionEnd - 1, el.selectionStart),
    );
    const to = end < 0 ? note.length : end;
    const lines = note.slice(from, to).split("\n");
    const remove = lines.every((l) => l.startsWith(prefix));
    const block = lines
      .map((l) =>
        remove
          ? l.slice(prefix.length)
          : prefix + l.replace(/^(## |> |- )/, ""),
      )
      .join("\n");
    const next = note.slice(0, from) + block + note.slice(to);
    if (next.length > 100000) return;
    editAt(next, from + block.length);
  }
  async function save() {
    if (busy) return;
    if (demo) {
      if (signedIn && note.trim()) copy(true);
      return;
    }
    if (!dirty) return;
    if (await run({ action: "save", project: project.id, version, note })) {
      setVersion(version + 1);
      mark(false);
      confirmSave(true);
    }
  }
  async function download(word = false) {
    setExporting(true);
    setExportError("");
    try {
      const blob = word
        ? await (await import("./word")).wordFile(project.title, note)
        : new Blob([note], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = project.title + (word ? ".docx" : ".md");
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } catch {
      setExportError("Falha ao exportar o arquivo. Tente novamente.");
    } finally {
      setExporting(false);
    }
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        if (finding) toggleSearch(false);
        else if (focus) toggleFocus();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "f" &&
        editor.current?.contains(document.activeElement)
      ) {
        e.preventDefault();
        toggleSearch(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!e.repeat) {
          if (demo && !signedIn) {
            if (!exporting && note) void download(true);
          } else void save();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <div className="project-heading">
        <div className="project-title">
          <span className="project-path">
            <FolderOpen />
            {demo
              ? "Editor de documentos"
              : "Meus projetos"} <ChevronRight />{" "}
            {demo ? "Rascunho" : "Área de trabalho"}
          </span>
          <div className="title-row">
            <h1 title={project.title}>{project.title}</h1>
            {!demo && (
              <button
                aria-label="Renomear projeto"
                title="Renomear projeto"
                disabled={busy}
                onClick={() => open("Renomear projeto")}
              >
                <Pencil />
              </button>
            )}
          </div>
          <small>
            {demo
              ? "A revisão é temporária. Exporte uma cópia antes de sair."
              : project.docs.length === 1
                ? "1 documento no projeto"
                : project.docs.length + " documentos no projeto"}
          </small>
        </div>
        <div className="project-actions">
          <button onClick={() => pick("Ferramentas")} disabled={busy}>
            <Wrench />
            Ferramentas
          </button>
          <button
            className="primary"
            disabled={busy}
            onClick={() => open("Adicionar documento")}
          >
            <Plus />
            Adicionar documento
          </button>
        </div>
      </div>
      {tool && (
        <Modal
          key={modalGroup(tool)}
          back={() => {
            warn(false);
            pick("Ferramentas");
          }}
          title={tool}
          close={() => {
            warn(false);
            pick("");
          }}
        >
          <ToolPanel
            title={tool}
            choose={pick}
            append
            start={(draft) => {
              const next =
                note +
                (note ? "\n\n" : "") +
                "## " +
                draft.title +
                "\n\n" +
                draft.note;
              if (next.length > 100000) {
                warn(true);
                return;
              }
              editAt(next, next.length);
              warn(false);
              pick("");
            }}
          />
          {tooLong && (
            <p role="alert">
              O resultado ultrapassa 100 mil caracteres. Reduza o texto antes de
              adicionar.
            </p>
          )}
        </Modal>
      )}

      {savingCopy && (
        <Modal
          title="Salvar como projeto"
          close={() => {
            if (!busy) copy(false);
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!busy)
                void run({
                  action: "create",
                  title: new FormData(e.currentTarget).get("title"),
                  note,
                  authorized: true,
                });
            }}
          >
            <label>
              Nome do projeto
              <input
                required
                name="title"
                maxLength={120}
                defaultValue={project.title.slice(0, 120)}
              />
            </label>
            <small>
              O Atlas salva o nome e o texto da revisão na sua conta, incluindo
              trechos citados. Os arquivos temporários ficam de fora.
            </small>
            <label className="check">
              <input type="checkbox" required />
              Tenho autorização para salvar este texto sem dados sensíveis.
            </label>
            {problem && <p role="alert">{problem}</p>}
            <button className="primary" disabled={busy}>
              <FolderPlus />
              Criar projeto
            </button>
          </form>
        </Modal>
      )}
      <div className="page-jumps">
        <button
          onClick={() =>
            document
              .getElementById("sources")
              ?.scrollIntoView({ block: "start" })
          }
        >
          <Files />
          Documentos
        </button>
        <button
          onClick={() =>
            document
              .getElementById("review")
              ?.scrollIntoView({ block: "start" })
          }
        >
          <PenLine />
          Revisão
        </button>
      </div>
      <div className="workspace-grid" ref={grid}>
        <SourcePanel
          {...{ project, busy, initialQuery }}
          cite={append}
          remaining={100000 - note.length - (note ? 2 : 0)}
        />
        <div
          className="review-pane"
          ref={editor}
          id="review"
          role="region"
          aria-label="Editor de documentos"
        >
          <div className="review-top">
            <div className="pane-heading">
              <PenLine />
              <h2>Revisão</h2>
            </div>
            <div className="review-modes">
              <button
                aria-pressed={reading}
                title={reading ? "Editar revisão" : "Prévia da revisão"}
                aria-label={reading ? "Editar revisão" : "Prévia da revisão"}
                onClick={() => {
                  find(false);
                  preview(!reading);
                }}
              >
                {reading ? (
                  <>
                    <PenLine />
                    <span>Editar</span>
                  </>
                ) : (
                  <>
                    <Eye />
                    <span>Prévia</span>
                  </>
                )}
              </button>
              <button
                aria-label={focus ? "Sair do modo foco" : "Modo foco"}
                title={focus ? "Sair do modo foco" : "Modo foco"}
                onClick={toggleFocus}
              >
                {focus ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
            {(!demo || signedIn) && (
              <button
                className="primary save-review"
                onClick={save}
                disabled={busy || (demo ? !note.trim() : !dirty)}
                title="Salvar (Ctrl + S)"
              >
                {saved ? <Check /> : <Save />}
                {demo ? "Salvar como projeto" : saved ? "Salvo" : "Salvar"}
              </button>
            )}
          </div>
          <div className="format-bar">
            <select
              aria-label="Inserir modelo"
              disabled={busy || note.length > 99800}
              value=""
              onChange={(e) => {
                if (e.target.value)
                  append(paths[Number(e.target.value)].structure + "\n\n");
              }}
            >
              <option value="">Inserir modelo</option>
              {paths.map((_, i) => {
                const index = (mode + i) % paths.length;
                return (
                  <option key={index} value={index}>
                    {paths[index].title}
                  </option>
                );
              })}
            </select>
            <div className="formats">
              {(
                [
                  ["## ", "Título de seção", Heading2],
                  ["- ", "Lista", List],
                  ["> ", "Citação", Quote],
                ] as const
              ).map(([prefix, label, Icon]) => (
                <button
                  key={prefix}
                  title={label}
                  aria-label={label}
                  disabled={busy || reading || note.length > 99990}
                  onClick={() => format(prefix)}
                >
                  <Icon />
                </button>
              ))}
            </div>
            <div className="font-size">
              <button
                title="Diminuir texto"
                aria-label="Diminuir texto"
                disabled={font <= 14}
                onClick={() => resize(font - 2)}
              >
                <Minus />
              </button>
              <span>{font}</span>
              <button
                title="Aumentar texto"
                aria-label="Aumentar texto"
                disabled={font >= 24}
                onClick={() => resize(font + 2)}
              >
                <Plus />
              </button>
            </div>
            <button
              className="find-control"
              title="Localizar e substituir (Ctrl + F)"
              aria-label="Localizar e substituir"
              aria-expanded={finding}
              onClick={() => toggleSearch(!finding)}
            >
              <Search />
            </button>
            <button
              className="outline-control"
              title="Sumário"
              aria-label="Sumário"
              onClick={() => showOutline(true)}
            >
              <ListTree />
            </button>
          </div>
          {finding && (
            <div className="review-find">
              <div>
                <input
                  ref={searchField}
                  type="text"
                  aria-label="Localizar na revisão"
                  placeholder="Localizar"
                  maxLength={200}
                  value={needle}
                  onChange={(e) => {
                    query(e.target.value);
                    select(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      jump(e.shiftKey ? activeHit - 1 : activeHit);
                    }
                  }}
                />
                <small role="status">
                  {hits.length
                    ? activeHit + 1 + " de " + hits.length
                    : needle
                      ? "Sem resultados"
                      : "—"}
                </small>
                <button
                  aria-label="Anterior"
                  disabled={!hits.length}
                  onClick={() => jump(activeHit - 1)}
                >
                  <ArrowUp />
                </button>
                <button
                  aria-label="Próximo"
                  disabled={!hits.length}
                  onClick={() => jump(activeHit + 1)}
                >
                  <ArrowDown />
                </button>
                <button
                  aria-label="Fechar busca"
                  onClick={() => toggleSearch(false)}
                >
                  <X />
                </button>
              </div>
              <div>
                <input
                  type="text"
                  aria-label="Substituir por"
                  placeholder="Substituir por"
                  maxLength={500}
                  value={replacement}
                  onChange={(e) => replace(e.target.value)}
                />
                <button
                  disabled={
                    busy ||
                    !hits.length ||
                    note.length - needle.length + replacement.length > 100000
                  }
                  onClick={() => {
                    const next =
                      note.slice(0, offset) +
                      replacement +
                      note.slice(offset + needle.length);
                    editAt(next, offset, offset + replacement.length);
                  }}
                >
                  <Replace />
                  Substituir
                </button>
              </div>
              {hits.length > 0 && (
                <small className="hit-context">
                  …{note.slice(Math.max(0, offset - 30), offset)}
                  <mark>{note.slice(offset, offset + needle.length)}</mark>
                  {note.slice(
                    offset + needle.length,
                    offset + needle.length + 30,
                  )}
                  …
                </small>
              )}
            </div>
          )}
          {outline && (
            <Modal title="Sumário" close={() => showOutline(false)}>
              {stats.headings.length ? (
                <div className="outline-items">
                  {stats.headings.map((h, i) => (
                    <button
                      key={h.offset}
                      onClick={() => {
                        showOutline(false);
                        find(false);
                        preview(true);
                        requestAnimationFrame(() => {
                          const dest = paper.current?.querySelectorAll("h3")[i];
                          dest?.scrollIntoView({ block: "start" });
                          dest?.focus({ preventScroll: true });
                        });
                      }}
                    >
                      <small>{String(i + 1).padStart(2, "0")}</small>
                      {h.title}
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              ) : (
                <p>
                  Use “Título de seção” na barra do editor ou comece uma linha
                  com “## ” para criar uma entrada no sumário.
                </p>
              )}
            </Modal>
          )}
          {reading && (
            <div
              className="paper-view"
              tabIndex={0}
              ref={paper}
              style={{ fontSize: font }}
            >
              <h2>{project.title}</h2>
              {note ? (
                note.split("\n").map((line, i) =>
                  line.startsWith("## ") && line.length > 3 ? (
                    <h3 key={i} tabIndex={-1}>
                      {line.slice(3)}
                    </h3>
                  ) : line.startsWith("> ") ? (
                    <blockquote key={i}>{line.slice(2)}</blockquote>
                  ) : line.startsWith("Fonte — ") ? (
                    <small key={i}>{line}</small>
                  ) : (
                    <p key={i} className={line ? "" : "line-break"}>
                      {line.startsWith("- ")
                        ? "• " + line.slice(2)
                        : line || "\u00a0"}
                    </p>
                  ),
                )
              ) : (
                <p>Escreva uma revisão para ver a prévia.</p>
              )}
            </div>
          )}
          <textarea
            hidden={reading}
            className="manuscript"
            ref={field}
            spellCheck
            lang="pt-BR"
            aria-label="Revisão"
            maxLength={100000}
            value={note}
            disabled={busy}
            onChange={(e) => change(e.target.value)}
            style={{ fontSize: font }}
            placeholder="Comece a escrever ou insira um modelo…"
          />
          <div className="review-info">
            <small>
              {stats.words === 1
                ? "1 palavra"
                : stats.words.toLocaleString("pt-BR") + " palavras"}{" "}
              · {note.length.toLocaleString("pt-BR")} / 100.000 caracteres
            </small>
            {!demo && (
              <small className={dirty ? "unsaved" : ""} role="status">
                {dirty
                  ? "Alterações não salvas"
                  : saved
                    ? "Revisão salva"
                    : "Sem alterações"}
              </small>
            )}
          </div>
          {exportError && <p role="alert">{exportError}</p>}
          <div className="file-actions">
            {stats.words > 0 && (
              <small className="reading-time">
                <Clock3 />
                {Math.ceil(stats.words / 200)} min de leitura
              </small>
            )}
            <button
              disabled={!note || exporting}
              onClick={() => download(true)}
            >
              <FileDown />
              Exportar Word
            </button>
            <button disabled={!note || exporting} onClick={() => download()}>
              <Download />
              Exportar .md
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
