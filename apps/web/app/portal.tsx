"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  GraduationCap,
  FileSearch,
  FileText,
  Paperclip,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { checkSession } from "./session-watch";
import { contextFor, type Thread, type Turn } from "./conversation";
import { readFile } from "./files";
import type { ChatUser } from "./chat-navigation";

import type { Project } from "./search";

const Landing = dynamic(() => import("./landing").then((m) => m.Landing));
const Chat = dynamic(() => import("./chat-shell").then((m) => m.Chat));
import PixelSwarmDropdown from "@/components/ui/pixel-swarm-dropdown";
const assistants = [
  {
    label: "Juris",
    detail: "Minutas e consultas",
    color: "#2259d6",
    icon: Sparkles,
  },
  {
    label: "OAB",
    detail: "Estudos e simulados",
    color: "#087b73",
    icon: GraduationCap,
  },
  {
    label: "Contratos",
    detail: "Análise de cláusulas",
    color: "#7143bb",
    icon: FileSearch,
  },
];
const profiles = [
  {
    name: "Advocacia",
    detail:
      "Prepare minutas, revise contratos e organize os documentos dos seus casos em um só lugar.",
    prompt: "Pergunte algo jurídico à ATLAS…",
  },
  {
    name: "OAB",
    detail:
      "Transforme anotações em cartões, treine a segunda fase e revise os temas que ainda geram dúvidas.",
    prompt: "Qual tema você quer estudar hoje?",
  },
  {
    name: "Escritório",
    detail:
      "Compare versões, confira cada alteração e organize a revisão dos documentos por projeto.",
    prompt: "O que você quer verificar no contrato?",
  },
];
import type { Route } from "./sources";
import { markPath } from "@/lib/atlas-mark";
import type { PreferenceControls } from "./chat-preferences";
type Props = {
  controls: PreferenceControls;
  saving: boolean;
  night: boolean;
  changeTheme: () => void;
  route: Route;
  user: ChatUser | null;
  mode: number;
  chooseMode: (n: number) => void;
  open: (panel: string) => void;
  run: (data: Record<string, unknown>) => Promise<boolean>;
  projects: () => void;
  search: (term: string) => void;
  template: (i: number) => void;
  edit: (draft: Project) => void;
  error: string;
};
export function Brand() {
  return (
    <span className="logo">
      <svg
        viewBox="0 0 40 40"
        width="34"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={markPath} />
      </svg>
      Atlas
    </span>
  );
}
export function Portal({
  controls,
  night,
  changeTheme,
  route,
  saving,
  user,
  mode,
  chooseMode,
  open,
  run,
  projects,
  search,
  template,
  edit,
  error,
}: Props) {
  const [inside, enter] = useState(false),
    [example, demo] = useState(false),
    [draft, type] = useState(""),
    [file, attach] = useState<{ title: string; text: string }>(),
    [loading, reading] = useState(false),
    [busy, wait] = useState(false),
    [provider, setProvider] = useState<string | null>(null),
    [problem, warn] = useState(""),
    [saved, notify] = useState(""),
    [active, select] = useState(""),
    [messages, write] = useState<Turn[]>([]);
  const editAnswer = useCallback(
    (content: string) =>
      edit({
        id: 0,
        docs: [],
        title: "Rascunho do Atlas",
        note: content,
        version: 0,
      }),
    [edit],
  );
  const stop = useRef<AbortController | null>(null),
    questionField = useRef<HTMLTextAreaElement>(null),
    upload = useRef<HTMLInputElement>(null);
  const profile = profiles[mode],
    current = user?.threads.find((t) => t.id === active);
  const workspace =
    route === "chat" || inside || (!!user && route === "inicio");
  const needsProvider = route === "inicio" || workspace;
  useEffect(() => () => stop.current?.abort(), []);
  useEffect(() => {
    if (!needsProvider) return;
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setProvider(data.provider || null))
      .catch(() => warn("Não foi possível consultar o serviço de IA."));
  }, [needsProvider]);
  function navigate(thread?: Thread) {
    if (busy || loading) return false;
    if (
      ((draft.trim() && draft !== current?.draft) ||
        file ||
        messages.length !== (current?.messages.length ?? 0)) &&
      !confirm("Sair desta conversa e descartar as alterações não salvas?")
    )
      return false;
    enter(true);
    demo(false);
    select(thread?.id ?? "");
    write(thread?.messages ?? []);
    type(thread?.draft ?? "");
    attach(undefined);
    warn("");
    notify("");
    if (thread) chooseMode(thread.mode);
    return true;
  }
  async function save(list: Turn[], text: string) {
    if (!user) {
      open("Entrar");
      return false;
    }
    const id = active || crypto.randomUUID();
    const title =
      (list[0]?.content || text).trim().slice(0, 100) || "Nova conversa";
    const ok = await run({
      action: "thread",
      id,
      title,
      mode,
      messages: list,
      draft: text,
      version: current?.version ?? 0,
    });
    if (ok) {
      select(id);
      notify(
        text
          ? file
            ? "Rascunho salvo sem o anexo."
            : "Rascunho salvo."
          : "Conversa salva.",
      );
    }
    return ok;
  }
  async function send() {
    const question = draft.trim();
    demo(false);
    if (busy || loading) return;
    if (!question) {
      if (file) {
        warn("");
        filePreview();
      } else warn("Escreva uma pergunta para continuar.");
      return;
    }
    enter(true);
    warn("");
    notify("");
    if (!provider) {
      warn(
        "A IA ainda não está conectada. Você pode salvar a pergunta como rascunho ou usar as ferramentas de documentos.",
      );
      return;
    }
    if (!user) {
      open("Entrar");
      return;
    }
    if (messages.length >= 80) {
      warn("Abra uma nova conversa para continuar.");
      return;
    }
    const context = file ? contextFor(file.text, question) : undefined;
    const updated: Turn[] = [
      ...messages,
      {
        role: "user",
        content: question,
        ...(file && { file: file.title, context }),
      },
    ];
    if (
      !confirm(
        "Enviar a pergunta, até oito mensagens anteriores e os trechos de anexos desse contexto para " +
          provider +
          "? Use somente material autorizado e sem dados sensíveis. A conversa e os trechos ficarão no histórico da sua conta.",
      )
    )
      return;
    const controller = new AbortController();
    stop.current = controller;
    wait(true);
    let answer = "";
    let pendingFrame = 0;
    // Paint at most once per frame, even when several chunks arrive together.
    function paintAnswer() {
      pendingFrame = 0;
      write([...updated, { role: "assistant", content: answer }]);
    }
    try {
      write(updated);
      type("");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Atlas-Session": user.sessionTag,
        },
        body: JSON.stringify({
          mode,
          consent: true,
          provider,
          messages: updated.slice(-9),
        }),
        signal: controller.signal,
      });
      if (response.status === 401) checkSession();
      if (!response.ok || !response.body)
        throw Error((await response.json()).error || "Falha na resposta.");
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      for (;;) {
        const item = await reader.read();
        if (item.done) break;
        answer += item.value;
        if (answer.length > 16000) throw Error("Resposta excedeu o limite.");
        if (!pendingFrame) pendingFrame = requestAnimationFrame(paintAnswer);
      }
      if (!answer.trim())
        throw Error("O provedor retornou uma resposta vazia.");
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      const complete: Turn[] = [
        ...updated,
        { role: "assistant", content: answer },
      ];
      write(complete);
      attach(undefined);
      await save(complete, "");
    } catch (e) {
      write(messages);
      type(question);
      warn(
        controller.signal.aborted
          ? "Resposta cancelada. Sua pergunta foi mantida."
          : (e as Error).message,
      );
    } finally {
      cancelAnimationFrame(pendingFrame);
      stop.current = null;
      wait(false);
    }
  }
  async function read(input: File) {
    warn("");
    reading(true);
    attach(undefined);
    try {
      const text = await readFile(input);
      if (!text.trim() || text.length > 500000)
        throw Error(
          "Use um documento com texto extraível de até 500 mil caracteres.",
        );
      attach({ title: input.name.slice(0, 160), text });
    } catch {
      warn(
        "Não consegui ler o arquivo. Use PDF com texto, TXT ou MD de até 10 MB e 500 mil caracteres.",
      );
    } finally {
      reading(false);
    }
  }
  function action(name: string) {
    open(name);
  }
  function filePreview() {
    if (!file) return;
    edit({
      id: 0,
      title: file.title,
      note: "",
      version: 0,
      docs: [{ title: file.title, id: 1, body: file.text }],
    });
  }
  const composer = (
    <form
      className="askbox"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      {file && (
        <div className="filetag">
          <FileText size={16} />
          <span>{file.title}</span>
          <button type="button" disabled={busy} onClick={filePreview}>
            Ler no editor
          </button>
          <button
            type="button"
            onClick={() => attach(undefined)}
            aria-label="Remover anexo"
            disabled={busy}
          >
            <X />
          </button>
        </div>
      )}
      {!workspace && (
        <label className="composer-title" htmlFor="atlas-question">
          Sua pergunta{!provider && <span>Prévia sem IA conectada</span>}
        </label>
      )}
      <textarea
        ref={questionField}
        id="atlas-question"
        rows={2}
        spellCheck={false}
        aria-label="Pergunte ao Atlas"
        placeholder={
          workspace && !provider
            ? "Escreva um rascunho ou anexe um documento…"
            : profile.prompt
        }
        value={draft}
        maxLength={6000}
        disabled={busy}
        onChange={(e) => {
          type(e.target.value);
          warn("");
          notify("");
        }}
        onKeyDown={(e) => {
          if (
            e.key === "Enter" &&
            !e.shiftKey &&
            !e.nativeEvent.isComposing &&
            (!workspace ||
              controls.preferences.enterSends ||
              e.ctrlKey ||
              e.metaKey)
          ) {
            e.preventDefault();
            send();
          }
        }}
      />
      <div className="asktoolbar">
        <input
          ref={upload}
          type="file"
          hidden
          accept=".pdf,.txt,.md"
          aria-label="Selecionar anexo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) read(f);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={loading || busy}
          className="attach"
          aria-label={loading ? "Lendo…" : "Anexar"}
          onClick={() => upload.current?.click()}
        >
          <Paperclip />
          {loading ? "Lendo…" : "Anexar"}
        </button>
        {!workspace && (
          <label className="assistant-title" htmlFor="atlas-mode">
            Assistente
          </label>
        )}
        <PixelSwarmDropdown
          id="atlas-mode"
          label="Assistente"
          dark={night}
          options={assistants}
          value={mode}
          disabled={busy}
          onChange={chooseMode}
        />

        {busy ? (
          <button
            className="submit"
            type="button"
            aria-label="Parar resposta"
            onClick={() => stop.current?.abort()}
          >
            <Square />
          </button>
        ) : (
          <button
            className="submit"
            disabled={loading}
            aria-label="Enviar pergunta"
            title={
              workspace && !controls.preferences.enterSends
                ? "Enviar (Ctrl ou ⌘ + Enter)"
                : "Enviar pergunta"
            }
            type="submit"
          >
            {!workspace && <span>Perguntar</span>}
            {workspace ? <ArrowUp /> : <ArrowRight />}
          </button>
        )}
      </div>
    </form>
  );
  const feedback = (
    <>
      {(problem || error) && (
        <div className="chatwarning" role="alert">
          {problem || error}
        </div>
      )}
      {saved && <small role="status">{saved}</small>}
    </>
  );
  if (!workspace)
    return (
      <Landing
        composing={!!draft || !!file}
        night={night}
        changeTheme={changeTheme}
        fillQuestion={(value) => {
          if (
            !draft.trim() ||
            draft === value ||
            confirm("Substituir o rascunho pela pergunta do exemplo?")
          ) {
            type(value);
            warn("");
            questionField.current?.focus();
          }
        }}
        route={route}
        signedIn={!!user}
        brand={<Brand />}
        mode={mode}
        chooseMode={chooseMode}
        open={action}
        composer={composer}
        feedback={feedback}
        edit={edit}
        search={search}
      />
    );

  return (
    <Chat
      composing={!!draft || !!file}
      controls={controls}
      brand={<Brand />}
      user={user}
      profile={profile}
      run={run}
      error={error}
      template={template}
      newDoc={(title, note = "") =>
        edit({ id: 0, docs: [], title, note, version: 0 })
      }
      mode={mode}
      example={example}
      demo={demo}
      current={current}
      messages={messages}
      night={night}
      changeTheme={changeTheme}
      open={action}
      navigate={navigate}
      projects={() => (user ? projects() : action("Entrar"))}
      search={() => search("")}
      back={
        route === "chat"
          ? undefined
          : () => {
              enter(false);
              warn("");
              notify("");
            }
      }
      saveDraft={() => (user ? save(messages, draft) : action("Entrar"))}
      dirty={!!draft.trim() && draft !== current?.draft}
      composer={composer}
      feedback={feedback}
      provider={provider}
      busy={busy || loading || saving}
      answering={busy}
      remove={async (thread) => {
        if (!confirm("Excluir esta conversa do histórico?")) return;
        if (
          (await run({ action: "removeThread", id: thread.id })) &&
          active === thread.id
        ) {
          select("");
          type("");
          write([]);
          attach(undefined);
          notify("");
          warn("");
          demo(false);
        }
      }}
      logout={async () => {
        if (
          ((draft.trim() && draft !== current?.draft) ||
            file ||
            messages.length !== (current?.messages.length ?? 0)) &&
          !confirm("Sair da conta e descartar as alterações não salvas?")
        )
          return false;
        return run({ action: "logout" });
      }}
      editAnswer={editAnswer}
    />
  );
}
