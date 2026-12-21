import { origin, pages, slugs, titleOf, pageUrl } from "../public-guide";
export const dynamic = "force-static";
export function GET() {
  const links = slugs.map(
    (p) =>
      "- [" + titleOf(p) + "](" + pageUrl(p) + "): " + pages[p].description,
  );
  return new Response(
    [
      "# Atlas",
      "",
      "> " + pages.inicio.description,
      "",
      "O Atlas é uma plataforma brasileira em fase de testes. A geração de respostas depende de um provedor configurado. Revise minutas e fontes com um profissional. As compras acontecem no site principal.",
      "",
      "## Produto e ajuda",
      "",
      ...links.slice(0, 5),
      "",
      "## Empresa e atendimento",
      "",
      ...links.slice(5),
      "",
      "## Optional",
      "",
      "- [Índice em Markdown](" +
        origin +
        "/leitura/inicio): use Accept: text/markdown nas páginas públicas.",
      "- [Ferramentas públicas](" +
        origin +
        "/.well-known/mcp/server-card.json): consulte planos e recursos em modo de leitura.",
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
