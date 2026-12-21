import { test } from "node:test";
import assert from "node:assert/strict";
import { chunks, contextFor } from "../apps/web/app/conversation.ts";
import { openStore } from "../apps/web/app/store.ts";
test("mensagens e rascunhos respeitam sessão e versão", async (t) => {
  const db = openStore();
  t.after(() => db.close());
  const signup = (email) =>
    db.act("", { action: "register", email, password: "senha-sintetica" });
  const key = await signup("um@example.org"),
    other = await signup("dois@example.org");
  const thread = {
    action: "thread",
    version: 0,
    id: crypto.randomUUID(),
    mode: 0,
    title: "Rascunho",
    messages: [],
    draft: "Pergunta",
  };
  await db.act(key, thread);
  assert.equal(db.state(key).threads[0].draft, "Pergunta");
  const pin = { action: "pinThread", id: thread.id, pinned: true };
  await assert.rejects(db.act(other, pin));
  await db.act(key, pin);
  assert.equal(db.state(key).threads[0].pinned, 1);
  assert.deepEqual(db.state(other).threads, []);
  await assert.rejects(db.act(other, thread));
  await assert.rejects(
    db.act(other, { action: "removeThread", id: thread.id }),
  );
  await assert.rejects(db.act(key, thread));
  await db.act(key, {
    ...thread,
    version: 1,
    messages: [{ role: "user", content: "teste" }],
  });
  assert.equal(db.state(key).threads[0].messages.length, 1);
  assert.equal(db.state(key).threads[0].pinned, 1);
  await db.act(key, { ...pin, pinned: false });
  assert.equal(db.state(key).threads[0].pinned, 0);
  await db.act(key, { action: "removeThread", id: thread.id });
  assert.deepEqual(db.state(key).threads, []);
});
test("fluxo de teste preserva caracteres UTF-8 em pacotes divididos", async () => {
  const data =
    'data: {"choices":[{"delta":{"content":"ação"}}]}\r\n\r\ndata: [DONE]\n\n';
  const raw = new TextEncoder().encode(data);
  const body = new ReadableStream({
    start(c) {
      for (const byte of raw) c.enqueue(Uint8Array.of(byte));
      c.close();
    },
  });
  let output = "";
  for await (const s of chunks(body)) output += s;
  assert.equal(output, "ação");
});
test("o servidor interrompe e cancela fluxos acima dos limites", async () => {
  for (const [data, reason] of [
    ["x".repeat(2 * 1024 * 1024 + 1), /Fluxo/],
    ["data: " + "x".repeat(128 * 1024), /Evento/],
    [
      'data: {"choices":[{"delta":{"content":"' + "x".repeat(16001) + '"}}]}\n',
      /Resposta/,
    ],
  ]) {
    let cancelled = false;
    const body = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode(data));
      },
      cancel() {
        cancelled = true;
      },
    });
    await assert.rejects(chunks(body).next(), reason);
    assert.ok(cancelled);
  }
});
test("contexto seleciona trechos da página pertinente", () => {
  const text = "abc ".repeat(2500) + "\fCondições da entrega";
  assert.match(
    contextFor(text, "Qual o prazo de entrega?"),
    /Página 2\] Condições da entrega/,
  );
});
