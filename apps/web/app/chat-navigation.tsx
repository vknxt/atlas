"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  CircleUserRound,
  Ellipsis,
  FolderOpen,
  LogIn,
  LogOut,
  Megaphone,
  Palette,
  Plus,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import type { Thread } from "./conversation";
import { initials } from "./chat-preferences";
import type { AccountSection } from "./account-center";
import { ChatPanel } from "./lazy-panel";

export type Entry = {
  id: number;
  title: string;
  due: string | null;
  cnj: string | null;
  done: number;
  caseId: number | null;
};
export type ChatUser = {
  /** Used only to bind writes to the session that supplied this data. */
  sessionTag: string;
  name: string;
  tone: number;
  email: string;
  threads: Thread[];
  agenda: Entry[];
};
export type NavActions = {
  user: ChatUser | null;

  template: (i: number) => void;
  newDoc: (title: string, note?: string) => void;
  run: (data: Record<string, unknown>) => Promise<boolean>;
  error: string;
};
export type NavigationProps = NavActions & {
  mode: number;
  busy: boolean;
  night: boolean;
  changeTheme: () => void;
  open: (title: string) => void;
  projects: () => void;
  search: () => void;
  logout: () => Promise<boolean>;
  start: () => void;
  hide: () => void;
  compact: boolean;
  account: (section: AccountSection) => void;
  hideEmail: boolean;
  ads: () => void;
  schedule: (section: "Prazos" | "Processos") => void;
  count: number;
  children?: ReactNode;
};

export function ChatNavigation(props: NavigationProps) {
  const { busy, user, open, hide, children, compact } = props;
  const [popup, setPopup] = useState(false);
  const [panel, setPanel] = useState("");
  const anchor = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null);
  const name =
    user?.name ||
    (props.hideEmail ? "Minha conta" : user?.email.split("@")[0]) ||
    "Visitante";
  const avatar = (
    <span className="nav-avatar" data-avatar={user?.tone}>
      {initials(name)}
    </span>
  );
  function dismiss() {
    anchor.current?.focus({ preventScroll: true });
    setPopup(false);
  }
  useEffect(() => {
    if (!popup) return;
    const trigger = anchor.current;
    function outside(e: Event) {
      if (
        !menu.current?.contains(e.target as Node) &&
        !trigger?.contains(e.target as Node)
      )
        setPopup(false);
    }
    function key(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        trigger?.focus();
        setPopup(false);
      }
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [popup]);
  useGSAP(
    () => {
      const box = menu.current;
      if (!box) return;
      box
        .querySelector<HTMLElement>("[role=menuitem]")
        ?.focus({ preventScroll: true });
      if (!matchMedia(allowMotion).matches) return;
      gsap
        .timeline()
        .from(box, {
          y: 9,
          scale: 0.96,
          opacity: 0,
          duration: 0.25,
          ease: "power3.out",
          transformOrigin: "bottom",
        })
        .from(
          box.children,
          { y: 4, opacity: 0, stagger: 0.022, duration: 0.18 },
          0.04,
        );
    },
    { dependencies: [popup], revertOnUpdate: true },
  );
  function arrow(e: KeyboardEvent) {
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(
        "[role=menuitem]:not(:disabled)",
      ),
    );
    const n = items.indexOf(document.activeElement as HTMLElement);
    const target = (
      {
        ArrowDown: n + 1,
        ArrowUp: n - 1,
        Home: 0,
        End: items.length - 1,
      } as Record<string, number>
    )[e.key];
    if (target === undefined) return;
    e.preventDefault();
    items[(target + items.length) % items.length]?.focus();
  }
  function go(fn: () => void) {
    if (popup) dismiss();
    hide();
    fn();
  }
  function show(title: string) {
    go(() => setPanel(title));
  }
  const identity = (
    <>
      {avatar}
      <span className="nav-identity">
        <b>{name}</b>
        {!props.hideEmail && <small>{user?.email}</small>}
      </span>
    </>
  );
  return (
    <>
      <button className="newturn" disabled={busy} onClick={props.start}>
        <Plus />
        Nova conversa
      </button>
      <div className="rail-actions">
        <button disabled={busy} onClick={() => go(props.projects)}>
          <FolderOpen />
          Projetos
        </button>
        <button
          disabled={busy}
          onClick={() => go(() => open("Ferramentas"))}
          aria-label="Ferramentas"
          aria-keyshortcuts="Control+k Meta+k"
        >
          <Wrench />
          Ferramentas{!compact && <kbd>Ctrl K</kbd>}
        </button>
        <div className="rail-search">
          <button disabled={busy} onClick={() => go(props.search)}>
            <Search />
            Pesquisar documento
          </button>
          <button
            disabled={busy}
            aria-label="Documentos e outros recursos"
            title="Documentos e outros recursos"
            onClick={() => show("Documentos")}
          >
            <Ellipsis />
          </button>
        </div>
        <button
          disabled={busy}
          aria-label="Prazos"
          onClick={() => go(() => props.schedule("Prazos"))}
        >
          <CalendarDays />
          Prazos
          {props.count > 0 && (
            <small className="rail-count">{props.count}</small>
          )}
        </button>
        <button
          disabled={busy}
          onClick={() => go(() => props.schedule("Processos"))}
        >
          <Scale />
          Processos
        </button>
        <button disabled={busy} onClick={() => go(props.ads)}>
          <Megaphone />
          Anúncios
        </button>
      </div>
      {children}
      <div className="rail-end">
        {!user && (
          <>
            <div className="rail-search">
              <button onClick={() => go(() => open("Privacidade"))}>
                <ShieldCheck />
                Privacidade
              </button>
              <button
                aria-label="Configurações"
                title="Configurações"
                onClick={() => go(() => props.account("Configurações"))}
              >
                <Settings />
              </button>
            </div>
            <button onClick={() => go(() => open("Entrar"))}>
              <LogIn />
              Entrar
            </button>
          </>
        )}
        {user && popup && (
          <div
            role="menu"
            ref={menu}
            onKeyDown={arrow}
            className="nav-pop"
            aria-label="Menu da conta"
          >
            <a
              role="menuitem"
              href="/planos"
              target="_blank"
              rel="noopener"
              onClick={dismiss}
            >
              <Sparkles />
              Fazer upgrade do plano
            </a>
            <button
              role="menuitem"
              onClick={() => go(() => props.account("Personalização"))}
            >
              <Palette />
              Personalização
            </button>
            <button
              role="menuitem"
              onClick={() => go(() => props.account("Perfil"))}
            >
              <CircleUserRound />
              Perfil
            </button>
            <button
              role="menuitem"
              onClick={() => go(() => props.account("Configurações"))}
            >
              <Settings />
              Configurações
            </button>
            <hr />
            <a
              role="menuitem"
              href="/ajuda"
              target="_blank"
              rel="noopener"
              onClick={dismiss}
            >
              <CircleHelp />
              Ajuda
              <ChevronRight />
            </a>
            <button
              role="menuitem"
              disabled={busy}
              onClick={() => go(props.logout)}
            >
              <LogOut />
              Sair
            </button>
          </div>
        )}
        {user && (
          <button
            ref={anchor}
            className="nav-user"
            aria-label="Menu da conta"
            aria-haspopup="menu"
            aria-expanded={popup}
            onClick={() => setPopup(!popup)}
          >
            {identity}
            <ChevronsUpDown />
          </button>
        )}
      </div>
      {panel &&
        createPortal(
          <ChatPanel
            {...props}
            title={panel}
            switchPanel={setPanel}
            close={() => {
              setPanel("");
              open("");
            }}
          />,
          document.body,
        )}
    </>
  );
}
