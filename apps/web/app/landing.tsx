"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { FlooLandingScroll } from "@/components/ui/floo-landing-scroll";
import { AnimatedHero } from "@/components/ui/animated-hero";
import SunMoonThemeToggle from "@/components/ui/sun-moon-theme-toggle";
import {
  allowMotion,
  gsap,
  useGSAP,
  useAudienceMotion,
  useLandingMotion,
} from "./landing-motion";
import MeniscusTabBar, {
  type MeniscusItem,
} from "@/components/ui/meniscus-liquid-tab-bar";
import { ScenePhoto } from "./scene-photo";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  PanelsTopLeft,
  MessageCircle,
  GraduationCap,
  Layers3,
  CircleHelp,
  LayoutGrid,
  LogIn,
  Files,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CirclePlay,
  ChevronRight,
  Download,
  FileCheck2,
  FilePenLine,
  Landmark,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Project } from "./search";
import { Study, Plans, Information, Footer, Help, Questions } from "./sections";

import { atlas, type Route } from "./sources";
import { cases } from "./examples";
import { DocumentDemo } from "./document-demo";
import { GuideSection, isGuide } from "./guide-section";
import { Voice } from "./voice-demo";
import { JurisExample } from "./juris-example";
type Props = {
  composing: boolean;
  night: boolean;
  changeTheme: () => void;
  fillQuestion: (value: string) => void;
  route: Route;
  signedIn: boolean;
  brand: ReactNode;
  composer: ReactNode;
  feedback: ReactNode;
  mode: number;
  chooseMode: (n: number) => void;
  open: (name: string) => void;
  edit: (draft: Project) => void;
  search: (q: string) => void;
};

const work = [
  {
    name: "Peças jurídicas",
    photo: "escrita",
    icon: FilePenLine,
    detail:
      "Estruture fatos, fundamentos e pedidos. Revise a minuta e exporte para Word.",
    action: "Montar minuta",
  },
  {
    name: "Revisão de contratos",
    photo: "mesa",
    icon: FileCheck2,
    detail:
      "Encontre trechos no PDF ou compare duas versões para ver o que mudou.",
    action: "Comparar versões",
  },
  {
    name: "Processos CNJ e OAB",
    photo: "tribunal",
    icon: Landmark,
    detail:
      "Consulte movimentações públicas pelo número do processo ou pela inscrição na OAB.",
    action: "Consultar no site atual",
  },
];
const How = dynamic(() => import("./how"));
const navigation: MeniscusItem[] = [
  {
    label: "Ferramentas",
    phoneLabel: "Criar",
    icon: <LayoutGrid />,
    accent: "#1855d4",
  },
  { label: "Chat", icon: <MessageCircle />, accent: "#007d8a", href: "/chat" },
  {
    label: "Recursos",
    phoneLabel: "Guia",
    icon: <PanelsTopLeft />,
    accent: "#1463be",
    href: "/recursos",
  },
  {
    label: "OAB e Academy",
    shortLabel: "Academy",
    phoneLabel: "OAB",
    icon: <GraduationCap />,
    accent: "#087558",
    href: "/academy",
  },
  { label: "Planos", icon: <Layers3 />, accent: "#ab5212", href: "/planos" },
  { label: "Ajuda", icon: <CircleHelp />, accent: "#244abb", href: "/ajuda" },
];

export function Landing({
  composing,
  night,
  changeTheme,
  fillQuestion,
  route,
  signedIn,
  mode,
  chooseMode,
  open,
  composer,
  feedback,
  edit,
  search,
  brand,
}: Props) {
  const current = cases[mode];
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const pageIndex = navigation.findIndex((item) => item.href === "/" + route);
  const closeMenu = () => {
    setMenu(false);
    menuButton.current?.focus();
  };
  useEffect(() => {
    const nav = menuRef.current;
    if (!menu || !nav) return;
    const breakpoint = window.matchMedia("(max-width: 960px)");
    const collapse = () => {
      if (!breakpoint.matches) setMenu(false);
    };
    breakpoint.addEventListener("change", collapse);
    const focus =
      nav.querySelector<HTMLElement>('[aria-current="page"]') ??
      nav.querySelector<HTMLElement>(".mn-tab");
    focus?.focus({ preventScroll: true });
    return () => breakpoint.removeEventListener("change", collapse);
  }, [menu]);
  useGSAP(
    () => {
      if (!menu || !menuRef.current) return;
      const media = gsap.matchMedia();
      media.add(allowMotion, () => {
        gsap.from(menuRef.current, {
          opacity: 0,
          y: -8,
          duration: 0.23,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
        gsap.from(".phone-links button", {
          opacity: 0,
          y: 8,
          stagger: 0.045,
          duration: 0.24,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
      });
      return () => media.revert();
    },
    { scope: menuRef, dependencies: [menu], revertOnUpdate: true },
  );
  function openFromMenu(name: string) {
    closeMenu();
    open(name);
  }
  const register = () =>
    signedIn ? router.push("/chat") : open("Criar conta");
  const root = useRef<HTMLDivElement>(null);
  const audience = useRef<HTMLDivElement>(null);
  const profileCopy = useRef<HTMLDivElement>(null);
  useLandingMotion(root, route === "inicio");
  useAudienceMotion(audience, profileCopy, mode);

  return (
    <div
      className={route === "inicio" ? "landing" : "landing inside-page"}
      ref={root}
      id="inicio"
      onFocusCapture={({ target }) => {
        if (
          !target.matches(":focus-visible") ||
          !target.closest("main, footer")
        )
          return;
        const bounds = target.getBoundingClientRect();
        const margin = target.closest(".fld-demo") ? 0.23 * innerHeight : 28;
        if (bounds.top < margin || bounds.bottom > innerHeight - margin)
          target.scrollIntoView({ block: "center", behavior: "instant" });
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && menu) {
          closeMenu();
        }
      }}
    >
      {menu && (
        <div aria-hidden="true" className="menu-shade" onClick={closeMenu} />
      )}
      <header
        className="wrap topbar nav nav-cards"
        onBlur={(e) => {
          if (
            menu &&
            e.relatedTarget &&
            !e.currentTarget.contains(e.relatedTarget)
          )
            setMenu(false);
        }}
      >
        <Link href="/" prefetch={false} aria-label="Atlas, início">
          {brand}
        </Link>
        <nav
          ref={menuRef}
          className={menu ? "expanded" : ""}
          aria-label="Principal"
          id="navigation"
        >
          <MeniscusTabBar
            theme={night ? "dark" : "light"}
            items={navigation}
            height={58}
            ariaLabel="Navegação do Atlas"
            value={
              isGuide(route) ? navigation.length - 1 : Math.max(pageIndex, 0)
            }
            onChange={(index) => {
              if (index === 0) {
                if (menu) menuButton.current?.focus();
                setMenu(false);
                open("Ferramentas");
              } else if (index === pageIndex && menu) {
                closeMenu();
              }
            }}
          />
          {menu && (
            <div className="phone-links">
              <button onClick={() => openFromMenu("Montar minuta")}>
                <FilePenLine />
                Montar minuta
                <ChevronRight />
              </button>
              <button onClick={() => openFromMenu("Comparar versões")}>
                <Files />
                Comparar versões
                <ChevronRight />
              </button>
              <button onClick={() => openFromMenu("Estudar com cartões")}>
                <BookOpen />
                Estudar com cartões
                <ChevronRight />
              </button>
              {!signedIn && (
                <button
                  className="phone-login"
                  onClick={() => openFromMenu("Entrar")}
                >
                  <LogIn />
                  Entrar na conta
                  <ArrowRight />
                </button>
              )}
            </div>
          )}
        </nav>
        <div className="topactions">
          <SunMoonThemeToggle night={night} changeTheme={changeTheme} />
          {!signedIn && (
            <button className="login" onClick={() => open("Entrar")}>
              Entrar
            </button>
          )}
          <button
            className="cta"
            onClick={() => {
              setMenu(false);
              register();
            }}
          >
            {signedIn ? "Meu painel" : "Testar grátis"}
            <ArrowUpRight />
          </button>
          <button
            ref={menuButton}
            className="compact"
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="navigation"
            onClick={() => setMenu((v) => !v)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main" inert={menu} onClick={() => setMenu(false)}>
        {route === "inicio" && (
          <>
            <FlooLandingScroll
              open={(name) =>
                name === "Pesquisar documento" ? search("") : open(name)
              }
              example={<JurisExample mode={mode} fillQuestion={fillQuestion} />}
            >
              <div className="introcopy hero__text">
                <a className="home-offer" href="/planos">
                  <Check />3 respostas grátis por dia · Sem cartão
                  <ArrowRight />
                </a>
                <div
                  className="home-profile"
                  data-mode={mode}
                  ref={profileCopy}
                >
                  <h1>
                    <span className="home-title-line">{current.title}</span>{" "}
                    <em className="home-title-line">
                      <AnimatedHero
                        key={mode}
                        phrases={current.headlines}
                        paused={composing}
                      />
                    </em>
                  </h1>
                  <p className="lead hero__lead">{current.desc}</p>
                </div>
                <div
                  ref={audience}
                  className="audiences"
                  role="group"
                  aria-label="Escolha seu perfil"
                >
                  <span className="audience-highlight" aria-hidden="true" />
                  {cases.map(({ label, icon: Icon }, i) => (
                    <button
                      key={label}
                      aria-label={label}
                      aria-pressed={mode === i}
                      onClick={() => chooseMode(i)}
                    >
                      <Icon />
                      <span className="profile-long">{label}</span>
                      <span className="profile-short">
                        {["Advocacia", "OAB", "Escritório"][i]}
                      </span>
                    </button>
                  ))}
                </div>
                {composer}
                {feedback}
                <div className="home-actions">
                  <div className="demolinks">
                    <a
                      href={mode === 1 ? "/academy" : "#minuta"}
                      aria-label={
                        mode === 1
                          ? "Fazer o simulado grátis"
                          : "Ver uma minuta sendo escrita"
                      }
                    >
                      <CirclePlay />
                      <span className="home-demo-full">
                        {mode === 1
                          ? "Fazer o simulado grátis"
                          : "Ver uma minuta sendo escrita"}
                      </span>
                      <span className="home-demo-short" aria-hidden="true">
                        {mode === 1 ? "Fazer simulado" : "Ver minuta"}
                      </span>
                    </a>
                    <Link className="phone-chat" href="/chat" prefetch={false}>
                      <MessageCircle />
                      Abrir chat
                    </Link>
                    <a
                      className="windows-link"
                      href={atlas + "/windows"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download />
                      Baixar para Windows
                    </a>
                  </div>
                </div>
              </div>
            </FlooLandingScroll>
            <DocumentDemo edit={edit} night={night} />
            <section className="section resources" id="recursos">
              <div className="wrap">
                <div className="resources-heading">
                  <h2>
                    Do primeiro rascunho{" "}
                    <em>
                      <AnimatedHero
                        phrases={[
                          "ao processo.",
                          "à revisão.",
                          "à peça final.",
                        ]}
                      />
                    </em>
                  </h2>
                  <Link className="cta" href="/recursos">
                    Conhecer a JURIS <ArrowRight />
                  </Link>
                </div>
                <div className="trio">
                  {work.map(
                    ({ icon: Icon, name, detail, action, photo }, i) => (
                      <div className="workitem" key={name}>
                        <div className="scene" aria-hidden="true">
                          <ScenePhoto name={photo} />
                          <Icon />
                        </div>
                        <h3>{name}</h3>
                        <p>{detail}</p>
                        {i === 2 ? (
                          <a
                            className="jump"
                            href={atlas + "/ia-para-advogados"}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {action}
                            <ArrowUpRight />
                          </a>
                        ) : (
                          <button className="jump" onClick={() => open(action)}>
                            {action}
                            <ArrowRight />
                          </button>
                        )}
                      </div>
                    ),
                  )}
                </div>
                <div className="moretools">
                  <strong>Acesso rápido</strong>
                  <button
                    aria-label="Pesquisar documento"
                    onClick={() => search("")}
                  >
                    <Search />
                    <span>
                      Pesquisar documento
                      <small>Localize uma palavra ou cláusula</small>
                    </span>
                    <ArrowRight />
                  </button>
                  <button
                    aria-label="Ocultar dados"
                    onClick={() => open("Ocultar dados")}
                  >
                    <ShieldCheck />
                    <span>
                      Ocultar dados<small>Remova informações pessoais</small>
                    </span>
                    <ArrowRight />
                  </button>
                  <button
                    aria-label="Ver demonstração"
                    onClick={() => open("Ver demonstração")}
                  >
                    <BookOpen />
                    <span>
                      Ver demonstração
                      <small>Explore uma conversa de exemplo</small>
                    </span>
                    <ArrowRight />
                  </button>
                </div>
                <div className="help-strip">
                  <div>
                    <h2>
                      Como podemos <em>ajudar?</em>
                    </h2>
                    <div className="help-links">
                      <a href="/about">Sobre o Atlas</a>
                      <a href="/contact">Contato</a>
                      <a href="/terms">Termos</a>
                      <a href="/privacy">Privacidade</a>
                    </div>
                  </div>
                  <form
                    action="/ajuda/assunto"
                    method="get"
                    {...{
                      toolname: "atlas_abrir_ajuda",
                      tooldescription:
                        "Abra uma pergunta frequente do Atlas por assunto. Use apenas para navegar pela ajuda pública.",
                    }}
                  >
                    <label htmlFor="help-subject">Escolha um assunto</label>
                    <div>
                      <select
                        id="help-subject"
                        name="assunto"
                        required
                        {...{
                          toolparamdescription:
                            "Assunto da ajuda do Atlas. Selecione uma das opções disponíveis.",
                        }}
                      >
                        <option value="cartao">Conta gratuita</option>
                        <option value="pagamento">Pagamentos</option>
                        <option value="assinatura">Cancelamento</option>
                        <option value="historico">
                          Histórico de conversas
                        </option>
                        <option value="ferramentas">
                          Ferramentas disponíveis
                        </option>
                      </select>
                      <button aria-label="Consultar ajuda" type="submit">
                        <ArrowRight />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          </>
        )}
        {isGuide(route) && <GuideSection page={route} />}
        {route === "recursos" && (
          <>
            <How open={open} />
            <Voice />
            <Information />
          </>
        )}
        {route === "academy" && <Study open={open} />}
        {route === "planos" && <Plans register={register} />}
        {route === "ajuda" && (
          <>
            <Questions />
            <Help open={open} />
          </>
        )}
      </main>
      <Footer
        night={night}
        brand={brand}
        signedIn={signedIn}
        start={signedIn ? () => router.push("/chat") : register}
      />
    </div>
  );
}
