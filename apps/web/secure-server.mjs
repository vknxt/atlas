import { readFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:https";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import tls from "node:tls";
import { X509Certificate } from "node:crypto";
import { isIP } from "node:net";
import { databasePath, openVault } from "./lib/vault.mjs";
import next from "next";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());
const origin = new URL(
  process.env.ATLAS_PUBLIC_ORIGIN || "https://127.0.0.1:3443",
);
if (origin.protocol !== "https:" || origin.href !== origin.origin + "/")
  throw Error("Defina uma origem HTTPS sem caminho ou credenciais.");
process.env.ATLAS_PUBLIC_ORIGIN = origin.origin;
const hostname = process.env.ATLAS_BIND || "127.0.0.1";
const port = Number(process.env.ATLAS_PORT || origin.port || 443);
const folder = join(homedir(), ".atlas", "tls");
const cert = readFileSync(
  process.env.ATLAS_TLS_CERT || join(folder, "cert.pem"),
);
const key = readFileSync(process.env.ATLAS_TLS_KEY || join(folder, "key.pem"));
const leaf = new X509Certificate(cert);
if (
  Date.now() < Date.parse(leaf.validFrom) ||
  Date.now() >= Date.parse(leaf.validTo) ||
  !(isIP(origin.hostname)
    ? leaf.checkIP(origin.hostname)
    : leaf.checkHost(origin.hostname))
)
  throw Error(
    "O certificado está fora da validade ou não corresponde ao endereço.",
  );
const group = "X25519MLKEM768";
tls.DEFAULT_MIN_VERSION = "TLSv1.3";
tls.DEFAULT_ECDH_CURVE = group;
const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();
const server = createServer(
  {
    key,
    cert,
    minVersion: "TLSv1.3",
    maxVersion: "TLSv1.3",
    ecdhCurve: group,
    handshakeTimeout: 10000,
    headersTimeout: 15000,
    requestTimeout: 60000,
  },
  async (req, res) => {
    if (
      req.headers.host !== origin.host ||
      !req.url?.startsWith("/") ||
      req.url.startsWith("//")
    ) {
      res.writeHead(421).end();
      return;
    }
    delete req.headers.forwarded;
    req.headers["x-forwarded-host"] = origin.host;
    req.headers["x-forwarded-proto"] = "https";
    req.headers["x-forwarded-port"] = origin.port || "443";
    req.headers["x-forwarded-for"] = req.socket.remoteAddress;
    if (!isIP(origin.hostname) && origin.hostname !== "localhost")
      res.setHeader("Strict-Transport-Security", "max-age=31536000");
    try {
      await handle(req, res);
    } catch {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  },
);
mkdirSync(dirname(databasePath()), { recursive: true, mode: 0o700 });
openVault(databasePath()).close();
await app.prepare();
server.listen(port, hostname, () =>
  console.log("Atlas HTTPS · TLS 1.3 · " + group + " · " + origin.origin),
);
