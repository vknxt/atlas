"use client";
import { useState, type FormEvent } from "react";
import {
  ShieldCheck,
  KeyRound,
  MonitorOff,
  Download,
  Trash2,
  ChevronRight,
  ArrowLeft,
  Copy,
  Check,
} from "lucide-react";
import "./security-panel.css";
import { announceSessionChange, checkSession } from "./session-watch";

export type SecurityStatus = {
  enabled: boolean;
  remaining: number;
  others: number;
};
const actions = {
  begin: [
    "Ativar verificação em duas etapas",
    "Confirme sua senha para configurar o aplicativo autenticador.",
    ShieldCheck,
  ],
  confirm: [
    "Vincular autenticador",
    "Leia o QR com o aplicativo ou insira a chave manualmente. O vínculo expira em 10 minutos.",
    ShieldCheck,
  ],
  codes: [
    "Gerar novos códigos",
    "Os códigos de recuperação anteriores serão invalidados e as outras sessões serão encerradas.",
    KeyRound,
  ],
  disable: [
    "Desativar verificação",
    "Sua conta passará a usar apenas a senha. As outras sessões serão encerradas.",
    ShieldCheck,
  ],
  sessions: [
    "Encerrar outras sessões",
    "Os outros dispositivos precisarão entrar novamente.",
    MonitorOff,
  ],
  export: [
    "Baixar meus dados",
    "O arquivo JSON inclui perfil, conversas, projetos, documentos, agenda e atividades. Guarde-o em um local seguro.",
    Download,
  ],
  delete: [
    "Excluir minha conta",
    "A exclusão é definitiva. Remove a conta, os projetos, os documentos, o histórico e a agenda do banco ativo. Não cancela cobranças externas nem apaga backups ou arquivos já baixados.",
    Trash2,
  ],
} as const;
type Operation = keyof typeof actions;

export default function SecurityPanel({
  sessionTag,
  status,
  email,
  busy,
  wait,
  update,
  deleted,
}: {
  status: SecurityStatus;
  sessionTag: string;
  email: string;
  busy: boolean;
  wait: (value: boolean) => void;
  update: (status: SecurityStatus, tag: string) => void;
  deleted: () => void;
}) {
  const [step, select] = useState<Operation>();
  const [setup, enroll] = useState<{ secret: string; image: string }>();
  const [codes, save] = useState<string[]>();
  const [notice, say] = useState("");
  const [error, fail] = useState("");
  const [copied, mark] = useState(false);
  function navigate(next?: Operation) {
    fail("");
    say("");
    select(next);
    mark(false);
    save(undefined);
    enroll(undefined);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !step) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    wait(true);
    fail("");
    try {
      const qr =
        step === "begin" ? (await import("qrcode-generator")).default : null;
      const response = await fetch("/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Atlas-Session": sessionTag,
        },
        body: JSON.stringify({
          action: "security",
          operation: step,
          ...values,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) checkSession();
        fail(result.error);
        return;
      }
      if (qr) {
        const image = qr(0, "M");
        image.addData(result.uri);
        image.make();
        enroll({ secret: result.secret, image: image.createDataURL(4) });
        select("confirm");
        return;
      }
      const next = response.headers.get("x-atlas-session");
      if (next !== sessionTag) announceSessionChange();
      if (result.deleted) {
        deleted();
        return;
      }
      navigate();
      if (result.security && next) update(result.security, next);
      if (result.codes) save(result.codes);
      else if (step === "export") {
        update(result.account.security, sessionTag);
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(result, null, 2)], {
            type: "application/json",
          }),
        );
        link.download = "atlas-dados.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        say("Download solicitado. Guarde o arquivo em um lugar seguro.");
      } else
        say(
          step === "disable"
            ? "Verificação desativada."
            : "Outras sessões encerradas.",
        );
    } catch {
      fail(
        "Não foi possível concluir a solicitação. Confira a conexão e tente novamente.",
      );
    } finally {
      wait(false);
    }
  }
  const options: Operation[] = status.enabled
    ? ["codes", "disable"]
    : ["begin"];
  options.push("sessions", "export", "delete");
  return (
    <div className="security-panel">
      {codes ? (
        <div className="security-backup">
          <h3>Guarde seus códigos de recuperação</h3>
          <p>
            Verificação ativa. Cada código substitui o autenticador uma única
            vez. Salve esta lista agora em um local seguro. Ela só aparece aqui.
          </p>
          <div>
            {codes.map((code) => (
              <code key={code}>{code}</code>
            ))}
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(codes.join("\n"));
                mark(true);
              } catch {
                fail("Selecione e copie os códigos manualmente.");
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copiados" : "Copiar códigos"}
          </button>
          <button className="primary" onClick={() => navigate()}>
            Já guardei os códigos
          </button>
        </div>
      ) : step ? (
        <form key={step} onSubmit={submit}>
          <button
            className="security-back"
            type="button"
            disabled={busy}
            onClick={() => navigate()}
          >
            <ArrowLeft />
            Voltar
          </button>
          <h3>{actions[step][0]}</h3>
          <p>{actions[step][1]}</p>
          {step === "confirm" && setup ? (
            <div className="security-qr">
              {/* The QR is generated locally and never sent to an image service. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                width="200"
                height="200"
                src={setup.image}
                alt="Código QR para o autenticador"
              />
              <code>{setup.secret}</code>
              <small>
                Não compartilhe esta chave. Ao confirmar, as outras sessões
                serão encerradas.
              </small>
            </div>
          ) : (
            <label>
              Senha atual
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                minLength={10}
                maxLength={128}
              />
            </label>
          )}
          {(step === "confirm" || status.enabled) && (
            <label>
              {step === "confirm"
                ? "Código do autenticador"
                : "Código de verificação"}
              <input
                name="code"
                required
                autoComplete="one-time-code"
                inputMode={step === "confirm" ? "numeric" : "text"}
                maxLength={step === "confirm" ? 6 : 40}
                placeholder={
                  step === "confirm"
                    ? "6 dígitos"
                    : "Autenticador ou código de recuperação"
                }
              />
            </label>
          )}
          {step === "delete" && (
            <label>
              Digite EXCLUIR para confirmar
              <input
                required
                name="confirmation"
                autoComplete="off"
                pattern="EXCLUIR"
              />
            </label>
          )}
          <button
            className="primary"
            data-danger={step === "delete"}
            disabled={busy}
          >
            {busy
              ? "Aguarde…"
              : step === "begin"
                ? "Configurar autenticador"
                : step === "confirm"
                  ? "Confirmar ativação"
                  : actions[step][0]}
          </button>
        </form>
      ) : (
        <>
          <div className="security-summary">
            <ShieldCheck />
            <div>
              <strong>
                Verificação em duas etapas{" "}
                {status.enabled ? "ativa" : "inativa"}
              </strong>
              <small>{email}</small>
              {status.enabled && (
                <small>
                  {status.remaining} códigos de recuperação restantes
                </small>
              )}
            </div>
          </div>
          {notice && <p role="status">{notice}</p>}
          {options.map((key) => {
            const [title, , Icon] = actions[key];
            return (
              <button
                type="button"
                className="security-option"
                key={key}
                data-danger={key === "delete"}
                disabled={key === "sessions" && !status.others}
                onClick={() => navigate(key)}
              >
                <Icon />
                {title}
                {key === "sessions" && " (" + status.others + ")"}
                <ChevronRight />
              </button>
            );
          })}
          <a href="/privacidade" target="_blank" rel="noreferrer">
            Privacidade e solicitações de dados
          </a>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
