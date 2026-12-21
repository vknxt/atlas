import { chromium } from "playwright";
import assert from "node:assert/strict";

const site = process.env.SITE || "http://127.0.0.1:3129";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  await page.addInitScript(() => {
    sessionStorage.setItem("atlas.intro", "seen");
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      window.violations.push([e.effectiveDirective, e.blockedURI]),
    );
  });
  const nonces = new Set();
  for (const path of [
    "/",
    "/planos",
    "/ajuda",
    "/recursos",
    "/chat",
    "/academy",
    "/contato",
    "/privacidade",
    "/sobre",
    "/termos",
    "/",
  ]) {
    const res = await page.goto(site + path);
    const policy = res.headers()["content-security-policy"] || "";
    const nonce = policy.match(
      /script-src 'self' 'nonce-([^']+)' 'strict-dynamic'/,
    )?.[1];
    assert.ok(nonce, "Política sem nonce em " + path);
    assert.equal(nonces.has(nonce), false);
    nonces.add(nonce);
    assert.match(res.headers()["cache-control"], /no-store/);
    assert.doesNotMatch(policy, /script-src [^;]*'unsafe-inline'/);
    assert.equal(
      await page
        .locator("#atlas-webmcp")
        .evaluate((el, n) => el.nonce === n, nonce),
      true,
    );
    assert.doesNotMatch(policy, /'unsafe-eval'/);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(650);
    if (path === "/ajuda") {
      const loaded = await page.evaluate(() =>
        Array.from(document.fonts)
          .filter(
            (font) =>
              font.family.includes("Newsreader") && font.status === "loaded",
          )
          .map((font) => font.style)
          .sort(),
      );
      assert.deepEqual(loaded, ["italic", "normal"]);
    }
    if (path === "/chat" && !process.env.SITE) {
      const pdf = await browser.newPage();
      await pdf.setContent("<p>Teste de leitura de documento</p>");
      const buffer = await pdf.pdf();
      await pdf.close();
      await page.getByLabel("Selecionar anexo").setInputFiles({
        name: "documento.pdf",
        mimeType: "application/pdf",
        buffer,
      });
      await page
        .getByText("documento.pdf", { exact: true })
        .first()
        .waitFor({ timeout: 9000 });
    }
    assert.deepEqual(await page.evaluate(() => window.violations), []);
    assert.deepEqual(errors, []);
    console.log(path, "OK");
  }
} finally {
  await browser.close();
}
