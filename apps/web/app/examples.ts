import { Building2, GraduationCap, Scale } from "lucide-react";
import { lease, constitution } from "./sources";
const crps =
  "https://www.gov.br/previdencia/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/conselho-de-recursos-da-previdencia-social/solicitacao-de-recursos";
export const cases = [
  {
    label: "Sou advogado",
    icon: Scale,
    title: "Seu assistente",
    headlines: [
      "jurídico com IA.",
      "de redação.",
      "de revisão.",
      "de pesquisa.",
    ] as const,
    desc: "Prepare minutas, compare contratos e confira as fontes.",
    name: "Juris",
    question: "Meu benefício do INSS foi negado. Ainda posso recorrer?",
    steps: [
      "Analisando o motivo do indeferimento",
      "Consultando as regras do recurso administrativo",
      "Organizando os documentos necessários",
    ],
    answer:
      "Sim, pode caber recurso administrativo. Confira o motivo da negativa, a data em que recebeu a decisão e o prazo informado. Reúna documentos que esclareçam o ponto que levou ao indeferimento.",
    sources: [
      ["Meu INSS", "https://meu.inss.gov.br/"],
      ["Conselho de Recursos", crps],
    ],
  },
  {
    label: "Estudo para a OAB",
    icon: GraduationCap,
    title: "Estude para a OAB",
    headlines: ["no seu ritmo.", "com questões.", "com cartões."] as const,
    desc: "Pratique com questões comentadas e cartões de revisão.",
    name: "OAB",
    question: "Como lembrar a regra sobre liberdade de expressão?",
    steps: [
      "Localizando o artigo 5º da Constituição",
      "Conferindo a redação do inciso IV",
      "Preparando uma questão de revisão",
    ],
    answer:
      "A manifestação do pensamento é livre, mas o anonimato é vedado. Ao ler uma questão, observe se ela confunde o direito de se manifestar com um direito irrestrito ao anonimato.",
    sources: [["Constituição Federal, art. 5º, IV", constitution]],
  },
  {
    label: "Escritório ou empresa",
    icon: Building2,
    title: "Contratos em",
    headlines: ["cada detalhe.", "revisão.", "foco."] as const,
    desc: "Compare versões e organize os arquivos de cada cliente.",
    name: "Contratos",
    question: "A multa de saída pode ser de três aluguéis em qualquer data?",
    steps: [
      "Identificando a cláusula de rescisão",
      "Conferindo a Lei do Inquilinato",
      "Separando os dados que faltam",
    ],
    answer:
      "Na locação comum por prazo determinado, a regra é proporcionalizar a multa ao período cumprido. Confira as datas do contrato, a entrega das chaves e se alguma exceção legal se aplica.",
    sources: [["Lei 8.245/1991, art. 4º", lease]],
  },
];
