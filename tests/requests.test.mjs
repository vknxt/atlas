import { test } from "node:test";
import assert from "node:assert/strict";
import { readJson } from "../apps/web/lib/json-body.ts";
import { openStore } from "../apps/web/app/store.ts";

function sample(text, headers = {}) {
  const bytes = new TextEncoder().encode(text);
  const stream = new ReadableStream({
    start(controller) {
      for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
  return new Request("https://example.org", {
    method: "POST",
    duplex: "half",
    headers,
    body: stream,
  });
}

test("limite efetivo de bytes com UTF-8, mesmo sem comprimento declarado", async () => {
  const text = JSON.stringify({ a: "ação" });
  const n = Buffer.byteLength(text);
  assert.deepEqual(await readJson(sample(text), n), {
    bytes: n,
    data: { a: "ação" },
  });
  await assert.rejects(readJson(sample(text), n - 1), { status: 413 });
  await assert.rejects(readJson(sample(text, { "content-length": "1" }), n), {
    status: 400,
  });
  await assert.rejects(
    readJson(sample(text, { "content-encoding": "gzip" }), n),
    { status: 415 },
  );
  await assert.rejects(readJson(sample("{"), n), { status: 400 });
});

test("cadastro exige 15 caracteres e rejeita padrões triviais", async (t) => {
  const store = openStore();
  t.after(() => store.close());
  for (const password of [
    "apenas-teste",
    "12345678901234567890",
    " ".repeat(16),
    "x".repeat(16),
    "🔏".repeat(8) + "abc",
  ]) {
    await assert.rejects(
      store.act("", {
        action: "register",
        email: "test@example.org",
        password,
      }),
      { status: 400 },
    );
  }
});
