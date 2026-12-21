"use client";
import { ChatHistory, HistorySearch, type Hit } from "./chat-history";
import SunMoonThemeToggle from "@/components/ui/sun-moon-theme-toggle";
import { AnimatedHero } from "@/components/ui/animated-hero";
import dynamic from "next/dynamic";
import type { Reports } from "./ad-dashboard";
import { ChatPanel } from "./lazy-panel";
import Link from "next/link";
import {
  memo,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  FilePenLine,
  FileText,
  Menu,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Search,
  SquarePen,
  X,
} from "lucide-react";
import type { AccountSection } from "./account-center";
import type { PreferenceControls } from "./chat-preferences";
import type { Section } from "./agenda";
import { ChatNavigation, type Entry, type NavActions } from "./chat-navigation";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import { ChatMark, useChatMotion, useTurnMotion } from "./chat-motion";
import { tools } from "./tool-list";
import { cases } from "./examples";
import type { Thread, Turn } from "./conversation";

const Ads = dynamic(() => import("./ad-dashboard").then((m) => m.Ads));
const AccountCenter = dynamic(() =>
  import("./account-center").then((m) => m.AccountCenter),
);
const AgendaDialog = dynamic(() =>
  import("./agenda").then((m) => m.AgendaDialog),
);
const greetings = [
  [
    { lead: "Por onde", accent: "começamos?" },
    { lead: "Qual é a", accent: "dúvida?" },
    { lead: "Qual peça", accent: "redigir?" },
  ],
  [
    { lead: "O que vamos", accent: "estudar?" },
    { lead: "Vamos", accent: "praticar?" },
    { lead: "Que tal", accent: "uma questão?" },
  ],
  [
    { lead: "Qual contrato", accent: "revisar?" },
    { lead: "O que", accent: "comparar?" },
    { lead: "Qual é a", accent: "cláusula?" },
  ],
] as const;

type Props = NavActions & {
  composing: boolean;
  controls: PreferenceControls;
  brand: ReactNode;
  profile: { name: string; detail: string };
  mode: number;
  current?: Thread;
  messages: Turn[];
  provider: string | null;
  composer: ReactNode;
  feedback: ReactNode;
  example: boolean;
  demo: (show: boolean) => void;
  night: boolean;
  changeTheme: () => void;
  open: (panel: string) => void;
  navigate: (thread?: Thread) => boolean;
  projects: () => void;
  search: () => void;
  back?: () => void;
  saveDraft: () => void;
  dirty: boolean;
  busy: boolean;
  answering: boolean;
  remove: (thread: Thread) => Promise<void>;
  logout: () => Promise<boolean>;
  editAnswer: (text: string) => void;
};
const Message = memo(function Message({
  turn,
  links,
  editAnswer,
  busy,
}: {
  turn: Turn;
  links?: string[][];
  editAnswer: Props["editAnswer"];
  busy: boolean;
}) {
  const [notice, setNotice] = useState("");
  const text = [
    turn.content,
    ...(links ?? []).map(([label, url]) => label + " — " + url),
  ].join("\n");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  return (
    <article className={"chat-turn " + turn.role}>
      {turn.role === "assistant" && (
        <div className="speaker">
          <span className="atlas-glyph" aria-hidden="true" />
          Atlas
        </div>
      )}
      <div className="message-text">{turn.content}</div>
      {turn.context && (
        <details>
          <summary>
            <FileText />
            Trechos enviados · {turn.file}
          </summary>
          <p>{turn.context}</p>
        </details>
      )}
      {links && (
        <div className="chat-sources">
          {links.map(([label, url]) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              {label}
              <ArrowUpRight />
            </a>
          ))}
        </div>
      )}
      {turn.role === "assistant" && !busy && (
        <div className="replyactions">
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setNotice("Copiado");
              } catch {
                setNotice("Selecione o texto para copiar.");
              }
            }}
          >
            {notice === "Copiado" ? <Check /> : <Copy />}Copiar
          </button>
          <button onClick={() => editAnswer(text)}>
            <FilePenLine />
            Abrir no editor
          </button>
          <small role="status">{notice}</small>
        </div>
      )}
    </article>
  );
});

const Transcript = memo(function Transcript({
  mode,
  current,
  example,
  messages,
  answering,
  editAnswer,
}: Pick<
  Props,
  "mode" | "current" | "example" | "messages" | "answering" | "editAnswer"
>) {
  const panel = useRef<HTMLDivElement>(null),
    follow = useRef(true);
  const [away, setAway] = useState(false);
  const sample = cases[mode];
  const turns: Turn[] = example
    ? [
        { role: "user", content: sample.question },
        { role: "assistant", content: sample.answer },
      ]
    : messages;
  useTurnMotion(panel, turns.length, current?.id, example, mode);
  function end() {
    const el = panel.current;
    if (el) el.scrollTop = el.scrollHeight;
  }
  useEffect(() => {
    follow.current = !example;
    if (!example) end();
    else panel.current?.scrollTo({ top: 0 });
  }, [current?.id, example]);
  useEffect(() => {
    if (follow.current) end();
  }, [messages, mode, answering]);
  return (
    <div className="timeline">
      <div
        ref={panel}
        className="feed"
        role="log"
        aria-label={example ? "Conversa de exemplo" : "Mensagens"}
        aria-busy={answering}
        onScroll={(e) => {
          const el = e.currentTarget;
          follow.current =
            el.scrollHeight - el.clientHeight - el.scrollTop < 70;
          setAway(!follow.current);
        }}
      >
        <div className="reading">
          {example && (
            <div className="example-note">
              Exemplo ilustrativo · fora do histórico
            </div>
          )}
          {turns.map((turn, i) => (
            <Message
              key={(current?.id ?? "new") + i}
              turn={turn}
              links={
                example && turn.role === "assistant"
                  ? sample.sources
                  : undefined
              }
              editAnswer={editAnswer}
              busy={answering && i === turns.length - 1}
            />
          ))}
          {answering && turns.at(-1)?.role === "user" && (
            <p role="status" className="preparing">
              <span className="atlas-glyph" />
              Preparando resposta…
            </p>
          )}
        </div>
      </div>
      {away && (
        <button
          className="latest"
          aria-label="Ir à mensagem mais recente"
          onClick={end}
        >
          <ArrowDown />
        </button>
      )}
    </div>
  );
});

const compactQuery = "(max-width: 900px)";
function watchWidth(update: () => void) {
  const media = matchMedia(compactQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
export function Chat(props: Props) {
  const {
    brand,
    user,
    mode,
    current,
    night,
    changeTheme,
    profile,
    example,
    demo,
    open,
    busy,
    provider,
    composer,
    feedback,
    dirty,
    messages,
    back,
  } = props;
  const [history, showHistory] = useState<string | null>(null);
  const [ads, showAds] = useState(false);
  const [reports, updateReports] = useState<Reports>({});
  const [creative, setCreative] = useState("");
  const [jump, setJump] = useState<Hit>();
  const [collapsed, collapse] = useState(false);
  const [arriving, setArriving] = useState(true);
  useEffect(() => {
    if (!arriving) return;
    // Avoid replaying the entrance when the empty state is mounted again.
    const skip =
      document.documentElement.hasAttribute("data-atlas-intro") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setArriving(false), skip ? 0 : 1000);
    return () => window.clearTimeout(timer);
  }, [arriving]);
  const drawer = useRef<HTMLDialogElement>(null);
  const { contextSafe } = useGSAP({ scope: drawer });
  const revealDrawer = contextSafe((el: HTMLDialogElement | null) => {
    if (!el) return;
    el.showModal();
    if (matchMedia(allowMotion).matches)
      gsap.fromTo(
        el,
        { xPercent: -100 },
        {
          xPercent: 0,
          ease: "power3.out",
          duration: 0.36,
          overwrite: true,
          clearProps: "transform",
        },
      );
  });
  const compact = useSyncExternalStore(
    watchWidth,
    () => matchMedia(compactQuery).matches,
    () => false,
  );
  const empty = !messages.length && !example;
  const desk = useRef<HTMLDivElement>(null);
  useChatMotion(desk, empty, mode, night);
  function hide() {
    drawer.current?.close();
  }
  function start(t?: Thread) {
    if (props.navigate(t)) {
      setJump(undefined);
      hide();
      return true;
    }
    return false;
  }
  function visit(hit: Hit) {
    if (!start(hit.thread)) return;
    showHistory(null);
    if (hit.turn !== undefined) setJump({ ...hit });
  }
  useEffect(() => {
    if (!jump || current?.id !== jump.thread.id) return;
    let animation: gsap.core.Tween | undefined;
    const frame = requestAnimationFrame(() => {
      const row =
        desk.current?.querySelectorAll<HTMLElement>(".chat-turn")[jump.turn!];
      if (!row) return;
      row.scrollIntoView({
        block: "center",
        behavior: matchMedia(allowMotion).matches ? "smooth" : "instant",
      });
      if (matchMedia(allowMotion).matches)
        animation = gsap.fromTo(
          row,
          { backgroundColor: "var(--active)" },
          {
            backgroundColor: "transparent",
            duration: 1.8,
            clearProps: "backgroundColor",
          },
        );
    });
    return () => {
      cancelAnimationFrame(frame);
      animation?.revert();
    };
  }, [jump, current?.id]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        !(e.ctrlKey || e.metaKey) ||
        e.altKey ||
        (e.shiftKey && !user) ||
        e.key.toLowerCase() !== "k" ||
        busy ||
        e.repeat
      )
        return;
      if (
        document.querySelector("dialog[open]") ||
        !document.querySelector<HTMLElement>(".desk")?.getClientRects().length
      )
        return;
      e.preventDefault();
      if (e.shiftKey) showHistory("");
      else open("Ferramentas");
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [busy, open, user]);
  const [account, settings] = useState<AccountSection>();
  const { preferences } = props.controls;
  const [section, setSection] = useState<Section>();
  const [temporary, setTemporary] = useState<Entry[]>([]);
  const agenda = user?.agenda ?? temporary;
  const nav = {
    ...props,
    hide,
    start: () => start(),
    compact,
    count: agenda.filter((r) => r.due && !r.done).length,
    schedule: setSection,
    account: settings,
    hideEmail: preferences.hideEmail,
    ads: () => showAds(true),
  };
  const library = {
    user,
    current,
    busy,
    visit,
    remove: props.remove,
    run: props.run,
    error: props.error,
  };
  const side = (
    <>
      <div className="rail-top">
        {brand}
        <button
          className="for-desktop"
          title="Recolher painel"
          aria-label="Recolher painel"
          onClick={() => collapse(true)}
        >
          <PanelLeftClose />
        </button>
        <button className="for-phone" aria-label="Fechar menu" onClick={hide}>
          <X />
        </button>
      </div>
      <ChatNavigation {...nav}>
        <ChatHistory
          {...library}
          expand={(text) => {
            hide();
            showHistory(text);
          }}
          login={() => {
            hide();
            open("Entrar");
          }}
        />
      </ChatNavigation>
    </>
  );
  const dock = (
    <div className="dock">
      {feedback}
      {composer}
      <div className="dockfoot">
        <small className="chat-connection" data-online={!!provider}>
          {provider ? (
            "IA via " + provider + " · Confira as fontes."
          ) : (
            <span>
              IA não conectada
              <span className="tools-available">
                {" "}
                · Ferramentas disponíveis
              </span>
            </span>
          )}
        </small>
        <button disabled={busy || !dirty} onClick={props.saveDraft}>
          <PenLine />
          Salvar rascunho
        </button>
      </div>
    </div>
  );
  return (
    <div
      ref={desk}
      data-size={preferences.size}
      data-shortcuts={preferences.shortcuts}
      data-arriving={arriving ? "" : undefined}
      onPointerDownCapture={arriving ? () => setArriving(false) : undefined}
      onKeyDownCapture={arriving ? () => setArriving(false) : undefined}
      className={
        "desk" +
        (night ? " midnight" : " daylight") +
        (collapsed ? " collapsed" : "")
      }
    >
      {!compact ? (
        <aside className="chat-rail" aria-label="Conversas e ferramentas">
          {side}
        </aside>
      ) : (
        <dialog
          ref={drawer}
          className="chat-drawer"
          aria-label="Menu do chat"
          onClick={(e) => {
            if (e.target === e.currentTarget) hide();
          }}
        >
          <div className="chat-rail">{side}</div>
        </dialog>
      )}
      <main id="main" className={"room" + (empty ? " empty-chat" : "")}>
        <div className="roomtop">
          <button
            className="for-phone"
            aria-label="Abrir menu"
            onClick={() => revealDrawer(drawer.current)}
          >
            <Menu />
          </button>
          {collapsed && (
            <button
              className="for-desktop"
              aria-label="Expandir painel"
              onClick={() => collapse(false)}
            >
              <PanelLeftOpen />
            </button>
          )}
          <div className="room-name">
            <b>{profile.name}</b>
            <ChevronRight />
            <span>
              {example ? "Exemplo" : (current?.title ?? "Nova conversa")}
            </span>
          </div>
          {user && collapsed && !compact && (
            <button
              title="Pesquisar conversas"
              aria-label="Pesquisar conversas"
              onClick={() => showHistory("")}
            >
              <Search />
            </button>
          )}
          {example ? (
            <button
              className="close-example"
              aria-label="Fechar exemplo"
              title="Fechar exemplo"
              onClick={() => demo(false)}
            >
              <X aria-hidden="true" />
              <span>Fechar exemplo</span>
            </button>
          ) : (
            !empty && (
              <button
                disabled={busy}
                aria-label="Iniciar conversa"
                title="Nova conversa"
                onClick={() => start()}
              >
                <SquarePen />
              </button>
            )
          )}
          <SunMoonThemeToggle
            className="chat-theme"
            night={night}
            changeTheme={changeTheme}
          />
          {user ? (
            <button
              aria-label="Ajuda"
              title="Ajuda"
              onClick={() => open("Como funciona")}
            >
              <CircleHelp />
            </button>
          ) : back ? (
            <button className="back-start" onClick={back}>
              Voltar ao início
            </button>
          ) : (
            <Link href="/" className="back-start">
              Início
            </Link>
          )}
        </div>
        {empty ? (
          <div className="empty-scroll">
            <div className="start-panel">
              <div className="welcome">
                <ChatMark />
                <h1>
                  <AnimatedHero
                    key={mode}
                    phrases={greetings[mode]}
                    interval={4200}
                    paused={props.composing || busy}
                  />
                </h1>
                <p>{profile.detail}</p>
              </div>
              {dock}
              <div className="quick-tools" aria-label="Acesso rápido">
                {[mode, ...[0, 1, 2].filter((n) => n !== mode)].map((i) => {
                  const { title, icon: Icon } = tools[i];
                  return (
                    <button
                      key={title}
                      aria-label={title}
                      data-tool={i}
                      disabled={busy}
                      onClick={() => open(title)}
                    >
                      <span className="tool-art" aria-hidden="true">
                        <Icon />
                      </span>
                      <span className="tool-caption">
                        {title}
                        <small>
                          {
                            [
                              "Criar uma peça",
                              "Revisar para a OAB",
                              "Conferir alterações",
                            ][i]
                          }
                        </small>
                      </span>
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
              <button
                disabled={busy}
                className="example-link"
                onClick={() => demo(true)}
              >
                <MessageCircle />
                Ver conversa de exemplo
              </button>
            </div>
          </div>
        ) : (
          <>
            <Transcript
              mode={mode}
              current={current}
              example={example}
              messages={messages}
              answering={props.answering}
              editAnswer={props.editAnswer}
            />
            {dock}
          </>
        )}
      </main>
      {history !== null && (
        <HistorySearch
          {...library}
          initial={history}
          close={() => showHistory(null)}
        />
      )}
      {ads && (
        <Ads
          reports={reports}
          update={updateReports}
          close={() => showAds(false)}
          creative={setCreative}
        />
      )}
      {creative && (
        <ChatPanel
          {...nav}
          title={creative}
          switchPanel={setCreative}
          close={() => setCreative("")}
        />
      )}
      {account && (
        <AccountCenter
          section={account}
          controls={props.controls}
          user={user}
          busy={busy}
          run={props.run}
          error={props.error}
          night={night}
          open={open}
          close={() => {
            settings(undefined);
            open("");
          }}
        />
      )}
      {section && (
        <AgendaDialog
          section={section}
          rows={agenda}
          setTemporary={setTemporary}
          user={user}
          night={night}
          run={props.run}
          busy={busy}
          error={props.error}
          close={() => {
            setSection(undefined);
            open("");
          }}
        />
      )}
    </div>
  );
}
