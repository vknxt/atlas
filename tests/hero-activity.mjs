import { chromium } from "playwright";
import assert from "node:assert/strict";
const site = process.env.SITE || "http://127.0.0.1:3129";
const browser = await chromium.launch();
try {
  const errors = [];
  await Promise.all(
    ["/chat", "/recursos", "/"].map(async (path) => {
      const voice = path === "/recursos";
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript(() =>
        sessionStorage.setItem("atlas.intro", "seen"),
      );
      await page.goto(site + path, { waitUntil: "domcontentloaded" });
      const title = page.locator(voice ? "#voice-title" : "h1").first();
      const active = title.locator('[data-active="true"]');
      await active.waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (voice)
        await title.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      const box = page.locator(voice ? ".voice-tracks" : ".askbox").first();
      await page.waitForTimeout(1650);
      const top = await box.evaluate((el) => el.offsetTop);
      const initial = await active.textContent();
      const changed = () =>
        page.waitForFunction(
          ({ selector, text }) =>
            document.querySelector(selector)?.textContent !== text,
          {
            selector: (voice ? "#voice-title" : "h1") + ' [data-active="true"]',
            text: initial,
          },
          { timeout: 7000 },
        );
      await changed();
      const next = await active.textContent();
      assert.equal(await box.evaluate((el) => el.offsetTop), top);
      const field = page.getByLabel("Pergunte ao Atlas");
      if (voice) {
        await page.locator(".voice-tracks button").first().click();
        await page.waitForFunction(
          () => document.querySelector("#voice audio").currentTime > 0.1,
        );
      } else {
        await field.fill("Teste de rascunho");
      }
      await page.waitForTimeout(4600);
      assert.equal(await active.textContent(), next);
      if (voice) {
        await page
          .getByRole("button", { name: "Parar áudio", exact: true })
          .click();
        await title.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await page.waitForFunction(
          () => document.querySelector("#voice audio").paused,
        );
      } else await field.fill("");
      await page.waitForFunction(
        ({ selector, text }) =>
          document.querySelector(selector)?.textContent !== text,
        {
          selector: (voice ? "#voice-title" : "h1") + ' [data-active="true"]',
          text: next,
        },
        { timeout: 7000 },
      );
      await page.waitForTimeout(1000);
      assert.equal(await box.evaluate((el) => el.offsetTop), top);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      console.log(path, initial, next, await active.textContent());
      await page.close();
    }),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
