import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { contentPolicy } from "./lib/csp.mjs";

// Generate the nonce at the rendering boundary, never from caller input.
export function proxy(request: NextRequest) {
  const nonce = randomBytes(24).toString("base64");
  const policy = contentPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-atlas-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/|api(?:/|$)|mcp(?:/|$)|leitura/|.*\\.[^/]+$).*)"],
};
