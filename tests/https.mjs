import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir, homedir } from "node:os";
import { join } from "node:path";
import { request } from "node:https";
import { X509Certificate, createHash } from "node:crypto";
import assert from "node:assert/strict";
const cert =
  process.env.ATLAS_TLS_CERT || join(homedir(), ".atlas", "tls", "cert.pem");
const ca = await readFile(cert);
const folder = await mkdtemp(join(tmpdir(), "atlas-tls-"));
const url = "https://127.0.0.1:3449";
const server = spawn(process.execPath, ["secure-server.mjs"], {
  cwd: "apps/web",
  env: {
    ...process.env,
    ATLAS_DB: join(folder, "test.sqlite"),
    ATLAS_KEY_DIR: join(folder, "keys"),
    ATLAS_TLS_CERT: cert,
    ATLAS_PUBLIC_ORIGIN: url,
    ATLAS_BIND: "127.0.0.1",
    ATLAS_PORT: "3449",
    ATLAS_AI_KEY: "",
  },
  stdio: "inherit",
});
function send(path, options = {}, body) {
  return new Promise((resolve, reject) => {
    const req = request(
      url + path,
      {
        ca,
        agent: false,
        minVersion: "TLSv1.3",
        ecdhCurve: "X25519MLKEM768",
        ...options,
      },
      (res) => {
        const protocol = res.socket.getProtocol();
        res.resume();
        res.on("end", () =>
          resolve({ status: res.statusCode, headers: res.headers, protocol }),
        );
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}
let browser;
try {
  let first;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error("Servidor indisponível.");
    try {
      first = await send("/");
      break;
    } catch (err) {
      if (err.code !== "ECONNREFUSED") throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.equal(first.protocol, "TLSv1.3");
  assert.equal(first.status, 200);
  assert.match(
    first.headers["content-security-policy"],
    /frame-ancestors 'none'/,
  );
  const policy = first.headers["content-security-policy"];
  assert.match(policy, /default-src 'self'/);
  assert.match(
    policy,
    /script-src 'self' 'nonce-[A-Za-z0-9+/]{32}' 'strict-dynamic'(?:;|$)/,
  );
  assert.doesNotMatch(policy, /script-src [^;]*'unsafe-inline'/);
  assert.match(first.headers["cache-control"], /no-store/);
  const fresh = await send("/");
  assert.notEqual(fresh.headers["content-security-policy"], policy);
  assert.match(policy, /script-src-attr 'none'/);
  assert.doesNotMatch(policy, /'unsafe-eval'/);
  await assert.rejects(
    send("/", { ecdhCurve: "X25519" }),
    /handshake failure|no suitable key share/i,
  );
  await assert.rejects(
    send("/", {
      minVersion: "TLSv1.2",
      maxVersion: "TLSv1.2",
      ecdhCurve: "X25519",
    }),
    /protocol version/i,
  );
  assert.equal(
    (await send("/", { headers: { host: "localhost:3449" } })).status,
    421,
  );
  for (const path of [
    "/chat",
    "/ajuda",
    "/recursos",
    "/planos",
    "/academy",
    "/api",
    "/api/chat",
    "/icon.svg",
  ])
    assert.equal((await send(path)).status, 200, path);
  const body = JSON.stringify({
    action: "register",
    email: "secure@example.org",
    password: "senha-sintetica",
  });
  const post = (origin) =>
    send(
      "/api",
      {
        method: "POST",
        headers: {
          origin,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      body,
    );
  for (const origin of ["http://127.0.0.1:3449", "invalid", url + ":567"])
    assert.equal((await post(origin)).status, 403);
  const result = await post(url);
  assert.equal(result.status, 200);
  const cookie = result.headers["set-cookie"][0];
  for (const flag of [
    "__Host-atlas=",
    "HttpOnly",
    "Secure",
    "SameSite=strict",
    "Path=/",
  ])
    assert.ok(cookie.toLowerCase().includes(flag.toLowerCase()), flag);
  assert.equal(
    (await send("/api", { headers: { cookie: cookie.split(";")[0] } })).status,
    200,
  );
  const pin = createHash("sha256")
    .update(
      new X509Certificate(ca).publicKey.export({ type: "spki", format: "der" }),
    )
    .digest("base64");
  browser = await chromium.launch({
    args: ["--ignore-certificate-errors-spki-list=" + pin],
  });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(url + "/chat");
  await page.getByLabel("Pergunte ao Atlas").waitFor({ timeout: 15000 });
  assert.ok(await page.evaluate(() => window.isSecureContext));
  console.log(
    "TLS 1.3 híbrido em todas as rotas, rejeição de TLS 1.2 e X25519 isolado, origem, cookie e Chromium OK",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
  await rm(folder, { recursive: true, force: true });
}
