const maxText = 500_000;
function checkLength(length: number) {
  if (length > maxText) throw Error("O texto excede 500 mil caracteres.");
}

async function readText(file: File) {
  const reader = file
    .stream()
    .pipeThrough(new TextDecoderStream("utf-8", { fatal: true }))
    .getReader();
  let pendingCR = false;
  const parts: string[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      const part: string = (pendingCR ? "\r" : "") + (value ?? "");
      pendingCR = !done && part.endsWith("\r");
      const text = (pendingCR ? part.slice(0, -1) : part).replaceAll(
        "\r\n",
        "\n",
      );
      length += text.length;
      checkLength(length);
      parts.push(text);
      if (done) return parts.join("");
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export async function readFile(file: File) {
  if (file.size > 10000000) throw Error("Escolha um arquivo de até 10 MB.");
  if (/\.(txt|md)$/i.test(file.name)) return readText(file);
  if (!/\.pdf$/i.test(file.name)) throw Error("Use PDF, TXT ou MD.");
  const bytes = await file.arrayBuffer();
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
  const task = pdf.getDocument({ data: bytes });
  try {
    const doc = await task.promise;
    if (doc.numPages > 200) throw Error("Escolha um PDF com até 200 páginas.");
    const pages: string[] = [];
    let length = doc.numPages - 1;
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const reader = page.streamTextContent().getReader();
      const parts: string[] = [];
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          for (const item of value.items) {
            if (!("str" in item)) continue;
            length += item.str.length + 1;
            checkLength(length);
            parts.push(item.str, item.hasEOL ? "\n" : " ");
          }
        }
      } finally {
        await reader.cancel().catch(() => {});
        page.cleanup();
      }
      pages.push(parts.join("").replaceAll("\f", " "));
    }
    return pages.join("\f");
  } finally {
    await task.destroy();
  }
}
