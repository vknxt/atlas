import { BodyError, readJson } from "../../lib/json-body";
import { catalog, toolOutput } from "../public-tools";
import { origin } from "../public-guide";
import { capabilities, serverInfo, versions } from "./protocol";

function fail(id: unknown, code: number, message: string, status = 200) {
  return Response.json(
    { jsonrpc: "2.0", id, error: { code, message } },
    { status },
  );
}
const limit = 8192;
export async function POST(request: Request) {
  const source = request.headers.get("origin");
  if (source !== null && source !== origin)
    return new Response(null, { status: 403 });
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return new Response(null, { status: 415 });
  const protocol = request.headers.get("mcp-protocol-version");
  if (protocol && !versions.includes(protocol))
    return new Response(null, { status: 400 });
  let msg;
  try {
    const { data } = await readJson(request, limit);
    if (!data || typeof data !== "object" || Array.isArray(data))
      return fail(null, -32600, "Invalid Request", 400);
    msg = data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof BodyError && error.status !== 400)
      return new Response(null, { status: error.status });
    return fail(null, -32700, "Parse error", 400);
  }
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string")
    return fail(null, -32600, "Invalid Request", 400);
  const { id, method } = msg;
  const params = (msg.params === undefined ? {} : msg.params) as Record<
    string,
    unknown
  >;
  if (id === undefined && method.startsWith("notifications/"))
    return new Response(null, { status: 202 });
  if (
    typeof id !== "string" &&
    (typeof id !== "number" || !Number.isSafeInteger(id))
  )
    return fail(null, -32600, "Invalid Request", 400);
  if (!params || typeof params !== "object" || Array.isArray(params))
    return fail(id, -32602, "Invalid params");
  const ok = (result: unknown) => Response.json({ jsonrpc: "2.0", id, result });
  switch (method) {
    case "initialize":
      return ok({
        protocolVersion:
          typeof params.protocolVersion === "string" &&
          versions.includes(params.protocolVersion)
            ? params.protocolVersion
            : versions[0],
        capabilities,
        serverInfo,
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: catalog });
    case "tools/call": {
      const result =
        typeof params.name === "string" ? toolOutput(params.name) : null;
      const args = params.arguments;
      if (
        !result ||
        (args !== undefined &&
          (!args ||
            typeof args !== "object" ||
            Array.isArray(args) ||
            Object.keys(args).length))
      )
        return fail(id, -32602, "Invalid params");
      return ok(result);
    }
    default:
      return fail(id, -32601, "Method not found");
  }
}
export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
