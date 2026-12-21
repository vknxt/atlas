import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const site = process.env.SITE || "http://127.0.0.1:3129";
const errors = [];
const browser = await chromium.launch();
await mkdir("test-results", { recursive: true });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 150));
  });
  await p.addInitScript(() => sessionStorage.setItem("atlas.intro", "seen"));
  const toggle = p.locator("button.atlas-theme:visible");
  const visit = async (path) => {
    const ready = p.waitForResponse(
      (r) => new URL(r.url()).pathname === "/api",
    );
    await p.goto(site + path, { waitUntil: "domcontentloaded" });
    await ready;
    await toggle.waitFor();
    await p.evaluate(() => document.fonts.ready);
  };
  async function check(dark) {
    await p
      .getByRole("button", {
        name: dark ? "Usar modo claro" : "Usar modo escuro",
        exact: true,
      })
      .waitFor();
    assert.equal(
      await toggle.getAttribute("data-state"),
      dark ? "dark" : "light",
    );
    assert.equal(
      await p.locator("html[data-atlas-night]").count(),
      Number(dark),
    );
    assert.equal(await toggle.locator("[data-star]").count(), 6);
  }
  const shot = async (name) =>
    p.screenshot({ path: "test-results/theme-" + name + ".png" });
  await visit("/");
  await check(false);
  await p.waitForTimeout(1300);
  await shot("day");
  await toggle.focus();
  await p.keyboard.press("Enter");
  await check(true);
  await p.waitForTimeout(350);
  assert.ok(
    await toggle.evaluate(
      (b) => b.querySelector('[data-body="sun"]').getAnimations().length,
    ),
  );
  await toggle.click();
  await check(false);
  await p.waitForTimeout(650);
  await toggle.click();
  await check(true);
  await p.waitForTimeout(1900);
  assert.equal(
    await toggle
      .locator('[data-body="moon"]')
      .evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  await shot("night");
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [
    1920, 1440, 1280, 1160, 1159, 1024, 961, 960, 768, 430, 390, 375, 366, 360,
    320,
  ]) {
    await p.setViewportSize({ width, height: 840 });
    const boxes = await p
      .locator(
        ".topbar > a, .topbar #navigation:visible, .topactions button:visible",
      )
      .evaluateAll((nodes) =>
        nodes.map((n) => {
          const b = n.getBoundingClientRect();
          return [Math.round(b.x), Math.round(b.right)];
        }),
      );
    assert.ok(
      boxes.every(
        ([l, r], i) => l >= 0 && r <= width && (!i || l >= boxes[i - 1][1] + 3),
      ),
      JSON.stringify({ width, boxes }),
    );
    if (width === 390 || width === 320) await shot("phone-" + width);
  }
  await p.getByLabel("Menu", { exact: true }).click();
  await p.locator(".phone-login").waitFor();
  await p.keyboard.press("Escape");
  await visit("/chat");
  await check(true);
  await p.locator(".desk.midnight").waitFor();
  await p.setViewportSize({ width: 1440, height: 900 });
  await shot("chat");
  await toggle.click();
  await check(false);
  assert.equal(
    await toggle.evaluate((b) => b.getAnimations({ subtree: true }).length),
    0,
  );
  await p.locator(".desk.daylight").waitFor();
  await visit("/recursos");
  await check(false);
  await toggle.click();
  await check(true);
  await visit("/");
  await check(true);
  assert.deepEqual(errors, []);
  console.log(
    "Tema verificado em 15 larguras, com navegação entre páginas, teclado, cliques rápidos e movimento reduzido.",
  );
} finally {
  await browser.close();
}
