import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  Search,
  Wrench,
  FileText,
  FolderPlus,
  ShieldCheck,
  X,
} from "lucide-react";
import { tools } from "./tool-list";
export function modalGroup(title: string) {
  if (title === "Entrar" || title === "Criar conta") return "access";
  if (title === "Ferramentas" || tools.some((t) => t.title === title))
    return "tools";
  return title;
}
export function Modal({
  back,
  title,
  close,
  children,
}: {
  title: string;
  back?: () => void;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const group = modalGroup(title);
  const tool = tools.find((t) => t.title === title);
  const Icon =
    tool?.icon ??
    (title === "Segurança e dados"
      ? ShieldCheck
      : group === "tools"
        ? Wrench
        : title === "Pesquisar documento"
          ? Search
          : title === "Novo projeto"
            ? FolderPlus
            : FileText);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.scrollTop = 0;
    const selector =
      group === "access"
        ? "input[type=email]"
        : title === "Ferramentas"
          ? "input[type=search]"
          : "h2";
    dialog.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [title, group]);
  return (
    <dialog
      className={
        "atlas-modal " +
        (group === "access"
          ? "access"
          : group === "tools"
            ? "tool-window"
            : "work-window")
      }
      data-tool={
        group === "tools" ? tools.findIndex((t) => t === tool) : undefined
      }
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={title}
    >
      {group !== "access" && (
        <div className="modal-head">
          {tool && back ? (
            <button
              aria-label="Voltar às ferramentas"
              title="Voltar às ferramentas"
              onClick={back}
            >
              <ArrowLeft />
            </button>
          ) : (
            <span className="modal-icon">
              <Icon />
            </span>
          )}
          <h2 tabIndex={-1} key={title}>
            {title}
          </h2>
          {tool && (
            <span className="tool-stamp" aria-hidden="true">
              <Icon />
            </span>
          )}
          <button aria-label="Fechar" onClick={close}>
            <X />
          </button>
        </div>
      )}
      {children}
    </dialog>
  );
}
