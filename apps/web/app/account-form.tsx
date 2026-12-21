import { useState, type ReactNode } from "react";
import { AnimatedHero } from "@/components/ui/animated-hero";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  LoaderCircle,
  X,
} from "lucide-react";

const loginLines = [
  { lead: "Da pesquisa", accent: "à minuta." },
  { lead: "Da dúvida", accent: "à resposta." },
  { lead: "Da leitura", accent: "à revisão." },
] as const;
const signupLines = [
  { lead: "Sua rotina", accent: "em ordem." },
  { lead: "Suas ideias", accent: "no papel." },
  { lead: "Seus casos", accent: "em projetos." },
] as const;

type AccountProps = {
  needsCode: boolean;
  brand: ReactNode;
  register: boolean;
  busy: boolean;
  error: string;
  close: () => void;
  open: (name: string) => void;
  run: (data: Record<string, unknown>) => Promise<boolean>;
};

export function AccountForm({
  needsCode,
  brand,
  register,
  busy,
  error,
  close,
  open,
  run,
}: AccountProps) {
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);
  return (
    <div className="access-layout" onChange={() => setEditing(true)}>
      <div className="access-art">
        {brand}
        <div className="access-line" aria-hidden="true">
          <AnimatedHero
            key={String(register)}
            phrases={register ? signupLines : loginLines}
            paused={editing || busy || needsCode}
            interval={3600}
          />
        </div>
      </div>
      <button
        className="dismiss"
        type="button"
        aria-label="Fechar"
        disabled={busy}
        onClick={close}
      >
        <X />
      </button>
      <div className="access-main">
        <h2 key={register ? "signup-title" : "login-title"}>
          {register ? "Crie sua conta" : "Acesse sua conta"}
        </h2>
        <p>
          {register
            ? "Guarde rascunhos e organize seus documentos em projetos."
            : "Continue suas conversas e abra seus projetos no Atlas."}
        </p>
        <Credentials
          needsCode={needsCode}
          key={String(register)}
          register={register}
          email={email}
          setEmail={setEmail}
          busy={busy}
          run={run}
          error={error}
        />
        <div className="access-switch">
          {register ? "Já tem uma conta?" : "Primeira vez aqui?"}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setEditing(false);
              open(register ? "Entrar" : "Criar conta");
            }}
          >
            {register ? "Entrar" : "Criar conta"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Credentials({
  needsCode,
  register,
  email,
  setEmail,
  busy,
  error,
  run,
}: Pick<AccountProps, "register" | "busy" | "error" | "run" | "needsCode"> & {
  email: string;
  setEmail: (value: string) => void;
}) {
  const [visible, reveal] = useState(false);
  const [length, count] = useState(0);
  const [invalid, mark] = useState({ email: false, password: false });
  const [edited, change] = useState(false);
  const passwordId = register ? "new-password" : "current-password";
  const emailError = invalid.email;
  function invalidEmail(input: HTMLInputElement) {
    return !input.validity.valid || !input.value.split("@")[1]?.includes(".");
  }
  const minimum = register ? 15 : 10;
  const measure = (value: string) =>
    register ? Array.from(value).length : value.length;
  const short = invalid.password && length < minimum;
  return (
    <form
      noValidate
      aria-busy={busy}
      onChange={() => change(true)}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        const address = form.elements.namedItem("email") as HTMLInputElement;
        const password = form.elements.namedItem(
          "password",
        ) as HTMLInputElement;
        const badEmail = invalidEmail(address);
        const badPassword = measure(password.value) < minimum;
        count(measure(password.value));
        setEmail(address.value);
        mark({ email: badEmail, password: badPassword });
        if (badEmail || badPassword) {
          (badEmail ? address : password).focus();
          return;
        }
        change(false);
        reveal(false);
        await run({
          action: register ? "register" : "login",
          email: address.value.trim(),
          password: password.value,
          ...(needsCode ? { code: new FormData(form).get("code") } : {}),
        });
      }}
    >
      <div className="access-field">
        <label htmlFor="account-email">E-mail</label>
        <div className="with-icon">
          <Mail />
          <input
            id="account-email"
            type="email"
            required
            name="email"
            disabled={busy}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (invalid.email)
                mark({ ...invalid, email: invalidEmail(e.target) });
            }}
            placeholder="voce@exemplo.com"
            autoComplete="username"
            spellCheck={false}
            autoCapitalize="none"
            maxLength={254}
            aria-invalid={emailError}
            aria-describedby={emailError ? "email-error" : undefined}
          />
        </div>
        {emailError && (
          <small id="email-error" role="alert">
            Informe um endereço de e-mail válido.
          </small>
        )}
      </div>
      <div className="access-field">
        <label htmlFor={passwordId}>Senha</label>
        <div className="with-icon">
          <LockKeyhole />
          <input
            id={passwordId}
            type={visible ? "text" : "password"}
            name="password"
            required
            minLength={minimum}
            maxLength={128}
            onChange={(e) => count(measure(e.target.value))}
            disabled={busy}
            placeholder={register ? "Escolha uma senha" : "Digite sua senha"}
            autoComplete={passwordId}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={short}
            aria-describedby={register || short ? "password-hint" : undefined}
          />
          <button
            type="button"
            disabled={busy}
            aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
            aria-controls={passwordId}
            onClick={() => reveal(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {(register || short) && (
          <small
            id="password-hint"
            role={short ? "alert" : "status"}
            className={length >= minimum ? "valid" : ""}
          >
            {length >= minimum ? (
              <>
                <Check />
                Mínimo de {minimum} caracteres atingido.
              </>
            ) : (
              <>Use pelo menos {minimum} caracteres.</>
            )}
            {register && (
              <span className="access-length" aria-hidden="true">
                <span
                  style={{
                    transform: "scaleX(" + Math.min(1, length / minimum) + ")",
                  }}
                />
              </span>
            )}
          </small>
        )}
      </div>
      {needsCode && !register && (
        <div className="access-field">
          <label htmlFor="login-otp">Código de verificação</label>
          <div className="with-icon">
            <LockKeyhole />
            <input
              autoFocus
              id="login-otp"
              name="code"
              autoComplete="one-time-code"
              maxLength={40}
              disabled={busy}
              required
              placeholder="6 dígitos ou código de recuperação"
            />
          </div>
        </div>
      )}
      {error && !edited && (
        <p role="alert">
          <CircleAlert />
          {error}
        </p>
      )}
      <button className="primary" disabled={busy}>
        {busy
          ? register
            ? "Criando conta…"
            : "Entrando…"
          : register
            ? "Criar conta"
            : "Entrar"}
        {busy ? <LoaderCircle className="access-loading" /> : <ArrowRight />}
      </button>
      <small className="access-note">
        <ShieldCheck aria-hidden="true" />
        <span>
          Ambiente de teste. Use uma senha exclusiva e evite dados sensíveis.
        </span>
      </small>
    </form>
  );
}
