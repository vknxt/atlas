import {
  sessionSettings,
  validPost,
  matchesSession,
  sessionTag,
} from "../../lib/request";
import { NextRequest, NextResponse } from "next/server";
import { storage, Problem } from "../store";
import { z, ZodError } from "zod";
import { BodyError, readJson } from "../../lib/json-body";
const send = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...(status === 429 ? { "Retry-After": "60" } : {}),
    },
  });
const email = z.email().max(254);
let inFlight = 0;
async function handle(req: NextRequest) {
  try {
    const { secure, name } = sessionSettings();
    const session = req.cookies.get(name)?.value || "";
    let key = session;
    let result: unknown;
    const post = req.method === "POST";
    const view = req.nextUrl.searchParams.get("view");
    if (!post && view === "session") {
      if (!session) return send(null);
      storage().principal(session);
      return send({ tag: sessionTag(session) });
    }
    if (post) {
      if (!validPost(req)) return send({ error: "Origem inválida." }, 403);
      const bound = matchesSession(req, session);
      if (bound) storage().principal(session);
      const { data: raw, bytes } = await readJson(
        req,
        bound ? 3_100_000 : 4096,
      );
      if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return send({ error: "Pedido inválido." }, 400);
      const input = raw as Record<string, unknown>;
      if (typeof input.action !== "string")
        return send({ error: "Ação inválida." }, 400);
      if (input?.action !== "login" && input?.action !== "register" && !bound) {
        return send(
          { error: "A sessão mudou. Entre novamente.", sessionChanged: true },
          401,
        );
      }
      if (["login", "register", "security"].includes(input?.action)) {
        if (bytes > 4096) throw new BodyError(413);
        const security = input.action === "security";
        if (
          inFlight >= 4 ||
          !(security
            ? storage().allowRequest(
                "security",
                String(storage().principal(key).uid),
              )
            : storage().allowRequest("access", email.parse(input.email)))
        )
          return send(
            { error: "Aguarde um minuto para tentar novamente." },
            429,
          );
        inFlight++;
        try {
          if (security) {
            const response = await storage().security(key, input);
            key = response.key;
            result = response.body;
          } else key = await storage().act(key, input);
        } finally {
          inFlight--;
        }
      } else key = await storage().act(key, input);
    }
    const res = send(
      result ?? (key ? storage().state(key, view === "summary") : null),
    );
    if (key) res.headers.set("X-Atlas-Session", sessionTag(key));
    if (post && key !== session)
      res.cookies.set(name, key, {
        httpOnly: true,
        sameSite: "strict",
        secure,
        path: "/",
        maxAge: key ? 86400 : 0,
      });
    return res;
  } catch (e) {
    if (e instanceof Problem || e instanceof BodyError)
      return send({ error: e.message }, e.status);
    if (e instanceof ZodError || e instanceof SyntaxError)
      return send({ error: "Confira os campos e o tamanho dos textos." }, 400);
    return send({ error: "Falha no armazenamento local." }, 500);
  }
}
export { handle as GET, handle as POST };
