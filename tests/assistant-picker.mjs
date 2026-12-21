import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const site = process.env.SITE || "http://127.0.0.1:3129";
const errors = [];
try {
  for (const [path, width, height, reduce] of [
    ["/chat", 1440, 900, false],
    ["/", 390, 844, false],
    ["/", 320, 568, true],
    ["/chat", 320, 568, true],
    ["/", 1440, 900, true],
    ["/chat", 844, 390, true],
  ]) {
    const mobile = width < 500;
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: reduce ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(7000);
    await p.addInitScript(() => sessionStorage.setItem("atlas.intro", "seen"));
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text().slice(0, 120));
    });
    const ready = p.waitForResponse(
      (response) => new URL(response.url()).pathname === "/api",
      { timeout: 30000 },
    );
    await p.goto(site + path, { waitUntil: "domcontentloaded", timeout: 30000 });
    await ready;
    const trigger = p.getByRole("combobox", { name: "Assistente" });
    const layer = p.locator(".swarm-layer");
    const option = (name) => p.getByRole("option", { name, exact: true });
    const click = (el) => (mobile ? el.tap() : el.click());
    const question = p.getByLabel("Pergunte ao Atlas");
    const visible = () =>
      p.locator('.swarm-layer[data-phase="open"]').waitFor();
    await trigger.waitFor();
    await p.waitForTimeout(reduce ? 120 : 1200);
    await question.fill("Rascunho de teste");
    if (width === 320 && path === "/chat") {
      await p.getByRole("button", { name: "Usar modo escuro" }).click();
      await p.locator(".desk.midnight").waitFor();
    }
    await click(trigger);
    if (!reduce) {
      await layer.locator("canvas").waitFor();
      await p.waitForTimeout(110);
      await p.screenshot({
        path: "test-results/swarm-motion-" + width + ".png",
      });
    }
    await visible();
    assert.equal(await p.locator(".swarm-layer canvas").count(), 0);
    assert.equal(await option("Juris").getAttribute("aria-selected"), "true");
    const box = await layer.boundingBox();
    assert.ok(
      box.x >= 0 &&
        box.x + box.width <= width &&
        box.y >= 0 &&
        box.y + box.height <= height,
      JSON.stringify(box),
    );
    console.log(path, width, await layer.getAttribute("data-side"), box);
    await p.screenshot({
      path:
        "test-results/swarm-" +
        (path === "/" ? "home" : "chat") +
        "-" +
        width +
        ".png",
    });
    await click(option("Contratos"));
    await layer.waitFor({ state: "detached" });
    assert.equal(await trigger.innerText(), "Contratos");
    assert.equal(await question.inputValue(), "Rascunho de teste");
    assert.ok(
      await p
        .locator(".asktoolbar")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    if (path === "/chat")
      assert.match(await p.locator(".welcome h1").innerText(), /contrato/);
    await trigger.press("Enter");
    await visible();
    await trigger.press("ArrowUp");
    await trigger.press("Enter");
    await layer.waitFor({ state: "detached" });
    assert.equal(await trigger.innerText(), "OAB");
    await trigger.press("Space");
    await visible();
    await trigger.press("Home");
    await trigger.press("Escape");
    await layer.waitFor({ state: "detached" });
    assert.equal(await trigger.innerText(), "OAB");
    await click(trigger);
    await visible();
    await click(question);
    await layer.waitFor({ state: "detached" });
    assert.equal(await question.inputValue(), "Rascunho de teste");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
