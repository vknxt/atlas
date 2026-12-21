import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch();
const url = process.env.SITE || "http://127.0.0.1:3129/";
const errors = [];
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(6000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [375, 812],
    [390, 844],
    [412, 915],
    [430, 932],
    [600, 860],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".audiences[data-indicator]").waitFor();
    if (width <= 960) {
      await button("Menu").tap();
      await page.locator(".mn-dock[data-ready]").waitFor();
      const labels = await page
        .locator("#navigation .mn-label")
        .evaluateAll((labels) =>
          labels.map((i) => ({
            w: i.getBoundingClientRect().width,
            max: i.parentNode.offsetWidth,
            opacity: getComputedStyle(i).opacity,
          })),
        );
      if (labels.some((l) => l.w > l.max || l.opacity !== "1"))
        errors.push(["nav labels", width, labels]);
      if (width === 390 || height < 400) {
        for (const name of [
          "Montar minuta",
          "Estudar com cartões",
          "Comparar versões",
          "Entrar na conta",
        ]) {
          await page
            .locator(".phone-links")
            .getByRole("button", { name, exact: true })
            .tap();
          await page.locator("dialog[open]").waitFor();
          await page.keyboard.press("Escape");
          await page.locator("dialog[open]").waitFor({ state: "detached" });
          await button("Menu").tap();
        }
      }
      await page.keyboard.press("Escape");
      await page.locator("#navigation").waitFor({ state: "hidden" });
    }
    assert.equal(await page.locator(".phone-chat").isVisible(), width <= 600);
    for (const profile of [
      "Sou advogado",
      "Estudo para a OAB",
      "Escritório ou empresa",
    ]) {
      await button(profile).tap();
      const issues = await page.evaluate(() => {
        const errors = [];
        if (document.documentElement.scrollWidth > innerWidth)
          errors.push("page overflow");
        for (const el of document.querySelectorAll(
          ".fld-intro .askbox,.fld-intro .submit,.fld-intro .audiences,.fld-intro .home-profile h1,.fld-intro .asktoolbar",
        )) {
          const box = el.getBoundingClientRect();
          if (
            box.right > innerWidth + 1 ||
            box.left < -1 ||
            el.scrollWidth > el.clientWidth + 2
          )
            errors.push([el.className, el.clientWidth, el.scrollWidth]);
        }
        if (
          innerWidth <= 600 &&
          innerHeight > 650 &&
          document.querySelector(".fld-intro .submit").getBoundingClientRect()
            .bottom > innerHeight
        )
          errors.push("submit offscreen");
        return errors;
      });
      if (issues.length) errors.push([width, profile, ...issues]);
    }
    if (width <= 600) {
      await page.locator(".phone-chat").tap();
      await page.locator(".desk").waitFor();
      await page
        .getByLabel("Pergunte ao Atlas")
        .fill("Teste de texto no celular");
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        errors.push([width, "chat overflow"]);
    }
    console.log(width, height);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
