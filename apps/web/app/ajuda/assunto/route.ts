import { topics } from "../../public-guide";
export function GET(request: Request) {
  const topic = new URL(request.url).searchParams.get("assunto");
  // A fragment inside the matching details opens it using native browser navigation.
  const link =
    topic && topics.includes(topic) ? "/ajuda#resposta-" + topic : "/ajuda";
  return new Response(null, {
    status: 303,
    headers: { Location: link, "Cache-Control": "no-store" },
  });
}
