import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const site = process.env.SITE || "http://127.0.0.1:3129";
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.addInitScript(() => sessionStorage.setItem("atlas.intro", "seen"));
  page.on("pageerror", (e) => errors.push(e.message));
  const visit = async (route) => {
    await page.goto(site + route, { waitUntil: "domcontentloaded" });
    await page.locator("h1 .hero-phrases").waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  const hero = page.locator("h1 .hero-phrases");
  const active = hero.locator('[data-active="true"]');
  await visit("/");
  const heading = page.getByRole("heading", {
    level: 1,
    name: "Seu assistente jurídico com IA.",
    exact: true,
  });
  await heading.waitFor();
  await page.waitForTimeout(1400);
  const origin = await page.locator(".home-profile p").boundingBox();
  for (const phrase of [
    "de redação.",
    "de revisão.",
    "de pesquisa.",
    "jurídico com IA.",
  ]) {
    await active.filter({ hasText: phrase }).waitFor({ timeout: 6000 });
    await page.waitForTimeout(900);
    assert.ok(await heading.isVisible());
    assert.equal(
      await active.evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
    const box = await page.locator(".home-profile p").boundingBox();
    assert.ok(Math.abs(box.y - origin.y) < 1, "A legenda mudou de posição");
  }
  await page
    .getByRole("button", { name: "Estudo para a OAB", exact: true })
    .click();
  assert.equal(await active.textContent(), "no seu ritmo.");
  await active.filter({ hasText: "com questões." }).waitFor({ timeout: 5000 });
  await page
    .getByRole("button", { name: "Escritório ou empresa", exact: true })
    .click();
  assert.equal(await active.textContent(), "cada detalhe.");
  await page.locator(".resources-heading").scrollIntoViewIfNeeded();
  await page
    .locator('.resources-heading [data-active="true"]')
    .filter({ hasText: "à revisão." })
    .waitFor({ timeout: 6000 });
  assert.equal(await active.textContent(), "cada detalhe.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(3200);
  assert.equal(await active.textContent(), "cada detalhe.");
  await page.locator(".atlas-theme").click();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/academy", "/recursos", "/ajuda", "/planos"]) {
    await visit(route);
    await page.locator("html[data-atlas-night]").waitFor();
    assert.equal(await hero.locator("span:visible").count(), 1);
    const background = await page
      .locator("main > section")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    assert.ok(
      !background.includes("rgb(222, 236, 255)"),
      route + " recebeu o fundo claro",
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await hero
      .locator('span:nth-child(2)[data-active="true"]')
      .waitFor({ timeout: 5500 });
    await page.emulateMedia({ reducedMotion: "reduce" });
  }
  assert.deepEqual(errors, []);
  console.log(
    "Seis títulos verificados. Ciclo, posição, leitura assistiva, perfis, visibilidade e movimento reduzido OK.",
  );
} finally {
  await browser.close();
}
