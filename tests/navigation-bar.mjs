import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch();
const site = process.env.SITE || "http://127.0.0.1:3129";
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1920, height: 950 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => sessionStorage.setItem("atlas.intro", "seen"));
  const bar = page.locator(".mn-dock[data-ready]");
  const tabs = bar.locator(".mn-tab");
  async function aligned(index) {
    await bar.waitFor();
    await page.waitForFunction(
      (i) => {
        const dock = document.querySelector(".mn-dock[data-ready]");
        if (!dock) return false;
        const bead = dock.querySelector(".mn-bead").getBoundingClientRect();
        const buttons = Array.from(dock.querySelectorAll(".mn-tab"));
        if (bead.width < 27 || buttons.length !== 6) return false;
        return buttons.every((button, j) => {
          const tab = button.getBoundingClientRect();
          const icon = button.querySelector(".mn-icon").getBoundingClientRect();
          const dy = icon.y + icon.height / 2 - tab.y;
          if (j !== i) return dy > tab.height * 0.2;
          return (
            Math.abs(bead.x + bead.width / 2 - tab.x - tab.width / 2) < 1 &&
            Math.abs(icon.x + icon.width / 2 - bead.x - bead.width / 2) < 1 &&
            Math.abs(dy) < 1
          );
        });
      },
      index,
      { timeout: 5000 },
    );
    assert.doesNotMatch(
      await bar.evaluate((el) => el.outerHTML),
      /NaN|Infinity/,
    );
  }
  await page.goto(site + "/", { waitUntil: "domcontentloaded" });
  await aligned(0);
  await page.getByRole("button", { name: "Usar modo escuro" }).click();
  await aligned(0);
  // Reproduce a frame with collapsed children followed by recovery at the
  // same outer width. The indicator must not cache the collapsed positions.
  await bar.evaluate(async (dock) => {
    const row = dock.querySelector(".mn-slots");
    const frame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    row.style.display = "flex";
    for (const tab of row.children) tab.style.flex = "0 0 0px";
    dock.style.height = "59px";
    await frame();
    await frame();
    row.style.display = "";
    for (const tab of row.children) tab.style.flex = "";
  });
  await aligned(0);
  for (let i = 0; i < 6; i++) {
    await tabs.nth(i).hover();
    await aligned(i);
  }
  await page.mouse.move(2, 2);
  await aligned(0);
  await bar.evaluate((dock) => {
    dock.style.height = "";
  });
  await page.goto(site + "/recursos", { waitUntil: "domcontentloaded" });
  await aligned(2);
  for (const width of [1440, 1160, 961, 960, 390, 320, 1920]) {
    await page.setViewportSize({ width, height: 840 });
    if (width <= 960)
      await page.getByRole("button", { name: "Menu", exact: true }).click();
    await aligned(2);
    if (width <= 960) await page.keyboard.press("Escape");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await tabs.last().hover();
  await aligned(5);
  await page.mouse.move(2, 2);
  await aligned(2);
  await tabs.nth(2).focus();
  await page.keyboard.press("ArrowRight");
  await aligned(3);
  await page.keyboard.press("Home");
  await aligned(0);
  assert.deepEqual(errors, []);
  console.log(
    "Barra alinhada após carregamento, troca de tema, redimensionamento, hover e teclado.",
  );
} finally {
  await browser.close();
}
