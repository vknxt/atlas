import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "../apps/web/app/files.ts";

test("importação mantém acentos e normaliza quebras entre pacotes", async () => {
  const data = new TextEncoder().encode("ação\r\nrevisão\r");
  const file = new File([data], "minuta.md");
  file.stream = () =>
    new ReadableStream({
      start(controller) {
        for (const byte of data) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    });
  assert.equal(await readFile(file), "ação\nrevisão\r");
});

test("o limite do documento considera o texto após a normalização", async () => {
  const ok = new File(["\r\n".repeat(500000)], "teste.txt");
  assert.equal((await readFile(ok)).length, 500000);
  const tooLarge = new File(["x".repeat(500001)], "teste.md");
  await assert.rejects(readFile(tooLarge), /500 mil/);
  await assert.rejects(
    readFile(new File([Uint8Array.of(255)], "teste.txt")),
    TypeError,
  );
});
