import { test } from "node:test";
import assert from "node:assert/strict";
import { redact } from "../apps/web/app/redact.ts";

test("marcadores são estáveis e preservam páginas e linhas", () => {
  const data = redact(
    "A+B\nA+b\f000.000.000-00, 00.000.000/0000-00\n0000000-00.0000.0.00.0000\n(00) 90000-0000",
    "A+B",
  );
  assert.equal(data.total, 6);
  assert.equal(
    data.text,
    "[Termo 1]\n[Termo 1]\f[CPF 2], [CNPJ 3]\n[Processo 4]\n[Telefone 5]",
  );
});
test("seleção sobreposta não expõe parte do endereço", () => {
  const data = redact("Contato abc@example.org e texto.", "Contato abc\nabc");
  assert.equal(data.text, "[Termo 1] e texto.");
  assert.deepEqual(redact("texto autorizado", "").counts, []);
});
