import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.SITE || "http://127.0.0.1:3129";
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem("atlas.intro", "seen"));
  await p.goto(base + "/chat", { waitUntil: "domcontentloaded" });
  const button = p.locator(".newturn:visible").first();
  const check = async () => {
    const style = await button.evaluate((b) => {
      const s = getComputedStyle(b);
      return [s.backgroundImage, s.color, b.innerText.trim(), s.opacity];
    });
    assert.match(style[0], /linear-gradient/);
    assert.equal(style[1], "rgb(255, 255, 255)");
    assert.equal(style[2], "Nova conversa");
    assert.equal(style[3], "1");
  };
  await button.waitFor();
  await p.waitForFunction(() => !document.querySelector(".newturn").disabled);
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") await p.locator(".chat-theme").click();
    await p.mouse.move(500, 200);
    await button.focus();
    await check();
    await button.hover();
    await p.waitForTimeout(320);
    await check();
    await p.mouse.down();
    await check();
    await p.mouse.up();
    await p.waitForTimeout(200);
    await check();
  }
  const dialog = p.locator("dialog.access[open]");
  await p.getByRole("button", { name: "Entrar", exact: true }).first().click();
  await dialog.waitFor();
  const line = dialog.locator(".hero-phrases > [data-active=true]");
  const email = dialog.getByLabel("E-mail", { exact: true }),
    password = dialog.getByLabel("Senha", { exact: true });
  const switchMode = () => dialog.locator(".access-switch button").click();
  for (const register of [false, true]) {
    await line
      .filter({ hasText: register ? "Suas ideias" : "Da dúvida" })
      .waitFor({ timeout: 8500 });
    const current = await line.textContent();
    await email.fill("teste@example.org");
    assert.equal(await email.inputValue(), "teste@example.org");
    await password.fill("texto local de teste");
    if (register) await dialog.locator("#password-hint.valid").waitFor();
    await p.waitForTimeout(4000);
    assert.equal(await line.textContent(), current);
    await switchMode();
    assert.equal(await dialog.locator("h2").count(), 1);
    assert.equal(await dialog.locator("form").count(), 1);
    assert.equal(await email.inputValue(), "teste@example.org");
    assert.equal(await password.inputValue(), "");
  }
  await p.keyboard.press("Escape");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(base + "/", { waitUntil: "domcontentloaded" });
  await p.locator(".topactions .cta").click();
  await dialog.waitFor();
  for (const width of [1440, 900, 768, 701, 700, 430, 390, 375, 360, 320]) {
    await p.setViewportSize({ width, height: width < 360 ? 568 : 844 });
    for (let i = 0; i < 2; i++) {
      const size = await dialog.evaluate((d) => [
        d.scrollWidth,
        d.clientWidth,
        d.querySelector(".access-line").clientHeight,
      ]);
      assert.ok(
        size[0] <= size[1] + 1 && size[2] > 0,
        JSON.stringify({ width, size }),
      );
      assert.equal(
        await dialog.locator(".hero-phrases > span:visible").count(),
        1,
      );
      await switchMode();
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Botão, temas, animação e pausa dos formulários, troca de modo e 10 larguras OK",
  );
} finally {
  await browser.close();
}
