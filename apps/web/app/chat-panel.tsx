import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clipboard,
  Download,
  FilePlus2,
  FileSearch,
  FolderOpen,
  PenLine,
  ImagePlus,
  Megaphone,
  Store,
  Scale,
} from "lucide-react";
import type { NavigationProps } from "./chat-navigation";
import { Modal } from "./modal";
import { atlas } from "./sources";
import { allowMotion, gsap, useGSAP } from "./motion-core";
type Props = NavigationProps & {
  switchPanel: (name: string) => void;
  title: string;
  close: () => void;
};

function Creative({ title, close, newDoc }: Props) {
  const studio = title === "Estúdio";
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [color, setColor] = useState("#123781");
  const [status, notify] = useState("");
  const card = useRef<HTMLCanvasElement>(null);
  const copy = [headline.trim(), body.trim()].filter(Boolean).join("\n\n");
  function download() {
    const link = document.createElement("a");
    link.href = card.current!.toDataURL("image/png");
    link.download = "atlas-post.png";
    link.click();
  }
  useGSAP(
    () => {
      const ctx = card.current?.getContext("2d");
      if (!ctx) return;
      const gradient = ctx.createLinearGradient(0, 0, 810, 1080);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "#07152c");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1080);
      ctx.strokeStyle = "#ffffff2b";
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.arc(1050, 1040, 125 + i * 21, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(80, 102, 118, 6);
      let y = 226;
      const lines = (text: string, font: string, step: number) => {
        ctx.font = font;
        let line = "";
        for (const word of text.split(/\s+/)) {
          if (ctx.measureText(line + " " + word).width > 910 && line) {
            ctx.fillText(line, 80, y);
            line = "";
            y += step;
          }
          for (const char of (line ? " " : "") + word) {
            if (ctx.measureText(line + char).width > 910) {
              ctx.fillText(line, 80, y);
              line = "";
              y += step;
            }
            line += char;
          }
        }
        ctx.fillText(line, 80, y);
        y += step;
      };
      lines(headline.trim() || "Título da publicação", "bold 72px Georgia", 86);
      y += 30;
      ctx.fillStyle = "#e4eeff";
      lines(body.trim() || "Texto de apoio", "38px Arial", 52);
    },
    { dependencies: [color, headline, body] },
  );
  return (
    <>
      <p>
        {studio
          ? "Crie uma arte quadrada para baixar em PNG."
          : "Prepare o texto, revise no editor e copie para o canal de publicação."}
      </p>
      <div className={studio ? "creative-grid" : ""}>
        {studio && (
          <canvas
            width="1080"
            height="1080"
            ref={card}
            aria-label="Prévia da publicação"
          />
        )}
        <div>
          <label>
            Título
            <input
              maxLength={studio ? 54 : 90}
              value={headline}
              onChange={(e) => {
                notify("");
                setHeadline(e.target.value);
              }}
            />
          </label>
          <label>
            Texto
            <textarea
              maxLength={studio ? 140 : 1000}
              value={body}
              onChange={(e) => {
                notify("");
                setBody(e.target.value);
              }}
            />
          </label>
          {studio ? (
            <div className="ink-options">
              {["#123781", "#086962", "#752855"].map((tone, i) => (
                <button
                  key={tone}
                  style={{ background: tone }}
                  onClick={() => setColor(tone)}
                  aria-label={["Azul", "Verde", "Vinho"][i]}
                  aria-pressed={color === tone}
                >
                  {color === tone && <Check />}
                </button>
              ))}
            </div>
          ) : (
            <small>{copy.length} caracteres</small>
          )}
        </div>
      </div>
      {studio ? (
        <button
          className="primary"
          disabled={!headline.trim() || !body.trim()}
          onClick={download}
        >
          <Download />
          Baixar PNG
        </button>
      ) : (
        <>
          <button
            className="primary"
            disabled={!copy}
            onClick={() => {
              close();
              newDoc("Texto do anúncio", copy);
            }}
          >
            <PenLine />
            Revisar no editor
          </button>
          <button
            disabled={!copy}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(copy);
                notify("Copiado");
              } catch {
                notify("Não foi possível copiar");
              }
            }}
          >
            <Clipboard />
            {status || "Copiar texto"}
          </button>
        </>
      )}
    </>
  );
}

export function ChatPanel(props: Props) {
  const { title, close, open, error, newDoc } = props;
  const root = useRef<HTMLDivElement>(null);
  function go(action: () => void) {
    close();
    action();
  }
  useGSAP(
    () => {
      if (!root.current || !matchMedia(allowMotion).matches) return;
      gsap.from(root.current.children, {
        opacity: 0,
        y: 10,
        duration: 0.3,
        stagger: 0.038,
        ease: "power3.out",
      });
    },
    { scope: root },
  );
  return (
    <Modal title={title} close={close}>
      <div className="atlas-panel" ref={root}>
        {title === "Documentos" && (
          <>
            <button onClick={() => go(() => newDoc("Novo documento"))}>
              <FilePlus2 />
              Novo documento
              <ArrowRight />
            </button>
            <button onClick={() => go(props.search)}>
              <FileSearch />
              Importar e pesquisar
              <ArrowRight />
            </button>
            <button onClick={() => go(props.projects)}>
              <FolderOpen />
              Abrir projetos
              <ArrowRight />
            </button>
            <button onClick={() => go(() => open("Montar minuta"))}>
              <Scale />
              Montar minuta
              <ArrowRight />
            </button>
            <button onClick={() => props.switchPanel("Loja e modelos")}>
              <Store />
              Loja e modelos
              <ArrowRight />
            </button>
            <details className="more-creative">
              <summary>Outros recursos</summary>
              <button onClick={() => props.switchPanel("Estúdio")}>
                <ImagePlus />
                Estúdio
              </button>
              <button onClick={() => go(props.ads)}>
                <Megaphone />
                Anúncios
              </button>
            </details>
          </>
        )}
        {title === "Loja e modelos" && (
          <>
            <p>Escolha uma estrutura para começar no editor.</p>
            {["Revisão de peça", "Ficha de estudo", "Revisão de contrato"].map(
              (label, i) => (
                <button key={label} onClick={() => go(() => props.template(i))}>
                  <PenLine />
                  {label}
                  <ArrowRight />
                </button>
              ),
            )}
            <a href={atlas + "/loja"} rel="noreferrer" target="_blank">
              Visitar loja do Atlas <ArrowUpRight />
            </a>
          </>
        )}
        {["Estúdio", "Texto do anúncio"].includes(title) && (
          <Creative {...props} />
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
