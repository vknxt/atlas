import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { TOTP, Secret } from "otpauth";
const dir = await mkdtemp(join(tmpdir(), "atlas-security-"));
const url = "http://127.0.0.1:3142";
const server = spawn(
  process.execPath,
  [
    "../../node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "3142",
  ],
  {
    cwd: "apps/web",
    env: {
      ...process.env,
      ATLAS_PUBLIC_ORIGIN: "",
      ATLAS_KEY_DIR: join(dir, "keys"),
      ATLAS_DB: join(dir, "users.sqlite"),
    },
    stdio: "inherit",
  },
);
let browser;
try {
  for (let n = 0; n < 50; n++) {
    if (server.exitCode !== null) throw Error("Server stopped");
    if (
      await fetch(url + "/api")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((r) => setTimeout(r, 300));
  }
  browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const p = await context.newPage();
  p.setDefaultTimeout(9000);
  const issues = [];
  p.on("pageerror", (e) => issues.push(e.message));
  p.on("console", (msg) => {
    if (msg.type() === "error" && msg.text().includes("Security Policy"))
      issues.push("CSP");
  });
  const email = "tester@example.org",
    password = "teste-local-seguro";
  const dialog = p.getByRole("dialog");
  const click = (name) =>
    dialog.getByRole("button", { name, exact: true }).click();
  const fill = async (name) => {
    await dialog.locator("input[name=email]").fill(email);
    await dialog.locator("input[name=password]").fill(password);
    await click(name);
  };
  const open = async () => {
    await p.goto(url + "/ajuda");
    await p.getByRole("button", { name: "Gerenciar segurança" }).click();
  };
  await open();
  await click("Criar conta");
  await fill("Criar conta");
  await dialog.locator(".security-panel").waitFor();
  await dialog.screenshot({ path: "test-results/security-mobile.png" });
  const first = await p.request.get(url + "/api");
  const firstTag = first.headers()["x-atlas-session"];
  assert.ok(firstTag);
  const stale = await p.context().newPage();
  stale.setDefaultTimeout(9000);
  await stale.goto(url + "/ajuda");
  await stale.getByRole("button", { name: "Gerenciar segurança" }).click();
  await stale.locator(".security-panel").waitFor();
  await click("Ativar verificação em duas etapas");
  await dialog.locator("input[name=password]").fill(password);
  await click("Configurar autenticador");
  await dialog.locator(".security-qr img").waitFor();
  assert.ok(
    await dialog
      .locator(".security-qr img")
      .evaluate((e) => e.naturalWidth > 0),
  );
  const secret = await dialog.locator("code").textContent();
  const otp = new TOTP({ secret: Secret.fromBase32(secret) });
  await dialog.locator("input[name=code]").fill(otp.generate());
  await click("Confirmar ativação");
  await dialog.locator(".security-backup").waitFor();
  const codes = await dialog.locator(".security-backup code").allTextContents();
  assert.equal(codes.length, 8);
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
  await click("Já guardei os códigos");
  await stale.getByRole("dialog", { name: "Sessão encerrada" }).waitFor();
  await stale.close();
  for (const tag of [firstTag, null]) {
    const attempt = await p.request.post(url + "/api", {
      headers: { Origin: url, ...(tag ? { "X-Atlas-Session": tag } : {}) },
      data: { action: "profile", name: "Outra aba", tone: 0 },
    });
    assert.equal(attempt.status(), 401);
  }
  const current = await p.request.get(url + "/api");
  assert.equal(current.status(), 200);
  assert.notEqual(current.headers()["x-atlas-session"], firstTag);
  assert.equal((await current.json()).name, (await first.json()).name);
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(url + "/chat");
  await p.getByRole("button", { name: "Menu da conta" }).click();
  await p.getByRole("menuitem", { name: "Configurações", exact: true }).click();
  await click("Segurança e dados");
  await dialog
    .getByText("Verificação em duas etapas ativa", { exact: true })
    .waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.context().clearCookies();
  await open();
  await fill("Entrar");
  await dialog.locator("input[name=code]").fill(codes[0]);
  await click("Entrar");
  await click("Baixar meus dados");
  await dialog.locator("input[name=password]").fill(password);
  await dialog.locator("input[name=code]").fill(codes[1]);
  const file = p.waitForEvent("download");
  await click("Baixar meus dados");
  const contents = await readFile(await (await file).path(), "utf8");
  assert.equal(JSON.parse(contents).account.email, email);
  assert.ok(!contents.includes(secret));
  await click("Excluir minha conta");
  await dialog.locator("input[name=password]").fill(password);
  await dialog.locator("input[name=code]").fill(codes[2]);
  await dialog.locator("input[name=confirmation]").fill("EXCLUIR");
  await click("Excluir minha conta");
  await p.getByRole("dialog", { name: "Conta excluída" }).waitFor();
  assert.equal((await p.request.get(url + "/api")).status(), 200);
  assert.equal(await (await p.request.get(url + "/api")).json(), null);
  // Simulate a browser replacing its shared cookie while a previous tab is offline.
  const post = (data, tag) =>
    p.request.post(url + "/api", {
      headers: { Origin: url, ...(tag ? { "X-Atlas-Session": tag } : {}) },
      data,
    });
  const account = (email) => post({ action: "register", email, password });
  const a = await account("first@example.org");
  const b = await account("second@example.org");
  assert.equal(a.status(), 200);
  assert.equal(b.status(), 200);
  const edit = { action: "profile", name: "Conta de teste", tone: 0 };
  assert.equal(
    (await post(edit, a.headers()["x-atlas-session"])).status(),
    401,
  );
  const after = await (await p.request.get(url + "/api")).json();
  assert.equal(after.email, "second@example.org");
  assert.equal(after.name, (await b.json()).name);
  assert.equal(
    (await post(edit, b.headers()["x-atlas-session"])).status(),
    200,
  );
  // Revoke this session from an independent device while the tab stays open.
  await p.clock.install();
  await open();
  await dialog.locator(".security-panel").waitFor();
  const device = await browser.newContext();
  const login = await device.request.post(url + "/api", {
    headers: { Origin: url },
    data: { action: "login", email: after.email, password },
  });
  assert.equal(login.status(), 200);
  const revoke = await device.request.post(url + "/api", {
    headers: {
      Origin: url,
      "X-Atlas-Session": login.headers()["x-atlas-session"],
    },
    data: { action: "security", operation: "sessions", password },
  });
  assert.equal(revoke.status(), 200);
  await p.clock.fastForward(61000);
  await p.getByRole("dialog", { name: "Sessão encerrada" }).waitFor();
  assert.equal((await p.request.get(url + "/api")).status(), 401);
  await device.close();
  assert.deepEqual(issues, []);
  console.log(
    "Sessões em duas abas, troca de conta, segundo fator, recuperação, exportação e exclusão OK",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const end = once(server, "exit");
    server.kill();
    await end;
  }
  await rm(dir, { recursive: true, force: true });
}
