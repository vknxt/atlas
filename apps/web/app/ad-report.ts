import Papa from "papaparse";
export type Channel = "Google Ads" | "TikTok Ads";
export type Row = {
  day: string;
  campaign: string;
  spend: number;
  clicks: number;
  conversions: number | null;
  channel: Channel;
};
export type Metric = "spend" | "clicks" | "conversions";
export const channels: Channel[] = ["Google Ads", "TikTok Ads"];
export function dayKey(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function dateValue(text: string) {
  const key = text.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, "$3-$2-$1");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(key) ||
    dayKey(new Date(key + "T12:00:00")) !== key
  )
    throw Error("Use datas válidas em DD/MM/AAAA ou AAAA-MM-DD.");
  return key;
}
const normalize = (v: string) =>
  v
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function numeric(v: string, pt: boolean) {
  const raw = v.replace(/^R\$\s*/, "").replace(/\s/g, "");
  const ok = pt
    ? /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/
    : /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/;
  if (!ok.test(raw))
    throw Error("Confira os valores e os separadores decimais.");
  const n = Number(
    pt ? raw.replaceAll(".", "").replace(",", ".") : raw.replaceAll(",", ""),
  );
  if (!Number.isFinite(n) || n > 1e10) throw Error("Valor fora do limite.");
  return n;
}
export function readReport(text: string, channel: Channel): Row[] {
  const header = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .slice(0, 10)
    .find((line) =>
      /(?:^|[;,\t])\s*"?(dia|data|day|date)"?\s*[;,\t]/i.test(line),
    );
  if (!header) throw Error("Inclua uma coluna de data por dia no CSV.");
  const result = Papa.parse<string[]>(text.slice(text.indexOf(header)), {
    skipEmptyLines: "greedy",
    delimitersToGuess: [";", ",", "\t"],
  });
  if (result.errors.some((e) => e.type === "Quotes"))
    throw Error("Confira as aspas do arquivo CSV.");
  const [columns, ...data] = result.data;
  const col = (...labels: string[]) =>
    columns.findIndex((v) => labels.includes(normalize(v)));
  const day = col("dia", "data", "day", "date"),
    name = col("campanha", "nome da campanha", "campaign", "campaign name"),
    spend = col(
      "custo",
      "investimento",
      "cost",
      "spend",
      "custo (brl)",
      "cost (brl)",
      "valor gasto",
    ),
    clicks = col(
      "cliques",
      "clicks",
      "clicks (all)",
      "cliques (todos)",
      "cliques (destino)",
      "clicks (destination)",
    ),
    conv = col("conversoes", "conversions", "conv."),
    currency = col("moeda", "codigo da moeda", "currency", "currency code");
  if ([day, name, spend, clicks].includes(-1))
    throw Error(
      "Inclua data, campanha, custo e cliques. Use o modelo se necessário.",
    );
  if (data.length > 20000)
    throw Error("Importe até 20.000 linhas por arquivo.");
  const pt = ["dia", "data"].includes(normalize(columns[day]));
  const rows: Row[] = [];
  for (const [i, line] of data.entries()) {
    const fields = line.map((v) => v.trim());
    if (/^total(?:\s*:|$)/i.test(fields[day]) || /^total\s*:/i.test(fields[0]))
      continue;
    try {
      const campaign = fields[name];
      if (
        fields.length !== columns.length ||
        !campaign ||
        campaign.length > 220
      )
        throw Error("Confira as colunas e o nome da campanha.");
      if (currency >= 0 && fields[currency].toUpperCase() !== "BRL")
        throw Error("Este painel aceita apenas valores em reais.");
      const count = numeric(fields[clicks], pt);
      if (!Number.isInteger(count))
        throw Error("Cliques devem ser números inteiros.");
      rows.push({
        channel,
        day: dateValue(fields[day]),
        campaign,
        spend: numeric(fields[spend], pt),
        clicks: count,
        conversions:
          conv < 0 || ["", "--", "—", "-"].includes(fields[conv])
            ? null
            : numeric(fields[conv], pt),
      });
    } catch (e) {
      throw Error("Registro " + (i + 1) + ". " + (e as Error).message);
    }
  }
  if (!rows.length) throw Error("Nenhuma campanha encontrada no arquivo.");
  return rows;
}
export function period(end: string, days: number) {
  const d = new Date(end + "T12:00:00");
  d.setDate(d.getDate() - days);
  return Array.from({ length: days }, () => {
    d.setDate(d.getDate() + 1);
    return dayKey(d);
  });
}
export function total(rows: Row[], metric: Metric) {
  if (!rows.length || rows.some((row) => row[metric] === null)) return null;
  return rows.reduce((sum, row) => sum + Number(row[metric]), 0);
}
export function aggregate(rows: Row[], days: number, end: string) {
  const dates = period(end, days);
  const groups = new Map<string, Row[]>(),
    daily = new Map<string, Row[]>();
  const visible = rows.filter((row) => row.day >= dates[0] && row.day <= end);
  for (const row of visible) {
    const key = row.channel + "|" + row.campaign;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
    if (!daily.has(row.day)) daily.set(row.day, []);
    daily.get(row.day)!.push(row);
  }
  return {
    visible,
    campaigns: Array.from(groups.values()).sort(
      (a, b) => total(b, "spend")! - total(a, "spend")!,
    ),
    daily: dates.map((date) => ({ date, rows: daily.get(date) ?? [] })),
  };
}
export function sample(end: string) {
  return period(end, 90).flatMap((day, i) =>
    channels.map((channel, j) => {
      const clicks = Math.round(
        33 +
          17 * Math.sin(i * 0.43 + j * 1.8) +
          11 * Math.cos(i * 1.75) +
          i * 0.45 +
          j * 4,
      );
      return {
        channel,
        day,
        campaign: j
          ? "Aulas de revisão"
          : i % 3
            ? "Guia de estudos"
            : "Simulado de domingo",
        spend: clicks * (j ? 0.58 : 0.87),
        clicks,
        conversions: Math.floor(clicks / 9),
      };
    }),
  );
}
