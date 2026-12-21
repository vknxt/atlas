import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";

const results = [];
const base = (process.env.SITE || "http://127.0.0.1:3129").replace(/\/$/, "");
const paths = ["/", "/chat", "/recursos", "/ajuda"];
const [label = "base", runs = "3"] = process.argv.slice(2);
if (
  !/^[a-zA-Z0-9_-]+$/.test(label) ||
  !Number.isInteger(Number(runs)) ||
  Number(runs) < 1
)
  throw Error("Informe um nome simples e o número de rodadas.");
mkdirSync("test-results", { recursive: true });
const b = await chromium.launch();
const issues = [];
console.log("Chromium", b.version());
try {
  for (let run = 1; run <= Number(runs); run++)
    for (const width of [390, 1440])
      for (const path of paths) {
        const page = await b.newPage({
          viewport: { width, height: width === 390 ? 844 : 900 },
          deviceScaleFactor: width === 390 ? 2 : 1,
          isMobile: width === 390,
        });
        page.on("pageerror", (e) => issues.push(e.message));
        page.on("response", (r) => {
          if (r.status() >= 400) issues.push(r.status() + " " + r.url());
        });
        await page.addInitScript(() => {
          window.perfAtlas = { cls: 0, lcp: 0, long: 0, worst: 0 };
          for (const type of [
            "largest-contentful-paint",
            "layout-shift",
            "longtask",
          ])
            new PerformanceObserver((list) => {
              for (const e of list.getEntries()) {
                if (type === "largest-contentful-paint") {
                  window.perfAtlas.lcp = Math.round(e.startTime);
                  window.perfAtlas.el = e.element?.className
                    ?.toString()
                    ?.slice(0, 48);
                } else if (type === "layout-shift" && !e.hadRecentInput)
                  window.perfAtlas.cls += e.value;
                else if (type === "longtask") {
                  window.perfAtlas.long += Math.round(e.duration - 50);
                  window.perfAtlas.worst = Math.max(
                    window.perfAtlas.worst,
                    Math.round(e.duration),
                  );
                }
              }
            }).observe({ type, buffered: true });
        });
        await page.goto(base + path, {
          waitUntil: "domcontentloaded",
        });
        await page.waitForTimeout(4150);
        const metrics = await page.evaluate(() => {
          const req = [
            ...performance.getEntriesByType("navigation"),
            ...performance.getEntriesByType("resource"),
          ].map((r) => ({
            file: new URL(r.name).pathname.split("/").pop(),
            type: r.initiatorType,
            bytes: r.transferSize,
            raw: r.decodedBodySize,
            ms: Math.round(r.startTime),
          }));
          const size = (regex, key = "bytes") =>
            Math.round(
              req.reduce((s, r) => s + (regex.test(r.file) ? r[key] : 0), 0) /
                1024,
            );
          return {
            ...window.perfAtlas,
            fcp: Math.round(
              performance.getEntriesByName("first-contentful-paint")[0]
                ?.startTime,
            ),
            total: size(/.*/),
            js: size(/\.js$/),
            jsRaw: size(/\.js$/, "raw"),
            css: size(/\.css$/),
            img: size(/webp|avif|svg|jpg|png|^image$/),
            font: size(/woff/),
            count: req.length,
            req,
          };
        });
        const entry = { path, width, run, ...metrics };
        results.push(entry);
        console.log(path, width, run, entry.total + " KiB", entry.long + " ms");
        writeFileSync(
          "test-results/perf-" + label + ".json",
          JSON.stringify(results, null, 2),
        );
        if (run === 1)
          await page.screenshot({
            path:
              "test-results/perf-" +
              label +
              "-" +
              width +
              (path === "/" ? "-home" : "-" + path.slice(1)) +
              ".png",
          });
        await page.close();
      }
} finally {
  await b.close();
}
function summarize(path, width) {
  const rows = results.filter((r) => r.path === path && r.width === width);
  const median = (k) => {
    const values = rows.map((r) => r[k]).sort((a, b) => a - b);
    return (
      (values[Math.floor(values.length / 2)] +
        values[Math.floor((values.length - 1) / 2)]) /
      2
    );
  };
  return {
    path,
    width,
    ...Object.fromEntries(
      ["total", "js", "css", "font", "img", "long", "lcp", "cls"].map((k) => [
        k,
        +median(k).toFixed(4),
      ]),
    ),
  };
}
console.table(
  [390, 1440].flatMap((w) => paths.map((p) => summarize(p, w))),
);
if (issues.length) throw Error(issues.join("\n"));
