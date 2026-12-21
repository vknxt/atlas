const patterns = [
  ["Processo", /\b\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}\b/g],
  ["CNPJ", /\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g],
  ["CPF", /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g],
  ["E-mail", /[\w.%+-]{1,100}@[\w.-]{1,150}\.[a-z]{2,30}\b/gi],
  [
    "Telefone",
    /(?<!\d)(?:\+55[ -]?)?(?:\(\d{2}\)|\d{2})[ -]?9?\d{4}[- ]?\d{4}(?!\d)/g,
  ],
] as const;

// Merge overlapping detections so a manual selection never exposes part of an identifier.
export function redact(text: string, manual: string) {
  const hits: { start: number; end: number; kind: string }[] = [];
  for (const [kind, pattern] of patterns) {
    for (const match of text.matchAll(pattern)) {
      hits.push({
        kind,
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  }
  const terms = [
    ...new Set(
      manual
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ].sort((a, b) => b.length - a.length);
  if (terms.length) {
    const pattern = new RegExp(
      terms.map((term) => term.replace(/[.*+?^$()|[\]\\]/g, "\\$&")).join("|"),
      "giu",
    );
    for (const match of text.matchAll(pattern))
      hits.push({
        kind: "Termo",
        start: match.index,
        end: match.index + match[0].length,
      });
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: typeof hits = [];
  for (const hit of hits) {
    const previous = merged.at(-1);
    if (previous && hit.start < previous.end)
      previous.end = Math.max(hit.end, previous.end);
    else merged.push(hit);
  }
  const tags = new Map<string, string>(),
    counts = new Map<string, number>();
  let cursor = 0,
    output = "";
  for (const { start, end, kind } of merged) {
    const key = kind + ":" + text.slice(start, end).toLowerCase();
    counts.set(kind, (counts.get(kind) || 0) + 1);
    if (!tags.has(key)) tags.set(key, "[" + kind + " " + (tags.size + 1) + "]");
    output += text.slice(cursor, start) + tags.get(key);
    cursor = end;
  }
  return {
    text: output + text.slice(cursor),
    total: merged.length,
    counts: [...counts],
  };
}
