import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = (process.env.SITE || "http://127.0.0.1:3129").replace(/\/$/, "");
const site = "https://atlas.rede.wine";
const read = (path, accept = "text/html") =>
  fetch(base + path, { headers: { accept } });
const robots = await (await read("/robots.txt")).text();
assert.ok(
  robots.includes("Content-Signal:") &&
    robots.includes("Sitemap: " + site + "/sitemap.xml"),
);
const xml = await (await read("/sitemap.xml")).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.equal(new Set(urls).size, 9);
const llms = await (await read("/llms.txt")).text();
assert.match(llms, /^# Atlas\s+> /);
for (const url of urls) {
  const path = new URL(url).pathname;
  assert.equal(url, site + path);
  assert.ok(llms.includes("(" + url + ")"));
  assert.doesNotMatch(path, /^\/(?:chat|api)/);
  const res = await read(path),
    html = await res.text();
  assert.equal(res.status, 200);
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), url);
  assert.ok(html.includes('name="description"'));
  const ld = html.match(
    /<script type="application\/ld\+json">(.+?)<\/script>/s,
  );
  assert.ok(ld, url);
  const graph = JSON.parse(ld[1])["@graph"];
  assert.ok(graph.find((n) => n["@type"] === "Organization").sameAs.length);
  if (path === "/") {
    assert.ok(res.headers.get("link")?.includes("llms.txt"));
    for (const p of ["sobre", "contato", "termos", "privacidade"])
      assert.ok(html.includes('href="/' + p + '"'));
    assert.equal(
      graph.find((n) => n["@type"] === "SoftwareApplication").offers.length,
      3,
    );
  }
  const md = await read(path, "text/markdown");
  assert.match(md.headers.get("content-type"), /^text\/markdown/, url);
  assert.match(await md.text(), /^# /);
}
assert.match(
  (await read("/", "text/markdown;q=0, text/html")).headers.get("content-type"),
  /^text\/html/,
);
assert.equal((await read("/leitura/chat")).status, 404);
const card = await (await read("/.well-known/mcp/server-card.json")).json();
assert.equal(card.transport.endpoint, site + "/mcp");
const rpc = (method, params = {}, opts = {}) =>
  fetch(base + "/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...opts,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
const run = async (...args) => (await rpc(...args)).json();
assert.equal(
  (
    await run("initialize", {
      protocolVersion: card.protocolVersion,
      clientInfo: { name: "qa", version: "1.0" },
      capabilities: {},
    })
  ).result.serverInfo.name,
  card.name,
);
assert.equal(
  (await rpc("ping", {}, { origin: "https://example.invalid" })).status,
  403,
);
assert.equal((await run("tools/call", { name: "unknown" })).error.code, -32602);
assert.equal(
  (
    await run("tools/call", {
      name: card.tools[0].name,
      arguments: { unknown: true },
    })
  ).error.code,
  -32602,
);
assert.equal((await run("tools/list")).result.tools.length, 2);
const browser = await chromium.launch({
  args: [
    "--enable-blink-features=WebMCP,WebMCPTesting",
    "--enable-experimental-web-platform-features",
  ],
});
try {
  const native = await browser.newPage({ reducedMotion: "reduce" });
  await native.goto(base + "/");
  const results = await native.evaluate(async () => {
    const context = document.modelContext ?? navigator.modelContext;
    if (!context?.getTools || !context.executeTool) return null;
    const tools = await context.getTools();
    const answers = {};
    for (const tool of tools) {
      if (
        ["atlas_consultar_planos", "atlas_listar_recursos"].includes(tool.name)
      ) {
        answers[tool.name] = JSON.stringify(
          await context.executeTool(tool, {}),
        );
      }
    }
    return { names: tools.map((t) => t.name), answers };
  });
  if (results) {
    assert.ok(results.names.includes("atlas_abrir_ajuda"));
    assert.match(results.answers.atlas_consultar_planos, /149,99/);
    assert.ok(results.answers.atlas_listar_recursos.includes(site));
    console.log("WebMCP nativo", browser.version(), results.names);
  } else {
    console.log("API experimental indisponível. Testando registro simulado.");
  }
  await native.close();
  // Run the actual server-rendered script before any framework code.
  const probe = await browser.newPage();
  const html = await (await read("/")).text();
  const head = html.split("</head>")[0];
  assert.ok(head.includes('id="atlas-webmcp"'));
  const tag = head.match(
    /<script id="atlas-webmcp"[^>]*>[\s\S]*?<\/script>/,
  )?.[0];
  assert.ok(tag);
  for (const scenario of [
    "navigator",
    "late",
    "rejected",
    "missing",
    "private",
  ]) {
    const setup = `<script>
      const calls = [];
      const errors = [];
      addEventListener("error", e => errors.push(e.message));
      addEventListener("unhandledrejection", () => errors.push("rejection"));
      const api = { registerTool(tool) {
        calls.push([tool.name,document.readyState]);
        if ("${scenario}" === "rejected" && calls.length === 1) return Promise.reject(new Error("not ready"));
      }};
      Object.defineProperty(document, "modelContext", { value: {} });
      Object.defineProperty(navigator, "modelContext", {value: ["late","missing"].includes("${scenario}") ? undefined : api, configurable:true});
    </script>`;
    const late =
      scenario === "late"
        ? '<script>Object.defineProperty(navigator,"modelContext",{value:api})</script>'
        : "";
    const url = base + (scenario === "private" ? "/chat" : "/");
    await probe.route(
      url,
      (route) =>
        route.fulfill({
          contentType: "text/html",
          body: "<!doctype html><head>" + setup + tag + late + "</head>",
        }),
      { times: 1 },
    );
    await probe.goto(url);
    const log = await probe.evaluate("({calls,errors})");
    assert.deepEqual(log.errors, []);
    assert.equal(
      log.calls.length,
      ["private", "missing"].includes(scenario)
        ? 0
        : scenario === "rejected"
          ? 3
          : 2,
      scenario,
    );
    if (scenario === "navigator") assert.equal(log.calls[0][1], "loading");
    if (scenario === "rejected") assert.equal(log.calls[0][0], log.calls[2][0]);
  }
  await probe.close();
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    window.toolsTest = [];
    const modelContext = {
      registerTool: (tool) => window.toolsTest.push(tool),
    };
    for (const target of [document, navigator])
      Object.defineProperty(target, "modelContext", {
        value: modelContext,
        configurable: true,
      });
  });
  await page.goto(base + "/");
  const form = page.locator('form[toolname="atlas_abrir_ajuda"]');
  assert.ok(await form.getAttribute("tooldescription"));
  for (const tool of card.tools) {
    const response = await run("tools/call", {
      name: tool.name,
      arguments: {},
    });
    const web = await page.evaluate(
      (name) => window.toolsTest.find((t) => t.name === name).execute({}),
      tool.name,
    );
    assert.deepEqual(response.result, web);
    assert.ok(web.content[0].text.includes(site));
  }
  await form.locator("select").selectOption("pagamento");
  await form.locator("button").click();
  await page.locator("details[open] #resposta-pagamento").waitFor();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(base + "/sobre");
    await page.evaluate(() => document.fonts.ready);
    const good = await page.evaluate(() => {
      const nav = document
        .querySelector(".guide-intro nav")
        .getBoundingClientRect();
      const body = document
        .querySelector(".guide-paper")
        .getBoundingClientRect();
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        (nav.right <= body.left || nav.bottom <= body.top)
      );
    });
    assert.ok(good, "Sobre " + width);
  }
} finally {
  await browser.close();
}
console.log(
  "Nove páginas e canonicals, sitemap, HTML, Markdown, WebMCP simulado, MCP HTTP e cinco larguras OK",
);
