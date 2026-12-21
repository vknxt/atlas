import { atlas } from "./sources";

export const origin = "https://atlas.rede.wine";
export const topics = [
  "cartao",
  "assinatura",
  "pagamento",
  "historico",
  "profissional",
  "ferramentas",
];
export const email = "camacho@atlasbr.top";
export const whatsapp = "https://wa.me/5561986751463";
export const guides = {
  sobre: {
    label: "Sobre",
    title: "Conheça o Atlas",
    heading: ["A prática jurídica", "e o estudo da OAB."],
    description:
      "O Atlas reúne ferramentas para preparar minutas, comparar documentos e estudar para o Exame de Ordem.",
    sections: [
      [
        "Para quem advoga",
        "Abra o editor, preencha os dados da peça e confira os trechos citados. Ao revisar um contrato, compare a versão recebida com a anterior antes de exportar o texto.",
        "Explorar recursos",
        "/recursos",
      ],
      [
        "Para quem estuda",
        "Faça um simulado, leia os comentários de cada questão e retome seus estudos com cartões de revisão.",
        "Fazer o simulado",
        "/academy",
      ],
      [
        "Quem desenvolve o Atlas",
        "A equipe New Flight Map desenvolve o Atlas em São Paulo, sob a direção de Lucas Camacho. Esta versão está em testes. Cursos, assinaturas e consultas processuais continuam no site principal.",
        "Perfil da Atlas",
        atlas + "/sobre",
      ],
    ],
  },
  contato: {
    label: "Contato",
    title: "Contato e suporte",
    heading: ["Fale com", "a equipe Atlas."],
    description:
      "Escolha um canal para tirar dúvidas sobre a conta, pedir suporte ou tratar de privacidade. Evite enviar senhas e documentos de clientes.",
    sections: [
      [
        "E-mail",
        "Informe a página em que ocorreu o problema e descreva o que tentou fazer. Para assuntos de privacidade, indique o pedido no assunto.",
        email,
        "mailto:" + email,
      ],
      [
        "WhatsApp",
        "Para falar com a equipe, abra a conversa no número +55 61 98675-1463. Confira o destinatário antes de enviar sua mensagem.",
        "Abrir WhatsApp",
        whatsapp,
      ],
      [
        "Dúvidas frequentes",
        "Veja como funciona o acesso gratuito, onde ficam as conversas e como consultar as condições dos planos.",
        "Consultar a central de ajuda",
        "/ajuda",
      ],
    ],
  },
  termos: {
    label: "Termos",
    title: "Termos de uso e pagamentos",
    heading: ["Condições", "de uso."],
    description:
      "Confira o que está disponível nesta versão do Atlas, os limites das ferramentas e onde consultar as condições de assinatura.",
    sections: [
      [
        "Responsabilidade pelo uso",
        "Minutas, exemplos e respostas são materiais de apoio. Confira os fatos, as fontes, os prazos e os dados das partes com um profissional antes de usar o documento.",
        "Consultar as fontes",
        "/recursos#fontes",
      ],
      [
        "Acesso e documentos",
        "Use apenas textos que você tem permissão para compartilhar. Nesta versão de teste, prefira exemplos fictícios e remova dados sigilosos antes de anexar arquivos.",
        "Entender a privacidade",
        "/privacidade",
      ],
      [
        "Assinaturas e pagamentos",
        "Esta prévia não processa pagamentos. As ofertas, a contratação e o cancelamento ficam no site principal. Confira as condições vigentes antes de contratar.",
        "Ler os termos completos",
        atlas + "/termos",
      ],
    ],
  },
  privacidade: {
    label: "Privacidade",
    title: "Privacidade e dados",
    heading: ["Seus dados", "no Atlas."],
    description:
      "Veja quais informações esta versão guarda no navegador e na conta e como pedir ajuda para remover dados.",
    sections: [
      [
        "Neste dispositivo",
        "O navegador guarda preferências como o tema do chat e o progresso do simulado. Um cookie mantém a sessão da conta por até 24 horas.",
        "Ver dúvidas frequentes",
        "/ajuda",
      ],
      [
        "Na sua conta",
        "O servidor armazena o perfil, o e-mail, o hash da senha e o conteúdo salvo, incluindo conversas, projetos, prazos, números de processos, textos extraídos e revisões. O envio do chat a um provedor de IA depende da sua confirmação.",
        "Ver como funciona o chat",
        "/recursos",
      ],
      [
        "Exclusão e suporte",
        "Em Ajuda, abra Gerenciar segurança para baixar os dados da sua conta ou excluir a conta do banco ativo. A exclusão não cancela assinaturas externas nem remove cópias de segurança, preferências do navegador e arquivos já baixados. Para outros pedidos, contate a equipe sem enviar senhas ou documentos de terceiros.",
        "Falar com a equipe",
        "/contato",
      ],
    ],
  },
} as const;

export type Guide = keyof typeof guides;
export const pages = {
  inicio: {
    title: "Atlas | Assistente jurídico para advocacia e OAB",
    description:
      "Prepare minutas, compare contratos, pesquise em documentos e estude para a OAB com o Atlas. Experimente o editor e o simulado gratuito.",
  },
  recursos: {
    title: "Recursos da JURIS e Atlas Voice | Atlas",
    description:
      "Aprenda a revisar contratos, conferir fontes e exportar minutas em Word. Ouça três conversas de exemplo com o Atlas Voice.",
  },
  academy: {
    title: "Simulado da OAB e cursos | Atlas Academy",
    description:
      "Treine para a OAB com um simulado gratuito de três questões, comentários, cartões de revisão e cursos da Atlas Academy.",
  },
  planos: {
    title: "Planos e preços | Atlas",
    description:
      "Compare os planos Gratuito, Player Digital e Pro do Atlas. Consulte valores, créditos mensais, recursos de estudo e ferramentas jurídicas.",
  },
  ajuda: {
    title: "Ajuda, segurança e privacidade | Atlas",
    description:
      "Encontre respostas sobre acesso gratuito, assinatura, privacidade, histórico de conversas e suporte do Atlas.",
  },
  ...guides,
};
export type PublicPage = keyof typeof pages;
export const slugs = Object.keys(pages) as PublicPage[];
export function pageUrl(page: PublicPage) {
  return origin + "/" + (page === "inicio" ? "" : page);
}
export function titleOf(page: PublicPage) {
  return pages[page].title.split(" | ")[0];
}
export const plans = [
  {
    name: "Gratuito",
    price: "0.00",
    detail:
      "3 respostas por dia, um anexo por pergunta, simulado da OAB e cursos gratuitos.",
  },
  {
    name: "Player Digital",
    price: "49.99",
    detail:
      "2.000 créditos por mês, Voice e ferramentas para criação digital. Sem JURIS ou Academy.",
  },
  {
    name: "Pro",
    price: "149.99",
    detail:
      "6.000 créditos por mês, JURIS, Academy, Voice e suporte prioritário.",
  },
];
export const planText = plans
  .map(
    (p) =>
      p.name +
      " · R$ " +
      p.price.replace(".", ",") +
      (p.price === "0.00" ? "" : "/mês") +
      " — " +
      p.detail,
  )
  .join("\n");
