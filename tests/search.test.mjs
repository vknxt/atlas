import { test } from "node:test";
import assert from "node:assert/strict";
import { excerpts } from "../apps/web/app/search.ts";
test("busca literal e referências em PDF com página sem texto", () => {
  const docs = [
    { id: 2, title: "Sintético", body: "\ftexto\nPrazo de revisão (30 dias)." },
  ];
  const [row] = excerpts(docs, "REVISÃO (30");
  assert.equal(row.ref, "Sintético (#2), p. 2, linha 2");
  assert.equal(row.offset, 9);
  assert.deepEqual(excerpts(docs, "revisao"), []);
  assert.deepEqual(excerpts(docs, "[.*"), []);
});
