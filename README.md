<p align="center">
  <a href="https://atlas.rede.wine/">
    <img src="docs/imagens/atlas.webp" width="100%" alt="Atlas — Da pesquisa à minuta. Chat no computador e página inicial no celular.">
  </a>
</p>

<p align="center">
  <strong>Um espaço para pesquisar documentos, revisar minutas e estudar para a OAB.</strong>
</p>

<p align="center">
  <a href="https://atlas.rede.wine/"><strong>Abrir o Atlas</strong></a> &nbsp;·&nbsp;
  <a href="#atlas-em-movimento">Ver demonstração</a> &nbsp;·&nbsp;
  <a href="#primeiros-passos">Instalar</a> &nbsp;·&nbsp;
  <a href="docs/guia.md">Guia de uso</a> &nbsp;·&nbsp;
  <a href="#documentação">Documentação</a>
</p>

<p align="center">
  <a href="https://github.com/vknxt/atlas/actions/workflows/check.yml"><img src="https://github.com/vknxt/atlas/actions/workflows/check.yml/badge.svg?branch=main" alt="Verificações automatizadas na branch main"></a>
  <img src="https://img.shields.io/badge/Next.js-16-122844?style=flat" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-6-225AC3?style=flat" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Node.js-24%20%7C%2026-13716E?style=flat" alt="Node.js 24 ou 26">
</p>

## Atlas em movimento

Veja onde conferir as fontes de uma resposta e como levar uma minuta do editor para o Word.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/imagens/chat.webp">
    <img src="docs/videos/atlas.webp" alt="No chat, o cursor abre a conversa de exemplo e destaca os links das fontes. No editor, dois campos da minuta são preenchidos e o cursor aponta para Exportar Word." width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/vknxt/atlas/raw/refs/heads/main/docs/videos/Atlas-loop.mp4"><strong>↓ Vídeo completo · 16 s</strong></a>
  <br>
  <a href="https://github.com/vknxt/atlas/raw/refs/heads/main/docs/videos/chat.mp4"><strong>↓ Chat e fontes</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/vknxt/atlas/raw/refs/heads/main/docs/videos/minuta.mp4"><strong>↓ Minuta em Word</strong></a>
  <br>
  <sub>MP4 sem áudio · Full HD · 30 fps</sub>
</p>

### Experimente no navegador

1. **Confira uma resposta.** Abra o [chat](https://atlas.rede.wine/chat), escolha **Ver conversa de exemplo** e localize os links do Meu INSS e do Conselho de Recursos abaixo da resposta.
2. **Revise um contrato.** Abra a [minuta de exemplo](https://atlas.rede.wine/#minuta), selecione **Editar esta minuta** e substitua os campos destacados por dados fictícios. Escolha **Exportar Word** para baixar a revisão.

<details>
<summary><strong>Ver as telas sem animação</strong></summary>

| Chat e ferramentas | Editor de documentos |
| :---: | :---: |
| [![Chat do Atlas com atalhos para minuta, cartões e comparação de versões](docs/imagens/chat.webp)](docs/imagens/chat.webp) | [![Editor de uma ação revisional com painel de documentos e exportação](docs/imagens/editor.webp)](docs/imagens/editor.webp) |

</details>

## Outras ferramentas

- **Pesquisa documental** — localize trechos em PDF com texto, TXT e Markdown e confira o contexto no original.
- **Rotina jurídica** — organize projetos, histórico, processos e prazos cadastrados manualmente.
- **Preparação para a OAB** — faça o [simulado](https://atlas.rede.wine/academy), revise os erros e crie cartões de estudo.
- **Atlas Voice** — ouça três exemplos de atendimento na [página de recursos](https://atlas.rede.wine/recursos).

> [!IMPORTANT]
> Esta é uma versão experimental e independente da plataforma original. Use dados fictícios. As minutas exigem revisão profissional e a agenda não calcula prazos judiciais nem acompanha tribunais automaticamente.

## Primeiros passos

Use **Node.js 26.15.0** e **npm 12.2.3** para reproduzir o ambiente de desenvolvimento. O GitHub Actions também testa a série 24 do Node.js.

```sh
git clone https://github.com/vknxt/atlas.git
cd atlas
npm ci --ignore-scripts
node worker.mjs
npm run dev
```

Acesse [127.0.0.1:3129](http://127.0.0.1:3129). O comando `node worker.mjs` prepara o leitor de PDF. Você pode explorar o editor e a pesquisa local sem configurar um provedor de IA.

<details>
<summary><strong>Configurar a IA e o armazenamento</strong></summary>

Copie [`.env.example`](.env.example) para `apps/web/.env.local` e configure `ATLAS_AI_ENDPOINT`, `ATLAS_AI_MODEL` e `ATLAS_AI_KEY` no servidor. O provedor precisa aceitar Chat Completions com respostas em fluxo. Reinicie o processo após alterar as variáveis.

O banco de desenvolvimento é criado localmente. Mantenha chaves, certificados e dados de usuários fora do Git. Consulte o [guia de segurança e recuperação](docs/seguranca.md) antes de abrir um banco antigo ou mudar de máquina.

</details>

<details>
<summary><strong>Executar os testes</strong></summary>

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:security
npm run e2e
```

Os testes de navegador iniciam servidores temporários e usam contas fictícias. O teste de chat usa um provedor sintético. Veja a [última execução no GitHub](https://github.com/vknxt/atlas/actions/workflows/check.yml).

</details>

## Documentação

| Para quem quer… | Onde começar |
| --- | --- |
| Conhecer as telas | [Guia de uso](docs/guia.md) · [Página inicial em tela cheia](docs/imagens/home.webp) |
| Entender o código | [Páginas](apps/web/app) · [Componentes](apps/web/components/ui) · [API](apps/web/app/api) · [Persistência](apps/web/app/store.ts) |
| Trabalhar na interface | [Design](docs/design.md) · [Créditos e referências](docs/referencias.md) · [Desempenho](docs/desempenho.md) |
| Preparar uma implantação | [Segurança](docs/seguranca.md) · [Docker](compose.yaml) · [Hostinger](docs/hostinger.md) · [Migração](docs/migracao.md) |
| Acompanhar o projeto | [Decisões de implementação](docs/decisoes.md) · [Proposta original](docs/projeto_v3.md) · [Testes](tests) |

Para relatar um problema, [abra uma issue](https://github.com/vknxt/atlas/issues/new) com os passos para reproduzi-lo. Remova dados pessoais, documentos de clientes e credenciais das capturas.
