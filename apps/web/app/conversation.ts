export type Turn = {
  role: "user" | "assistant";
  content: string;
  file?: string;
  context?: string;
};
export type Thread = {
  updated: number;
  pinned: number;
  id: string;
  mode: number;
  title: string;
  messages: Turn[];
  version: number;
  draft: string;
};
export function contextFor(text: string, question: string) {
  const words = new Set(question.toLowerCase().match(/[\p{L}\d]{4,}/gu) ?? []);
  const blocks: { text: string; score: number; order: number }[] = [];
  for (const [page, part] of text.split("\f").entries()) {
    for (let start = 0; start < part.length; start += 1200) {
      const block = part.slice(start, start + 1200);
      const tokens = new Set(
        block.toLowerCase().match(/[\p{L}\d]{4,}/gu) ?? [],
      );
      let score = 0;
      for (const token of tokens) if (words.has(token)) score++;
      blocks.push({
        text: "[Página " + (page + 1) + "] " + block,
        score,
        order: blocks.length,
      });
    }
  }
  return blocks
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .sort((a, b) => a.order - b.order)
    .map((b) => b.text)
    .join("\n\n");
}
export async function* chunks(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let received = 0;
  let emitted = 0;
  const maxLine = 128 * 1024;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw Error("O provedor interrompeu a resposta.");
      received += value.byteLength;
      if (received > 2 * 1024 * 1024) throw Error("Fluxo muito grande.");
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      if (buffer.length > maxLine) throw Error("Evento muito grande.");
      for (const line of lines) {
        if (line.length > maxLine) throw Error("Evento muito grande.");
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") return;
        const event = JSON.parse(payload);
        const choice = event.choices?.[0];
        if (event.error || choice?.finish_reason === "content_filter")
          throw Error("Resposta indisponível.");
        const content = choice?.delta?.content;
        if (typeof content === "string" && content.length) {
          emitted += content.length;
          if (emitted > 16000) throw Error("Resposta excedeu o limite.");
          yield content;
        }
        if (choice?.finish_reason === "length") {
          const note = "\n\n[Limite de resposta atingido]";
          if (emitted + note.length <= 16000) yield note;
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
