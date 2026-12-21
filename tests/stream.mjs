import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const folder = await mkdtemp(join(tmpdir(), "atlas-stream-"));
const url = "http://127.0.0.1:3137";
const server = spawn(
  process.execPath,
  [
    "--import",
    "../../tests/synthetic-provider.mjs",
    "../../node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "3137",
  ],
  {
    cwd: "apps/web",
    env: {
      ...process.env,
      ATLAS_KEY_DIR: join(folder, "keys"),
      ATLAS_DB: join(folder, "chat.sqlite"),
      ATLAS_AI_ENDPOINT: "https://synthetic.invalid/chat/completions",
      ATLAS_AI_MODEL: "test-only",
      ATLAS_AI_KEY: "synthetic",
    },
    stdio: "inherit",
  },
);
let browser;
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw Error("Servidor de teste indisponível");
    if (
      await fetch(url)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((r) => setTimeout(r, 300));
  }
  const service = await fetch(url + "/api/chat");
  assert.deepEqual(await service.json(), { provider: "synthetic.invalid" });
  const headers = { "Content-Type": "application/json", Origin: url };
  assert.equal(
    (await fetch(url + "/api/chat", { method: "POST", headers, body: "{}" }))
      .status,
    401,
  );
  browser = await chromium.launch();
  const page = await browser.newPage();
  page.setDefaultTimeout(9000);
  await page.goto(url);
  const intro = page.locator(".atlas-intro");
  await intro.waitFor({ state: "detached", timeout: 12000 });
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Testar grátis").first().click();
  await page.getByLabel("E-mail").fill("stream@example.org");
  await page.getByLabel(/Senha/).fill("senha-teste-sintetico");
  await button("Criar conta").click();
  await page.getByText(/IA via synthetic/).waitFor();
  await page.getByLabel("Selecionar anexo").setInputFiles({
    name: "teste.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("DOC_TEST"),
  });
  await page.getByText("teste.txt").waitFor();
  await page.getByLabel("Pergunte ao Atlas").fill("Revisar texto de teste");
  page.once("dialog", (d) => d.dismiss());
  await button("Enviar pergunta").click();
  assert.equal(
    await page.getByLabel("Pergunte ao Atlas").inputValue(),
    "Revisar texto de teste",
  );
  page.once("dialog", (d) => d.accept());
  await button("Enviar pergunta").click();
  await page.getByText("Conversa salva.").waitFor();
  await page.reload();
  await intro.waitFor({ state: "detached", timeout: 12000 });
  const search = page.getByRole("textbox", { name: "Buscar conversas" });
  await search.fill("nenhum resultado");
  await page.getByText("Nenhuma conversa encontrada.").waitFor();
  await search.fill("sintetico");
  await button("Revisar texto de teste").waitFor();
  await search.fill("teste.txt");
  await button("Revisar texto de teste").click();
  await page.getByText("Retorno sintético.").waitFor();
  await button("Limpar busca").click();
  await page.keyboard.press("Control+Shift+k");
  const library = page.getByRole("dialog", { name: "Histórico de conversas" });
  await library.getByRole("textbox").fill("sintetico");
  await library
    .locator("mark")
    .filter({ hasText: /sintético/i })
    .first()
    .waitFor();
  await button("Fixar Revisar texto de teste").click();
  await button("Desafixar Revisar texto de teste").waitFor();
  await button("Fixadas").click();
  await library
    .getByRole("button", { name: "Revisar texto de teste", exact: true })
    .waitFor();
  await library.getByRole("button", { name: "Fechar", exact: true }).click();
  await library.waitFor({ state: "hidden" });
  // Regression: generic cosmetic rules used to hide every control in the dialog.
  const genericRules = await page.addStyleTag({
    content:
      ".ad-bar,.ad-bottom,.ad-links,.ad-note,.ad-scroll,.ad-table,.ad-top {display:none!important}",
  });
  await button("Anúncios").click();
  const dashboard = page.getByRole("dialog", { name: "Anúncios" });
  await dashboard.getByRole("heading", { name: "Anúncios" }).waitFor();
  assert.ok((await dashboard.boundingBox()).height > 250);
  await button("Explorar exemplo").click();
  await button("7 dias").click();
  assert.equal(await page.locator(".atlas-report-bar").count(), 7);
  await page.getByRole("button", { name: /Google Ads.*Importar CSV/ }).click();
  await page.getByLabel("Selecionar relatório CSV").setInputFiles({
    name: "relatorio.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "Dia;Campanha;Custo;Cliques\n26/11/2026;Curso;19,12;42",
    ),
  });
  await button("Usar relatório").click();
  await page
    .locator(".atlas-report-metrics")
    .getByText("42", { exact: true })
    .waitFor();
  await page.keyboard.press("Escape");
  await page
    .getByRole("dialog", { name: "Anúncios" })
    .waitFor({ state: "hidden" });
  await genericRules.evaluate((el) => el.remove());
  await button("Recolher painel").click();
  assert.equal(await search.isVisible(), false);
  await button("Expandir painel").click();
  await search.waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await button("Abrir menu").click();
  await button("Revisar texto de teste").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(
    await button("Abrir menu").evaluate((e) => document.activeElement === e),
    true,
  );
  await button("Abrir no editor").click();
  assert.equal(
    await page.getByLabel("Revisão", { exact: true }).inputValue(),
    "Retorno sintético.",
  );
  await button("Salvar como projeto").click();
  await page.getByRole("checkbox").check();
  await button("Criar projeto").click();
  await button("Renomear projeto").waitFor();
  await button("Chat").click();
  await page.getByText("Retorno sintético.").waitFor();
  await button("Abrir menu").click();
  await button("Projetos").click();
  assert.equal(
    await page.getByLabel("Revisão", { exact: true }).inputValue(),
    "Retorno sintético.",
  );
  console.log(
    "Chat com provedor sintético, consentimento, anexo, histórico e editor OK",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const exit = once(server, "exit");
    server.kill();
    await exit;
  }
  await rm(folder, { recursive: true, force: true });
}
