export class BodyError extends Error {
  status: number;
  constructor(status: number) {
    super(
      status === 413 ? "Pedido muito grande." : "Corpo de requisição inválido.",
    );
    this.status = status;
  }
}

// Measure the actual bytes, including when a proxy removes Content-Length.
export async function readJson(
  request: Request,
  limit: number,
): Promise<{ data: unknown; bytes: number }> {
  const header = request.headers.get("content-length");
  if (header !== null && !/^\d+$/.test(header)) throw new BodyError(400);
  const expected = header === null ? null : Number(header);
  if (expected !== null && expected > limit) throw new BodyError(413);
  const encoding = request.headers.get("content-encoding");
  if (encoding && encoding.toLowerCase() !== "identity")
    throw new BodyError(415);
  const reader = request.body?.getReader();
  if (!reader) throw new BodyError(400);
  let count = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > limit) throw new BodyError(413);
      if (expected !== null && count > expected) throw new BodyError(400);
      text += decoder.decode(value, { stream: true });
    }
    if (expected !== null && count !== expected) throw new BodyError(400);
    return { data: JSON.parse(text + decoder.decode()), bytes: count };
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error instanceof BodyError ? error : new BodyError(400);
  } finally {
    reader.releaseLock();
  }
}
