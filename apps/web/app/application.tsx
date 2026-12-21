"use client";
import { useState, useEffect, useRef } from "react";
import { usePreferences } from "./chat-preferences";
import { useRouter } from "next/navigation";
import {
  announceSessionChange,
  checkSession,
  useSessionWatch,
} from "./session-watch";
import { ArrowRight, Upload, ShieldCheck } from "lucide-react";
import { Modal, modalGroup } from "./modal";
import dynamic from "next/dynamic";
import type { Project } from "./search";
import { readFile } from "./files";

import { tools } from "./tool-list";

import { Portal, Brand } from "./portal";
import type { ChatUser } from "./chat-navigation";
const ProjectSpace = dynamic(
  () => import("./project-space").then((m) => m.ProjectSpace),
  {
    loading: () => (
      <p role="status" className="workspace-loading">
        Abrindo editor…
      </p>
    ),
  },
);
const AccountForm = dynamic(() =>
  import("./account-form").then((m) => m.AccountForm),
);
const ToolPanel = dynamic(() => import("./toolkit").then((m) => m.ToolPanel));
const Mask = dynamic(() => import("./toolkit").then((m) => m.Mask));
const FilePicker = dynamic(() => import("./toolkit").then((m) => m.FilePicker));
const SecurityPanel = dynamic(() => import("./security-panel"), {
  loading: () => <p role="status">Abrindo segurança…</p>,
});
type Account = ChatUser & {
  projects: Project[];
  security: import("./security-panel").SecurityStatus;
};
const paths = [
  {
    label: "Advocacia",
    title: "Revisão de peça",
    structure: "## Fatos\n\n## Fundamentos\n\n## Pedidos",
  },
  {
    label: "OAB",
    title: "Ficha de estudo",
    structure: "## Tema\n\n## Conceitos principais\n\n## Questões para revisar",
  },
  {
    label: "Escritório",
    title: "Revisão de contrato",
    structure:
      "## Partes e objeto\n\n## Obrigações e prazos\n\n## Pontos de atenção",
  },
];
const guide: Project = {
  id: 0,
  title: "Guia do Atlas",
  version: 0,
  note: "",
  docs: [
    {
      title: "Guia de pesquisa",
      id: 1,
      body: `Projetos
Cada projeto reúne os documentos de um assunto e uma revisão editável.
Pesquisa
A pesquisa encontra palavras ou expressões na mesma linha do texto extraído. Acentos importam, maiúsculas e minúsculas não.
Fontes
Selecione um trecho para incluir a citação na revisão. O título, o identificador do documento, a página e a linha acompanham a citação.
Revisão
Compare as citações com os arquivos originais antes de concluir a revisão. A extração de PDF pode alterar a disposição das linhas.
Exportação
Use Exportar para baixar uma cópia da revisão em Word ou Markdown. Na demonstração, as mudanças se perdem ao sair.`,
    },
  ],
};
const info: Record<string, string[]> = {
  "Como funciona": [
    "Escolha seu perfil e abra uma ferramenta. Entre para organizar projetos e salvar rascunhos. O chat precisa de um provedor de IA configurado no servidor. Adicione um PDF com texto, um arquivo TXT ou Markdown, ou cole o conteúdo.",
    "Busque uma expressão e confira o contexto na fonte. Adicione os trechos à revisão, edite e exporte em Word ou Markdown.",
  ],
  Recursos: [
    "Busca literal em até 100 linhas por consulta, com referência à página e à linha extraída.",
    "Minutas, cartões e comparação de textos ficam em Ferramentas. O editor exporta em Word e Markdown. O Atlas trabalha com seus arquivos. Esta versão não consulta tribunais nem gera pareceres com IA.",
  ],
  Privacidade: [
    "A conta guarda nome, cor do avatar, e-mail, hash da senha, histórico, prazos, números de processos, projetos, textos extraídos e revisões no servidor. O chat só envia dados ao provedor de IA após sua confirmação. A sessão dura 24 horas.",
    "O banco local é criptografado. Os dados não são excluídos automaticamente. Use apenas material autorizado e sem dados sensíveis. A demonstração roda no navegador e não salva alterações.",
  ],
};
async function api(
  input?: object,
  summary = false,
  tag?: string,
): Promise<Account | null> {
  const res = await fetch(
    summary ? "/api?view=summary" : "/api",
    input
      ? {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(tag ? { "X-Atlas-Session": tag } : {}),
          },
          body: JSON.stringify(input),
        }
      : { cache: "no-store" },
  );
  const data = await res.json();
  if (!res.ok) {
    if (!input && res.status === 401) return null;
    if (tag && res.status === 401) checkSession();
    throw Object.assign(Error(data.error), { status: res.status });
  }
  const sessionTag = res.headers.get("x-atlas-session");
  if (input && (tag ?? null) !== sessionTag) announceSessionChange();
  return data ? { ...data, sessionTag } : null;
}
import type { Route } from "./sources";
export default function Application({ route }: { route: Route }) {
  const router = useRouter();
  const [epoch, reset] = useState(0);
  const generation = useRef(0);
  const [inProjects, setProjects] = useState(false);
  const [user, setUser] = useState<Account | null>(null),
    [preview, setPreview] = useState<Project | null>(null),
    [mode, chooseMode] = useState(route === "academy" ? 1 : 0),
    [query, setQuery] = useState(""),
    [panel, show] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [active, select] = useState(0);
  const { dark, changeTheme, ...controls } = usePreferences();
  const [securityIntent, requestSecurity] = useState(false);
  const [needsCode, challenge] = useState(false);
  const summary = route !== "inicio" && route !== "chat" && route !== "academy";
  useEffect(() => {
    let alive = true;
    const initial = generation.current;
    api(undefined, summary)
      .then((u) => {
        if (alive && u && initial === generation.current) setUser(u);
      })
      .catch(() => fail("Servidor indisponível."));
    return () => {
      alive = false;
    };
  }, [summary]);
  function open(name = "") {
    fail("");
    challenge(false);
    if (name === "Segurança e dados" && !user) {
      requestSecurity(true);
      show("Entrar");
      return;
    }
    if (name !== "Entrar" && name !== "Criar conta") requestSecurity(false);
    if (name === "Ver demonstração") {
      setQuery("revisão");
      setPreview(guide);
      show("");
      return;
    }
    show(name);
  }
  async function run(data: Record<string, unknown>) {
    const initial = ++generation.current;
    wait(true);
    fail("");
    try {
      const u = await api(data, summary && securityIntent, user?.sessionTag);
      if (initial !== generation.current) return false;
      if (u && securityIntent) {
        setUser(u);
        requestSecurity(false);
        challenge(false);
        show("Segurança e dados");
        return true;
      }
      if (u && route !== "inicio" && route !== "chat" && !user) {
        router.replace("/");
        return true;
      }
      setUser(u);
      if (!u) {
        setProjects(false);
        reset((e) => e + 1);
      }
      if (data.action === "create" && preview) {
        setPreview(null);
        setProjects(true);
        setQuery("");
      }
      if (data.action === "create" || data.action === "logout") {
        select(0);
        mark(false);
      }
      open();
      return true;
    } catch (e) {
      if (initial !== generation.current) return false;
      if (data.action === "login" && (e as { status?: number }).status === 428)
        challenge(true);
      fail((e as Error).message);
      return false;
    } finally {
      if (initial === generation.current) wait(false);
    }
  }
  const demo = !!preview;
  const path = paths[mode];

  const register = panel === "Criar conta";
  const links = (
    <>
      {["Ferramentas", "Como funciona", "Privacidade"].map((name) => (
        <button key={name} onClick={() => open(name)}>
          {name}
        </button>
      ))}
    </>
  );
  const project =
    preview ?? user?.projects.find((p) => p.id === active) ?? user?.projects[0];
  const [dirty, mark] = useState(false);
  useSessionWatch(user?.sessionTag, () => {
    generation.current++;
    wait(false);
    setUser(null);
    setProjects(false);
    setPreview(null);
    setQuery("");
    select(0);
    mark(false);
    reset((n) => n + 1);
    open("Sessão encerrada");
  });
  function leave() {
    if (dirty && !confirm("Descartar mudanças não salvas?")) return false;
    mark(false);
    return true;
  }
  useEffect(() => {
    if (!dirty) return;
    const guard = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function startLocal(draft: Project) {
    setQuery("");
    setPreview(draft);
    mark(Boolean(draft.note));
    open();
  }
  const alert = error && <p role="alert">{error}</p>;
  return (
    <>
      <a
        href={demo || (user && inProjects) ? "#documents" : "#main"}
        className="skip"
      >
        Ir ao conteúdo
      </a>
      <div hidden={demo || (!!user && inProjects)}>
        <Portal
          controls={controls}
          saving={busy}
          route={route}
          key={epoch}
          night={dark}
          changeTheme={changeTheme}
          user={user}
          mode={mode}
          chooseMode={chooseMode}
          open={open}
          run={run}
          projects={() => setProjects(true)}
          search={(term) => {
            setQuery(term);
            open("Pesquisar documento");
          }}
          template={(i) =>
            startLocal({
              id: 0,
              docs: [],
              version: 0,
              title: paths[i].title,
              note: paths[i].structure,
            })
          }
          edit={startLocal}
          error={panel ? "" : error}
        />
      </div>
      {(demo || (!!user && inProjects)) && (
        <ProjectSpace
          {...{
            dark,
            changeTheme,
            project,
            demo,
            mode,
            open,
            busy,
            run,
            mark,
            dirty,
            paths,
          }}
          signedIn={!!user}
          projects={user?.projects ?? []}
          email={controls.preferences.hideEmail ? "" : (user?.email ?? "")}
          tone={user?.tone ?? 0}
          name={user?.name ?? ""}
          initialQuery={demo ? query : ""}
          example={preview === guide}
          problem={panel ? "" : error}
          switchProject={(id) => {
            if (project?.id === id) return true;
            if (busy || !leave()) return false;
            fail("");
            select(id);
            return true;
          }}
          exit={() => {
            if (busy || !leave()) return;
            fail("");
            if (demo) {
              setPreview(null);
              setQuery("");
            } else setProjects(false);
          }}
          logout={() => {
            if (!busy && leave()) run({ action: "logout" });
          }}
        />
      )}
      {panel && (
        <Modal
          key={modalGroup(panel)}
          back={() => open("Ferramentas")}
          title={panel}
          close={() => {
            if (!busy) open();
          }}
        >
          {panel === "Segurança e dados" && user ? (
            <SecurityPanel
              email={user.email}
              sessionTag={user.sessionTag}
              status={user.security}
              busy={busy}
              wait={wait}
              update={(security, sessionTag) =>
                setUser((current) =>
                  current ? { ...current, security, sessionTag } : null,
                )
              }
              deleted={() => {
                setUser(null);
                setPreview(null);
                setProjects(false);
                mark(false);
                reset((n) => n + 1);
                open("Conta excluída");
              }}
            />
          ) : panel === "Sessão encerrada" ? (
            <div className="stack">
              <p>
                Sua sessão expirou, foi encerrada ou mudou em outra aba. Reabra
                o Atlas para acessar a conta atual.
              </p>
              <button
                className="primary"
                onClick={() => window.location.reload()}
              >
                Reabrir o Atlas
              </button>
            </div>
          ) : panel === "Conta excluída" ? (
            <p role="status">
              Os dados desta conta foram removidos do banco ativo do Atlas.
              Todas as sessões foram encerradas.
            </p>
          ) : panel === "Menu" ? (
            <div className="stack">
              {links}
              <button onClick={() => open("Entrar")}>Entrar</button>
            </div>
          ) : panel === "Ferramentas" ||
            tools.some((tool) => panel === tool.title) ? (
            <ToolPanel title={panel} choose={open} start={startLocal} />
          ) : info[panel] ? (
            <>
              {info[panel].map((text) => (
                <p key={text}>{text}</p>
              ))}
              {panel === "Como funciona" && (
                <button className="more-info" onClick={() => open("Recursos")}>
                  Recursos e limites <ArrowRight />
                </button>
              )}
            </>
          ) : panel === "Pesquisar documento" ? (
            <>
              <p>
                Escolha um arquivo ou cole o texto. A pesquisa acontece neste
                navegador, sem enviar o conteúdo ao servidor.
              </p>
              <ImportDoc
                busy={false}
                temporary
                submit={async ({ body, title }) => {
                  setPreview({
                    ...guide,
                    title: path.title,
                    docs: [{ id: 1, title, body }],
                  });
                  open();
                  return true;
                }}
              />
            </>
          ) : panel === "Adicionar documento" ? (
            <ImportDoc
              submit={async (data) => {
                if (preview) {
                  setPreview({
                    ...preview,
                    docs: [
                      ...preview.docs,
                      {
                        id: preview.docs.length + 1,
                        title: data.title,
                        body: data.body,
                      },
                    ],
                  });
                  open();
                  return true;
                }
                return run({ ...data, action: "upload", project: project?.id });
              }}
              busy={busy}
            />
          ) : panel === "Novo projeto" || panel === "Renomear projeto" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run({
                  ...(panel === "Novo projeto"
                    ? { action: "create" }
                    : {
                        action: "rename",
                        project: project?.id,
                        previous: project?.title,
                      }),
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                });
              }}
            >
              <label>
                Nome do projeto
                <input
                  required
                  name="title"
                  placeholder="Ex. Revisão de contrato"
                  defaultValue={
                    panel === "Renomear projeto" ? project?.title : ""
                  }
                  maxLength={120}
                />
              </label>
              <button className="primary" disabled={busy}>
                {panel === "Renomear projeto" ? "Salvar nome" : "Criar projeto"}
              </button>
            </form>
          ) : (
            <AccountForm
              needsCode={needsCode}
              brand={<Brand />}
              register={register}
              error={error}
              open={open}
              run={run}
              busy={busy}
              close={() => open()}
            />
          )}
          {modalGroup(panel) !== "access" && alert}
        </Modal>
      )}
    </>
  );
}

function ImportDoc({
  temporary,
  submit,
  busy,
}: {
  temporary?: boolean;
  submit: (data: {
    title: string;
    body: string;
    authorized: boolean;
  }) => Promise<boolean>;
  busy: boolean;
}) {
  const [masking, setMasking] = useState(false);
  const [title, name] = useState(""),
    [body, write] = useState(""),
    [error, fail] = useState(""),
    [loading, load] = useState(false);
  async function parse(file: File) {
    load(true);
    fail("");
    try {
      const content = await readFile(file);
      if (!content.trim())
        throw Error(
          "Sem texto extraível. Arquivos digitalizados precisam de OCR.",
        );
      if (content.length > 500000)
        throw Error("O texto excede 500 mil caracteres.");
      write(content);
      name(file.name.slice(0, 120));
    } catch (e) {
      fail("Não foi possível ler o arquivo. " + (e as Error).message);
    } finally {
      load(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!masking) submit({ title, body, authorized: true });
      }}
    >
      <FilePicker disabled={loading || busy || masking} read={parse} />
      {error && <p role="alert">{error}</p>}
      <label>
        Título
        <input
          required
          maxLength={120}
          value={title}
          onChange={(e) => name(e.target.value)}
        />
      </label>
      <label>
        Texto extraído ou colado
        <textarea
          required
          rows={6}
          maxLength={500000}
          value={body}
          spellCheck={false}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <button
        className="privacyToggle"
        type="button"
        disabled={!masking && !body.trim()}
        aria-expanded={masking}
        onClick={() => setMasking(!masking)}
      >
        <ShieldCheck />
        {masking ? "Cancelar ocultação" : "Ocultar dados"}
      </button>
      {masking ? (
        <>
          <small>
            Ao aplicar, o título será trocado por “Documento revisado”. Confira
            o texto antes de continuar.
          </small>
          <Mask
            body={body}
            apply={(text) => {
              write(text);
              name("Documento revisado");
              setMasking(false);
            }}
          />
        </>
      ) : (
        <>
          <label className="check">
            <input type="checkbox" required />
            Tenho autorização para usar este texto sem dados sensíveis.
          </label>
          <button
            className="primary"
            disabled={loading || busy || !body.trim()}
          >
            <Upload />
            {loading
              ? "Lendo arquivo…"
              : temporary
                ? "Abrir pesquisa"
                : "Adicionar documento"}
          </button>
        </>
      )}
    </form>
  );
}
