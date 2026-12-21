import { card } from "../../../mcp/protocol";
export const dynamic = "force-static";
export function GET() {
  return Response.json(card);
}
