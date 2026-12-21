"use client";
import "./account-center.css";
import { useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  CircleUserRound,
  EyeOff,
  Keyboard,
  LayoutGrid,
  LockKeyhole,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import {
  avatarTones,
  defaults,
  initials,
  type PreferenceControls,
} from "./chat-preferences";
import type { NavActions } from "./chat-navigation";

const sections = ["Perfil", "Personalização", "Configurações"] as const;
export type AccountSection = (typeof sections)[number];
type Props = Pick<NavActions, "user" | "run" | "error"> & {
  section: AccountSection;
  controls: PreferenceControls;
  night: boolean;
  busy: boolean;
  open: (title: string) => void;
  close: () => void;
};
const themes = [
  ["day", "Claro", Sun],
  ["night", "Escuro", Moon],
  ["system", "Sistema", Monitor],
] as const;
const switches = [
  ["enterSends", "Enviar com Enter", Keyboard],
  ["shortcuts", "Acesso rápido", LayoutGrid],
  ["hideEmail", "Ocultar e-mail nos painéis", EyeOff],
] as const;

function Miniature({ night = false }: { night?: boolean }) {
  return (
    <span
      className={"ac-thumb" + (night ? " is-night" : "")}
      aria-hidden="true"
    >
      <span className="ac-mini-rail">
        <i />
        <i />
        <i />
      </span>
      <span className="ac-mini-body">
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}

function Appearance({ preferences, updatePreferences }: PreferenceControls) {
  const { theme, size } = preferences;
  const preview = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!preview.current || !matchMedia(allowMotion).matches) return;
      gsap.from(".ac-themes button[aria-pressed=true] .ac-art", {
        scale: 0.94,
        y: 3,
        duration: 0.34,
        ease: "back.out(1.6)",
      });
    },
    { scope: preview, dependencies: [theme], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (!preview.current || !matchMedia(allowMotion).matches) return;
      gsap.from(".ac-sample span", {
        y: 4,
        opacity: 0.45,
        duration: 0.23,
        ease: "power2.out",
      });
    },
    { scope: preview, dependencies: [size], revertOnUpdate: true },
  );
  return (
    <div className="ac-options" ref={preview}>
      <div>
        <h3>Tema</h3>
        <div role="group" aria-label="Tema" className="ac-themes">
          {themes.map(([value, label, Icon]) => (
            <button
              key={value}
              aria-label={"Tema " + label.toLowerCase()}
              aria-pressed={theme === value}
              onClick={() => updatePreferences({ theme: value })}
            >
              <span className="ac-art">
                <Miniature night={value === "night"} />
                {value === "system" && <Miniature night />}
              </span>
              <span className="ac-theme-caption">
                <Icon />
                {label}
                {theme === value && <Check />}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="ac-reading">
          <h3>Texto do chat</h3>
          <div className="ac-steps" role="group" aria-label="Tamanho do texto">
            {([16, 18, 20] as const).map((value, i) => (
              <button
                key={value}
                aria-pressed={size === value}
                aria-label={["Padrão", "Maior", "Grande"][i]}
                title={["Padrão", "Maior", "Grande"][i]}
                style={{ fontSize: value }}
                onClick={() => updatePreferences({ size: value })}
              >
                A
              </button>
            ))}
          </div>
        </div>
        <div className="ac-sample">
          <i aria-hidden="true" />
          <span style={{ fontSize: size }}>
            Como posso ajudar na sua revisão?
          </span>
        </div>
      </div>
    </div>
  );
}

function General({
  preferences,
  updatePreferences,
  security,
}: PreferenceControls & { security: () => void }) {
  const [reset, confirmReset] = useState(false);
  const [privacy, explain] = useState(false);
  const info = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!info.current || !matchMedia(allowMotion).matches) return;
      gsap.from(info.current, {
        opacity: 0,
        height: 0,
        duration: 0.28,
        ease: "power3.out",
        clearProps: "height,opacity",
      });
    },
    { dependencies: [privacy], revertOnUpdate: true },
  );
  const hints = {
    enterSends: preferences.enterSends
      ? "Shift + Enter insere uma nova linha."
      : "Envie com Ctrl + Enter ou ⌘ + Enter.",
    shortcuts: "Mostrar as ferramentas no início de cada conversa.",
    hideEmail: "Aplica-se às barras laterais do chat e dos projetos.",
  };
  function toggle(key: keyof typeof hints) {
    updatePreferences({ [key]: !preferences[key] });
  }
  return (
    <div className="ac-options ac-general">
      <div>
        {switches.map(([key, label, Icon]) => (
          <button
            key={key}
            role="switch"
            className="ac-switch"
            aria-label={label}
            aria-checked={preferences[key]}
            onClick={() => toggle(key)}
          >
            <Icon />
            <span>
              <b>{label}</b>
              <small>{hints[key]}</small>
            </span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <button className="ac-restore" onClick={security}>
        <LockKeyhole />
        Segurança e dados
        <ArrowUpRight />
      </button>
      <div className="ac-privacy">
        <button aria-expanded={privacy} onClick={() => explain(!privacy)}>
          <ShieldCheck />
          Privacidade e dados
          <ChevronDown />
        </button>
        {privacy && (
          <div ref={info}>
            <p>
              O Atlas guarda seu perfil, conversas salvas, projetos e agenda na
              conta. As preferências de uso ficam neste navegador. Evite inserir
              dados sensíveis.
            </p>
            <p>
              Quando uma IA está conectada, o chat pede sua confirmação antes de
              enviar conteúdo ao provedor.
            </p>
            <a href="/ajuda" target="_blank" rel="noopener">
              Central de ajuda <ArrowUpRight />
            </a>
          </div>
        )}
      </div>
      {reset ? (
        <div className="ac-reset">
          <span>
            Restaurar tema, texto e opções deste navegador? Seu perfil e seus
            documentos serão mantidos.
          </span>
          <button onClick={() => confirmReset(false)}>Cancelar</button>
          <button
            className="primary"
            onClick={() => {
              updatePreferences(defaults);
              confirmReset(false);
            }}
          >
            Restaurar
          </button>
        </div>
      ) : (
        <button className="ac-restore" onClick={() => confirmReset(true)}>
          <RotateCcw />
          Restaurar preferências
        </button>
      )}
    </div>
  );
}

export function AccountCenter({
  section,
  user,
  controls,
  night,
  busy,
  error,
  run,
  close,
  open,
}: Props) {
  const [active, setActive] = useState(section);
  const [name, rename] = useState(user?.name || "");
  const [tone, color] = useState(user?.tone ?? 0);
  const [discard, ask] = useState(false);
  const [failed, fail] = useState(false);
  const [leaving, leave] = useState(false);
  const root = useRef<HTMLDialogElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const dirty = !!user && (name.trim() !== user.name || tone !== user.tone);
  const profile = active === "Perfil";
  const title =
    name.trim() ||
    (controls.preferences.hideEmail
      ? "Minha conta"
      : user?.email.split("@")[0]) ||
    "Minha conta";

  useGSAP(
    () => {
      const box = root.current;
      if (!box) return;
      box.showModal();
      box
        .querySelector<HTMLElement>("[aria-selected=true]")
        ?.focus({ preventScroll: true });
      if (matchMedia(allowMotion).matches) {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from(box, {
            y: 16,
            opacity: 0,
            scale: 0.98,
            duration: 0.36,
            clearProps: "transform,opacity",
          })
          .from(
            ".ac-serra",
            {
              y: 20,
              opacity: 0,
              duration: 0.65,
              clearProps: "transform,opacity",
            },
            0.04,
          )
          .from(
            ".ac-tabs button",
            { opacity: 0, x: -6, stagger: 0.04, duration: 0.26 },
            0.05,
          );
      }
      return () => box.close();
    },
    { scope: root },
  );
  useGSAP(
    () => {
      const rail = tabs.current,
        bar = marker.current;
      if (!rail || !bar) return;
      function place(animate: boolean) {
        const tab = rail?.querySelector<HTMLElement>("[aria-selected=true]");
        if (!tab || !bar || !rail) return;
        rail.setAttribute(
          "aria-orientation",
          getComputedStyle(rail).gridTemplateRows.split(" ").length > 1
            ? "vertical"
            : "horizontal",
        );
        const box = {
          x: tab.offsetLeft,
          y: tab.offsetTop,
          width: tab.offsetWidth,
          height: tab.offsetHeight,
        };
        const canMove =
          animate && bar.style.width && matchMedia(allowMotion).matches;
        gsap.to(bar, {
          ...box,
          duration: canMove ? 0.34 : 0,
          overwrite: true,
          ease: "power3.inOut",
        });
      }
      place(false);
      const selection = new MutationObserver(() => place(true));
      selection.observe(rail, {
        attributes: true,
        attributeFilter: ["aria-selected"],
        subtree: true,
      });
      let width = rail.offsetWidth;
      const observer = new ResizeObserver(() => {
        if (rail.offsetWidth !== width) {
          width = rail.offsetWidth;
          place(false);
        }
      });
      observer.observe(rail);
      return () => {
        observer.disconnect();
        selection.disconnect();
        gsap.killTweensOf(bar);
      };
    },
    { scope: tabs },
  );
  useGSAP(
    () => {
      const pane = content.current;
      if (!pane) return;
      pane.scrollTop = 0;
      if (!matchMedia(allowMotion).matches) return;
      gsap.from(".ac-heading, .ac-profile > *, .ac-options > *, .ac-guest", {
        opacity: 0,
        y: 9,
        duration: 0.32,
        stagger: 0.035,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: content, dependencies: [active], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (!profile || !user || !matchMedia(allowMotion).matches) return;
      gsap.from(".ac-avatar", {
        scale: 0.87,
        rotation: -5,
        duration: 0.43,
        ease: "back.out(1.75)",
      });
    },
    {
      scope: root,
      dependencies: [profile, tone, !!user],
      revertOnUpdate: true,
    },
  );

  useGSAP(
    () => {
      if (!leaving) return;
      const box = root.current;
      if (!box || !matchMedia(allowMotion).matches) {
        close();
        return;
      }
      gsap.to(box, {
        scale: 0.985,
        y: 8,
        opacity: 0,
        duration: 0.17,
        overwrite: "auto",
        ease: "power2.in",
        onComplete: close,
      });
    },
    { scope: root, dependencies: [leaving], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (!discard) return;
      const prompt = content.current?.querySelector<HTMLElement>(".ac-reset");
      prompt?.querySelector("button")?.focus();
      if (prompt && matchMedia(allowMotion).matches)
        gsap.from(prompt, {
          y: 6,
          opacity: 0.35,
          duration: 0.2,
          ease: "power2.out",
        });
    },
    { dependencies: [discard], revertOnUpdate: true },
  );
  function select(next: AccountSection) {
    if (!busy) {
      ask(false);
      setActive(next);
    }
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const n = sections.indexOf(active);
    const i = (
      {
        ArrowDown: n + 1,
        ArrowRight: n + 1,
        ArrowUp: n - 1,
        ArrowLeft: n - 1,
        Home: 0,
        End: 2,
      } as Record<string, number>
    )[e.key];
    if (i === undefined || busy) return;
    e.preventDefault();
    const target = (i + sections.length) % sections.length;
    select(sections[target]);
    tabs.current?.querySelectorAll("button")[target]?.focus();
  }
  function dismiss() {
    if (busy) return;
    if (discard) {
      ask(false);
      return;
    }
    if (dirty) {
      setActive("Perfil");
      ask(true);
      return;
    }
    leave(true);
  }
  return createPortal(
    <dialog
      className={"account-center" + (night ? " ac-dark" : "")}
      aria-label="Minha conta"
      data-closing={leaving || undefined}
      ref={root}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      <div className="ac-nav">
        <div className="ac-brand">
          <i aria-hidden="true" />
          Atlas
        </div>
        <div
          ref={tabs}
          className="ac-tabs"
          role="tablist"
          aria-label="Preferências da conta"
          onKeyDown={onKey}
        >
          <div ref={marker} className="ac-marker" aria-hidden="true" />
          {sections.map((label, i) => {
            const Icon = [CircleUserRound, Palette, Settings][i];
            return (
              <button
                key={label}
                id={"ac-tab-" + i}
                role="tab"
                aria-selected={active === label}
                aria-controls={"ac-panel-" + i}
                tabIndex={active === label ? 0 : -1}
                onClick={() => select(label)}
              >
                <Icon />
                {label}
                {i === 0 && dirty && <i aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <a className="ac-help" href="/ajuda" target="_blank" rel="noopener">
          <CircleHelp />
          Central de ajuda
          <ArrowUpRight />
        </a>
        <div className="ac-serra" aria-hidden="true" />
      </div>
      <button
        className="ac-close"
        aria-label="Fechar"
        disabled={busy}
        onClick={dismiss}
      >
        <X />
      </button>
      <div className="ac-content" ref={content}>
        {sections.map((label, i) => (
          <div
            key={label}
            hidden={active !== label}
            id={"ac-panel-" + i}
            role="tabpanel"
            aria-labelledby={"ac-tab-" + i}
          >
            {active === label && (
              <>
                <div className="ac-heading">
                  <h2>{label}</h2>
                  <p>
                    {profile
                      ? "Escolha como seu nome e avatar aparecem no Atlas."
                      : active === "Personalização"
                        ? "Escolha a aparência do chat e do editor."
                        : "Ajuste o chat à sua forma de trabalhar."}
                  </p>
                </div>
                {profile ? (
                  user ? (
                    <form
                      className="ac-profile"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!dirty || !name.trim() || busy || discard) return;
                        fail(false);
                        if (
                          await run({
                            action: "profile",
                            name: name.trim(),
                            tone,
                          })
                        )
                          leave(true);
                        else fail(true);
                      }}
                    >
                      <div className="ac-id">
                        <div
                          className="ac-avatar"
                          data-avatar={tone}
                          aria-hidden="true"
                        >
                          {initials(title)}
                        </div>
                        <div>
                          <b>{title}</b>
                          <div
                            className="ac-tones"
                            role="group"
                            aria-label="Cor do avatar"
                          >
                            {avatarTones.map((label, n) => (
                              <button
                                type="button"
                                key={label}
                                aria-label={label}
                                aria-pressed={n === tone}
                                title={label}
                                disabled={busy}
                                onClick={() => color(n)}
                              >
                                <span data-avatar={n}>
                                  {tone === n && <Check />}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <label>
                        Nome de exibição
                        <input
                          value={name}
                          required
                          autoComplete="nickname"
                          maxLength={60}
                          placeholder="Seu nome"
                          disabled={busy}
                          onChange={(e) => rename(e.target.value)}
                        />
                      </label>
                      <label>
                        E-mail da conta
                        <div className="ac-mail">
                          <input readOnly type="email" value={user.email} />
                          <LockKeyhole />
                        </div>
                      </label>
                      {failed && (
                        <p role="alert">
                          {error || "Não foi possível salvar o perfil."}
                        </p>
                      )}
                      {discard ? (
                        <div className="ac-reset">
                          <span role="alert">
                            Descartar as alterações do perfil?
                          </span>
                          <button type="button" onClick={() => ask(false)}>
                            Continuar editando
                          </button>
                          <button type="button" onClick={() => leave(true)}>
                            Descartar
                          </button>
                        </div>
                      ) : (
                        <div className="ac-actions">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={dismiss}
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="primary"
                            disabled={busy || !dirty || !name.trim()}
                          >
                            {busy ? "Salvando…" : "Salvar perfil"}
                          </button>
                        </div>
                      )}
                    </form>
                  ) : (
                    <div className="ac-guest">
                      <CircleUserRound />
                      <h3>Entre para editar seu perfil</h3>
                      <p>
                        Seu nome e seu avatar ficam disponíveis no chat e nos
                        projetos.
                      </p>
                      <button
                        className="primary"
                        onClick={() => {
                          close();
                          open("Entrar");
                        }}
                      >
                        Entrar
                      </button>
                    </div>
                  )
                ) : (
                  <>
                    {active === "Personalização" ? (
                      <Appearance {...controls} />
                    ) : (
                      <General
                        {...controls}
                        security={() => {
                          close();
                          open("Segurança e dados");
                        }}
                      />
                    )}
                    <small className="ac-local" role="status">
                      {controls.temporary
                        ? "As alterações valem só até recarregar a página."
                        : "Preferências salvas automaticamente neste navegador."}
                    </small>
                  </>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </dialog>,
    document.body,
  );
}
