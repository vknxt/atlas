export type Source = { id: number; title: string; body: string };
export type Project = {
  id: number;
  title: string;
  note: string;
  version: number;
  docs: Source[];
};
export function excerpts(docs: Source[], query: string) {
  const q = query.trim().toLowerCase();
  const rows = [];
  for (const doc of docs) {
    let page = 0;
    for (const part of doc.body.split("\f")) {
      page++;
      const lines = part.split("\n");
      for (const [index, line] of lines.entries()) {
        if (!line.trim()) continue;
        const start = line.toLowerCase().indexOf(q);
        if (start < 0) continue;
        const from = Math.max(0, start - 110),
          to = from + Math.max(350, q.length + 150);
        const text =
          (from ? "…" : "") +
          line.slice(from, to) +
          (to < line.length ? "…" : "");
        const ref =
          doc.title +
          " (#" +
          doc.id +
          "), p. " +
          page +
          ", linha " +
          (index + 1);
        rows.push({
          text,
          ref,
          doc,
          page,
          line: index + 1,
          offset: start - from + Number(from > 0),
        });
        if (rows.length === 100) return rows;
      }
    }
  }
  return rows;
}
