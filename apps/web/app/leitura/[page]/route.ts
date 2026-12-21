import {
  guides,
  origin,
  pages,
  pageUrl,
  slugs,
  titleOf,
  planText,
  type PublicPage,
} from "../../public-guide";
const content = {
  inicio:
    "## Comece por uma tarefa\n\n- Prepare uma minuta e preencha as lacunas antes de exportar para Word.\n- Localize cláusulas e compare duas versões de um contrato.\n- Faça um simulado da OAB e revise as questões comentadas.\n\nNesta prévia, a IA depende de um provedor configurado. Confira os fatos e as fontes antes de usar qualquer resposta.",
  recursos:
    "## Como funciona\n\n1. Anexe um documento com texto ou cole o conteúdo.\n2. Confira as passagens encontradas e consulte a fonte oficial.\n3. Revise o texto e exporte a minuta para Word.\n\nA JURIS e o Atlas Voice são apresentados com exemplos. As consultas processuais abrem no site principal.",
  planos:
    "## Planos\n\n- " +
    planText.replaceAll("\n", "\n- ") +
    "\n\nO site principal processa assinaturas via Asaas por Pix, boleto ou cartão. Confira as condições antes de contratar.",
  academy:
    "## Preparação para a OAB\n\nResponda a três questões, leia os comentários e revise com cartões. O progresso do simulado fica neste navegador.\n\n## Cursos\n\n- OAB 1ª Fase\n- IA na Advocacia\n- Advocacia Digital\n\nSão cursos livres. O certificado é opcional.",
  ajuda:
    "## Dúvidas frequentes\n\n### Preciso de cartão?\n\nA conta gratuita dispensa cartão. O editor e o simulado podem ser experimentados sem conta.\n\n### Onde ficam as conversas?\n\nO histórico salvo fica associado à sua conta e pode ser apagado. O envio ao provedor exige confirmação.\n\n### Como falar com a equipe?\n\nConsulte os canais na [página de contato](" +
    pageUrl("contato") +
    ").",
};
function body(p: PublicPage) {
  if (p in content) return content[p as keyof typeof content];
  return guides[p as keyof typeof guides].sections
    .map(
      ([title, text, label, link]) =>
        "## " +
        title +
        "\n\n" +
        text +
        "\n\n[" +
        label +
        "](" +
        new URL(link, origin).href +
        ")",
    )
    .join("\n\n");
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ page: string }> },
) {
  const { page } = await params;
  const key = slugs.find((s) => s === page);
  if (!key) return new Response(null, { status: 404 });
  const text = [
    "# " + titleOf(key),
    pages[key].description,
    body(key),
    "## Outras páginas",
    slugs
      .filter((s) => s !== key)
      .map((s) => "- [" + titleOf(s) + "](" + pageUrl(s) + ")")
      .join("\n"),
    "",
  ].join("\n\n");
  return new Response(text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      Link:
        "<" +
        pageUrl(key) +
        '>; rel="canonical", <' +
        origin +
        '/llms.txt>; rel="describedby"; type="text/plain"',
    },
  });
}
