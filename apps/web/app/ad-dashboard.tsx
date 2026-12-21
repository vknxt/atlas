"use client";
import "./ad-dashboard.css";
import { useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  ShieldCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  Download,
  FileSpreadsheet,
  ImagePlus,
  PenLine,
  Upload,
  X,
  RefreshCw,
} from "lucide-react";
import { allowMotion, gsap, useGSAP } from "./motion-core";
import { WorkspaceDialog } from "./chat-history";
import {
  aggregate,
  channels,
  dayKey,
  readReport,
  sample,
  total,
  type Channel,
  type Metric,
  type Row,
} from "./ad-report";
export type Reports = Partial<Record<Channel, Row[]>>;
const metrics: Record<Metric, string> = {
  spend: "Investimento",
  clicks: "Cliques",
  conversions: "Conversões",
};
const keys = Object.keys(metrics) as Metric[];
const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const plain = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const fmt = (v: number | null, m: Metric) =>
  v === null ? "—" : (m === "spend" ? brl : plain).format(v);
const date = (d: string) => d.split("-").reverse().join("/");
function SymbolAd({ channel }: { channel: string }) {
  return (
    <span aria-hidden className="atlas-report-symbol">
      <svg viewBox="0 0 32 32" fill="none">
        {channel === "Google Ads" ? (
          <>
            <path
              d="M16 7L6 25"
              stroke="#fbbc04"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M16 7L26 25"
              stroke="#4185f4"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle cx="6" cy="25" r="4.55" fill="#34a853" />
          </>
        ) : channel === "TikTok Ads" ? (
          <g strokeWidth="4.6">
            <path
              d="M13 15a6.4 6.4 0 1 0 5 6V4q1 8 9 8"
              stroke="#28d9df"
              transform="translate(-1 -1)"
            />
            <path
              d="M13 15a6.4 6.4 0 1 0 5 6V4q1 8 9 8"
              stroke="#fe3661"
              transform="translate(1 1)"
            />
            <path d="M13 15a6.4 6.4 0 1 0 5 6V4q1 8 9 8" stroke="#111726" />
          </g>
        ) : (
          <path
            d="M16 15C7-2 1 19 3 23Q7 30 16 15C25 -2 31 19 29 23Q25 30 16 15"
            stroke="#2975ec"
            strokeWidth="3.6"
          />
        )}
      </svg>
    </span>
  );
}
function ReportPreview({ today, days }: { today: string; days: number }) {
  const id = useId();
  const node = useRef<SVGSVGElement>(null);
  const { daily, visible } = useMemo(
    () => aggregate(sample(today), days, today),
    [days, today],
  );
  const values = daily.map((d) => total(d.rows, "spend") ?? 0);
  const max = Math.max(...values);
  const pts = values.map((v, i) => [
    8 + (304 * i) / (values.length - 1),
    116 - (99 * v) / max,
  ]);
  // A horizontal tangent at each reading keeps the curve within the measured range.
  const path = pts
    .map(([x, y], i) => {
      if (!i) return "M" + x + "," + y;
      const [px, py] = pts[i - 1],
        mid = (px + x) / 2;
      return "C" + mid + "," + py + " " + mid + "," + y + " " + x + "," + y;
    })
    .join(" ");
  const last = pts[pts.length - 1];
  useGSAP(
    () => {
      if (!matchMedia(allowMotion).matches) return;
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from("[data-line]", {
          strokeDasharray: "1 1",
          strokeDashoffset: 1,
          duration: 0.85,
          clearProps: "strokeDasharray,strokeDashoffset",
        })
        .from(
          "[data-fill]",
          { opacity: 0, duration: 0.6, clearProps: "opacity" },
          0.14,
        )
        .from(
          "circle",
          { opacity: 0, duration: 0.3, clearProps: "opacity" },
          0.46,
        );
    },
    { scope: node, dependencies: [days], revertOnUpdate: true },
  );
  return (
    <div className="atlas-report-illustration">
      <div className="atlas-report-legend">
        <span>Investimento</span>
        <small>Exemplo · {days} dias</small>
      </div>
      <strong>{brl.format(total(visible, "spend") ?? 0)}</strong>
      <svg
        ref={node}
        viewBox="0 0 320 124"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".3" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {[21, 52, 83, 114].map((y) => (
          <path
            key={y}
            d={"M8 " + y + "H312"}
            stroke="var(--line)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
        ))}
        <path data-fill d={path + " V122H8Z"} fill={"url(#" + id + ")"} />
        <path
          data-line
          d={path}
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={last[0]}
          cy={last[1]}
          r="8"
          fill="currentColor"
          fillOpacity=".2"
        />
        <circle
          cx={last[0]}
          cy={last[1]}
          r="4.5"
          stroke="var(--panel)"
          strokeWidth="2"
          fill="currentColor"
        />
      </svg>
      <div className="atlas-report-legend">
        <small>{date(daily[0].date).slice(0, 5)}</small>
        <small>{date(today).slice(0, 5)}</small>
      </div>
    </div>
  );
}
function Graph({
  daily,
  metric,
}: {
  daily: ReturnType<typeof aggregate>["daily"];
  metric: Metric;
}) {
  const [hover, setHover] = useState<number>();
  const ref = useRef<HTMLDivElement>(null);
  const values = daily.map((d) => total(d.rows, metric));
  const max = Math.max(1, ...values.map((n) => n ?? 0));
  useGSAP(
    () => {
      const el = ref.current!;
      const bars = el.querySelectorAll(".atlas-report-bar i");
      gsap.to(bars, {
        scaleY: (i) =>
          Math.max(0, Number(bars[i].getAttribute("data-value")) / max),
        transformOrigin: "50% 100%",
        duration: matchMedia(allowMotion).matches ? 0.57 : 0,
        stagger: matchMedia(allowMotion).matches ? { amount: 0.19 } : 0,
        ease: "power3.inOut",
        overwrite: "auto",
      });
      return () => {
        gsap.killTweensOf(bars);
      };
    },
    { scope: ref, dependencies: [daily, metric] },
  );
  const active = hover !== undefined && daily[hover];
  return (
    <div className="atlas-report-graph" ref={ref}>
      <div className="atlas-report-axis">
        <b>{metrics[metric]} por dia</b>
        <span>
          {active
            ? date(active.date).slice(0, 5) +
              " · " +
              fmt(values[hover!], metric)
            : "Máx. " +
              fmt(
                values.every((v) => v === null)
                  ? null
                  : Math.max(...values.map((n) => n ?? 0)),
                metric,
              )}
        </span>
      </div>
      <div
        className="atlas-report-bars"
        onPointerLeave={() => setHover(undefined)}
        onBlur={() => setHover(undefined)}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            const idx =
              ((hover ?? 0) +
                (e.key === "ArrowRight" ? 1 : -1) +
                daily.length) %
              daily.length;
            e.currentTarget.querySelectorAll("button")[idx]?.focus();
          }
        }}
      >
        {daily.map(({ date: d }, i) => (
          <button
            key={i}
            tabIndex={i === 0 ? 0 : -1}
            className="atlas-report-bar"
            aria-label={date(d) + " · " + fmt(values[i], metric)}
            onPointerEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onClick={() => setHover(i)}
            data-on={i === hover}
          >
            <i data-value={values[i] ?? 0} />
          </button>
        ))}
      </div>
      <div className="atlas-report-axis">
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <span key={v}>
            {date(daily[Math.floor((daily.length - 1) * v)].date).slice(0, 5)}
          </span>
        ))}
      </div>
    </div>
  );
}
type Props = {
  reports: Reports;
  update: (r: Reports) => void;
  close: () => void;
  creative: (title: string) => void;
};
export function Ads({ reports, update, close, creative }: Props) {
  const [today] = useState(() => dayKey(new Date()));
  const [days, select] = useState(30),
    [channel, choose] = useState<Channel>(),
    [metric, measure] = useState<Metric>("spend"),
    [preview, demo] = useState(false),
    [error, warn] = useState(""),
    [reading, read] = useState(false);
  const [pending, stage] = useState<Row[]>();
  const [scope, filter] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const all = useMemo(
    () => (preview ? sample(today) : Object.values(reports).flat()),
    [reports, today, preview],
  );
  const end =
    all.reduce((latest, r) => (r.day > latest ? r.day : latest), "") || today;
  const { visible, campaigns, daily } = useMemo(
    () =>
      aggregate(
        scope ? all.filter((r) => r.channel === scope) : all,
        days,
        end,
      ),
    [all, days, end, scope],
  );
  const mode = channel ? "import" : all.length ? "stats" : "empty";
  useGSAP(
    () => {
      const view = root.current!;
      view.scrollTop = 0;
      if (!matchMedia(allowMotion).matches) return;
      const parts = view.querySelectorAll("[data-reveal]");
      if (parts.length)
        gsap.from(parts, {
          y: 11,
          opacity: 0,
          duration: 0.35,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
    },
    { scope: root, dependencies: [mode, channel], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (!matchMedia(allowMotion).matches) return;
      const numbers = root.current!.querySelectorAll(
        ".atlas-report-metrics strong",
      );
      if (numbers.length)
        gsap.from(numbers, {
          y: 5,
          opacity: 0.4,
          duration: 0.28,
          stagger: 0.03,
          clearProps: "transform,opacity",
        });
    },
    { scope: root, dependencies: [visible, mode], revertOnUpdate: true },
  );
  function open(c?: Channel) {
    choose(c);
    stage(undefined);
    warn("");
  }
  function apply(rows?: Row[]) {
    if (!channel) return;
    const next = { ...reports };
    if (rows) next[channel] = rows;
    else delete next[channel];
    update(next);
    demo(false);
    filter("");
    open();
  }
  async function load(file: File) {
    if (!channel) return;
    warn("");
    stage(undefined);
    read(true);
    try {
      if (file.size > 4_000_000) throw Error("Selecione um CSV de até 4 MB.");
      const bytes = await file.arrayBuffer();
      const text = new TextDecoder(
        new Uint8Array(bytes)[0] === 255 ? "utf-16le" : "utf-8",
      ).decode(bytes);
      stage(readReport(text, channel));
    } catch (e) {
      warn((e as Error).message);
    } finally {
      read(false);
    }
  }
  return (
    <WorkspaceDialog
      label="Anúncios"
      variant="atlas-report-window"
      close={close}
    >
      <div className="atlas-report-scroll" ref={root}>
        <div className="atlas-report-top" data-enter>
          <div className="atlas-report-heading">
            <div className="atlas-report-mark">
              <ChartNoAxesCombined />
            </div>
            <div>
              <h2>Anúncios</h2>
              <p>
                {preview
                  ? "Prévia com dados fictícios"
                  : all.length
                    ? "Relatórios importados nesta sessão"
                    : "Relatórios de campanhas"}
              </p>
            </div>
          </div>
          {!channel && (
            <div
              className="atlas-report-dates"
              role="group"
              aria-label="Período"
            >
              <CalendarDays />
              {[7, 30, 90].map((n) => (
                <button
                  aria-pressed={days === n}
                  key={n}
                  onClick={() => select(n)}
                >
                  {n} dias
                </button>
              ))}
            </div>
          )}
        </div>
        {!channel && (
          <div className="atlas-report-sources" data-enter>
            {channels.map((c) => (
              <button key={c} onClick={() => open(c)}>
                <SymbolAd channel={c} />
                <span>
                  {c}
                  <small>{reports[c] ? "Atualizar CSV" : "Importar CSV"}</small>
                </span>
                {reports[c] ? <RefreshCw /> : <Upload />}
              </button>
            ))}
            <div>
              <SymbolAd channel="Meta Ads" />
              <span>
                Meta Ads<small>Em breve</small>
              </span>
            </div>
          </div>
        )}
        {channel ? (
          <div className="atlas-report-import" data-reveal>
            <button disabled={reading} onClick={() => open()}>
              <ChevronLeft />
              Voltar ao painel
            </button>
            <h3>
              <SymbolAd channel={channel} />
              {channel}
            </h3>
            <p>
              Selecione um relatório diário em reais com data, campanha, custo,
              cliques e, se disponíveis, conversões. O arquivo fica nesta sessão
              do chat.
            </p>
            <label className="atlas-report-drop">
              <FileSpreadsheet />
              <b>
                {reading
                  ? "Lendo relatório…"
                  : pending
                    ? "Escolher outro CSV"
                    : "Selecionar relatório CSV"}
              </b>
              <small>Até 4 MB · 20.000 linhas</small>
              <input
                aria-label="Selecionar relatório CSV"
                type="file"
                accept=".csv,.tsv"
                disabled={reading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void load(f);
                  e.target.value = "";
                }}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            {pending && (
              <div className="atlas-report-verify" role="status">
                <p>
                  {pending.length} registros ·{" "}
                  {fmt(total(pending, "spend"), "spend")}{" "}
                  {reports[channel] && "· Substitui o relatório anterior"}
                </p>
                <button
                  className="atlas-report-primary"
                  onClick={() => apply(pending)}
                >
                  <Check />
                  Usar relatório
                </button>
              </div>
            )}
            <div className="atlas-report-links">
              <a
                download="modelo-atlas.csv"
                href={
                  "data:text/csv;charset=utf-8," +
                  encodeURIComponent(
                    "\ufeffData;Campanha;Custo;Cliques;Conversões\r\n" +
                      date(today) +
                      ";Exemplo;12,50;10;1",
                  )
                }
              >
                <Download />
                Baixar modelo
              </a>
              {reports[channel] && (
                <button
                  disabled={reading}
                  onClick={() => {
                    if (confirm("Remover este relatório do Atlas?")) apply();
                  }}
                >
                  Remover relatório
                </button>
              )}
            </div>
          </div>
        ) : !all.length ? (
          <div className="atlas-report-welcome" data-reveal>
            <div>
              <h3>
                Suas campanhas <em>em números.</em>
              </h3>
              <p>
                Compare investimento, cliques e conversões do Google Ads e do
                TikTok Ads.
              </p>
              <button
                className="atlas-report-primary"
                onClick={() => {
                  filter("");
                  demo(true);
                }}
              >
                Explorar exemplo <ArrowRight />
              </button>
            </div>
            <ReportPreview today={today} days={days} />
          </div>
        ) : (
          <>
            <div className="atlas-report-info" data-reveal>
              <span>
                {date(daily[0].date)} – {date(end)}
              </span>
              {preview ? (
                <button
                  onClick={() => {
                    demo(false);
                    filter("");
                  }}
                >
                  Sair do exemplo <X />
                </button>
              ) : (
                <select
                  aria-label="Canal"
                  value={scope}
                  onChange={(e) => filter(e.target.value)}
                >
                  <option value="">Todos os canais</option>
                  {channels
                    .filter((c) => reports[c])
                    .map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                </select>
              )}
            </div>
            <div className="atlas-report-metrics" data-reveal>
              {keys.map((key) => (
                <button
                  key={key}
                  aria-pressed={metric === key}
                  onClick={() => measure(key)}
                >
                  <span>{metrics[key]}</span>
                  <strong>{fmt(total(visible, key), key)}</strong>
                </button>
              ))}
            </div>
            <Graph daily={daily} metric={metric} />
            <div className="atlas-report-table" data-reveal>
              <div>
                <b>Campanhas</b>
                {keys.map((k) => (
                  <span key={k}>{metrics[k]}</span>
                ))}
              </div>
              {campaigns.map((group) => (
                <div key={group[0].channel + group[0].campaign}>
                  <b>
                    <SymbolAd channel={group[0].channel} />
                    {group[0].campaign}
                  </b>
                  {keys.map((k) => (
                    <span key={k}>{fmt(total(group, k), k)}</span>
                  ))}
                </div>
              ))}
              {!visible.length && <p>Nenhuma campanha no período.</p>}
            </div>
          </>
        )}
        {!channel && (
          <div className="atlas-report-bottom" data-enter>
            <button onClick={() => creative("Texto do anúncio")}>
              <PenLine />
              Texto do anúncio
              <ArrowUpRight />
            </button>
            <button onClick={() => creative("Estúdio")}>
              <ImagePlus />
              Abrir Estúdio
              <ArrowUpRight />
            </button>
          </div>
        )}
        <p className="atlas-report-note">
          <ShieldCheck />
          <span>
            {all.length && !channel
              ? "O período termina na última data dos relatórios. O traço indica dados indisponíveis."
              : "Os arquivos ficam neste navegador até você recarregar a página ou sair."}
          </span>
        </p>
      </div>
    </WorkspaceDialog>
  );
}
