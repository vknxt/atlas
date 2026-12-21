import type { NextRequest } from "next/server";
import { createHash } from "node:crypto";

// A tab keeps a non-secret binding to its session. Never return the cookie
// or its database digest to client JavaScript.
export const sessionTag = (key: string) =>
  createHash("sha256").update("atlas-tab-v1\0").update(key).digest("base64url");

export function matchesSession(req: NextRequest, key: string) {
  return !!key && req.headers.get("x-atlas-session") === sessionTag(key);
}

// Only the TLS entry point defines the public origin. Never trust forwarded headers.
export function sessionSettings() {
  const secure = Boolean(process.env.ATLAS_PUBLIC_ORIGIN);
  return { secure, name: secure ? "__Host-atlas" : "astra" };
}
export function validPost(req: NextRequest) {
  const host = req.headers.get("host");
  const origin = process.env.ATLAS_PUBLIC_ORIGIN;
  if (
    !host ||
    (origin
      ? origin !== "https://" + host
      : !/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host))
  )
    return false;
  const site = req.headers.get("sec-fetch-site");
  return (
    (!site || site === "same-origin") &&
    req.headers.get("origin") === (origin || "http://" + host) &&
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ===
      "application/json"
  );
}
