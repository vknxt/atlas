# Atlas

Aplicação jurídica em desenvolvimento para pesquisa em documentos, redação de minutas e estudo para a OAB. Este repositório reúne a interface, a API, o armazenamento local e os testes do Atlas. As contas desta aplicação são independentes da plataforma original.

[Rodar localmente](#rodar) · [Testar](#verificar) · [Segurança](docs/seguranca.md) · [Publicação na Hostinger](docs/hostinger.md) · [Migração](docs/migracao.md)

## Mapa do projeto

| Área | Código e documentação |
| --- | --- |
| Site e chat | [Páginas e funcionalidades](apps/web/app) e [componentes de interface](apps/web/components/ui) em Next.js, React e TypeScript |
| Backend | [Contas e projetos](apps/web/app/api/route.ts), [chat por streaming](apps/web/app/api/chat/route.ts) e [validação de requisições](apps/web/lib/request.ts) |
| Persistência | [SQLite](apps/web/app/store.ts), [proteção dos dados](apps/web/lib/vault.mjs) e [migração](apps/web/migrate-vault.mjs) |
| Recursos visuais e de áudio | [Arquivos públicos](apps/web/public), [design](docs/design.md) e [referências](docs/referencias.md) |
| Qualidade | [Testes](tests), [GitHub Actions](.github/workflows/check.yml) e [desempenho](docs/desempenho.md) |
| Infraestrutura | [Dockerfile](Dockerfile), [Compose](compose.yaml) e [servidor HTTPS](apps/web/secure-server.mjs) |

A [proposta original](docs/projeto_v3.md) descreve o escopo planejado. Consulte as [decisões de implementação](docs/decisoes.md) e o [escopo atual](#escopo) para entender o que está disponível.

O ambiente de desenvolvimento permite testar a interface e o editor sem chave de IA. Para configurar o servidor, use [`.env.example`](.env.example) como modelo para `apps/web/.env.local`. Guarde senhas, chaves, certificados e bancos fora do Git. Use dados fictícios nos testes.

## Segurança e inicialização

O comando `npm start` exige HTTPS com TLS 1.3 híbrido em `https://127.0.0.1:3443`. Antes de abrir bancos antigos, pare o servidor e execute `npm run db:migrate`. Guarde as chaves privadas separadas do banco. Leia o [guia de segurança e recuperação](docs/seguranca.md) antes de migrar ou trocar de máquina.

## Páginas públicas de desenvolvimento

| Endereço | Conteúdo |
| --- | --- |
| [Início](http://127.0.0.1:3129/) | Três perfis, exemplo reutilizável da JURIS, anexo, minuta editável e ferramentas |
| [Chat](http://127.0.0.1:3129/chat) | Área de conversa, editor, atalhos de trabalho e histórico pesquisável após o login |
| [Recursos](http://127.0.0.1:3129/recursos) | Revisão interativa em três etapas, demonstração de voz, fontes e depoimentos |
| [OAB e Academy](http://127.0.0.1:3129/academy) | Três questões autorais, gabarito comentado com revisão dos erros, cartões e catálogo de cursos |
| [Planos](http://127.0.0.1:3129/planos) | Seletor com moedas 3D do Atlas, valores mensais e comparação de oito recursos |
| [Ajuda](http://127.0.0.1:3129/ajuda) | Busca por palavras nas perguntas e respostas, segurança e privacidade |

Na tela de acesso, o e-mail permanece preenchido quando você alterna entre **Entrar** e **Criar conta**. A senha é limpa ao trocar de formulário. As contas desta versão são de teste e independentes do site publicado.

Em **Chat**, abra **Ferramentas** na barra lateral ou use **Ctrl + K** (no Mac, **Command + K**). Pesquise por uma tarefa, por exemplo “petição”, “OAB” ou “CPF”. Se houver uma única opção, pressione Enter para abri-la. A seta de voltar conserva o trabalho das ferramentas enquanto a janela estiver aberta. Ao fechar a janela, os dados temporários são descartados. Transfira a minuta para o editor ou baixe o texto revisado antes de fechar.

Na barra lateral do chat, use **Prazos** e **Processos** para abrir a agenda. Selecione um dia no calendário para filtrar a lista. Clique no título de um registro para editar ou excluir. O botão de calendário ao lado de um processo cria um prazo vinculado. A exclusão de um processo mantém os prazos sem vínculo. A agenda é manual, sem cálculo automático de vencimentos, alertas ou sincronização com tribunais. Os registros de visitantes ficam em memória enquanto o chat estiver aberto. Entre antes de cadastrar para salvar na conta. Use apenas dados fictícios nesta versão de teste.

Clique no nome da conta no rodapé do chat. Em **Perfil**, escolha o nome e a cor das iniciais e clique em **Salvar perfil**. O e-mail de acesso é somente para leitura. Visitantes podem abrir as preferências pela engrenagem junto de **Privacidade**.

Em **Personalização**, escolha o tema claro, escuro ou do sistema e ajuste o tamanho da letra. Em **Configurações**, ajuste o envio com Enter, os atalhos e a visibilidade do e-mail. Com o envio por Enter desativado, use Ctrl+Enter ou ⌘+Enter. Essas escolhas valem para este navegador. Restaurar os padrões preserva o perfil e as conversas.

O botão de reticências ao lado de **Pesquisar documento** reúne o editor, modelos e os recursos de criação.

Em **Histórico → Ver tudo** ou com **Ctrl+Shift+K** (⌘+Shift+K no Mac), procure por título, mensagem, rascunho ou nome de anexo. A busca ignora maiúsculas e acentos. Use as setas e Enter para abrir o resultado. A primeira ocorrência encontrada na conversa recebe destaque. O alfinete mantém conversas no topo da conta. A lixeira pede confirmação antes da exclusão.

**Anúncios** abre o painel de relatórios. Use **Explorar exemplo** para testar com dados fictícios. Escolha Google Ads ou TikTok Ads para importar um relatório diário em reais. O modelo para download mostra as colunas aceitas. Use CSV em português com decimais separados por vírgula ou em inglês com ponto. Informe a data (DD/MM/AAAA ou AAAA-MM-DD), campanha, custo e cliques. Conversões são opcionais. O limite por arquivo é de 4 MB e 20.000 linhas. O painel calcula os últimos 7, 30 ou 90 dias até a data mais recente do conjunto importado. Importar novamente substitui o arquivo do canal após confirmação. Os dados permanecem na memória do chat até recarregar a página ou sair. Sem sincronização com contas externas.

Em **Documentos**, comece uma revisão temporária ou abra um projeto salvo. Para localizar e substituir uma ocorrência, use a lupa ou pressione **Ctrl + F** com o cursor no editor. As setas percorrem o texto. Salve as alterações do projeto com **Ctrl + S** ou exporte uma cópia. A lista de projetos alterna entre ordem alfabética e ordem de criação. Em **Estúdio**, baixe uma publicação quadrada em PNG. Em **Anúncios → Texto do anúncio**, copie o texto ou envie-o para revisão no editor. Fechar a arte ou o texto descarta o conteúdo temporário.

No chat, selecione **Ver conversa de exemplo** para explorar a leitura, os links das fontes e a edição. Fechar o exemplo mantém o texto que estava no campo de escrita. O exemplo não entra no histórico. A busca do painel lateral pesquisa títulos, mensagens, rascunhos e nomes de anexos nas conversas carregadas da conta e ignora acentos e maiúsculas.

A área de trabalho abre em `/` após o login. A página inicial e o chat compartilham os controles de edição e anexo. O texto da minuta, a conversa de exemplo e o resumo falado são ilustrativos. A demonstração de voz reproduz os exemplos em MP3 incluídos no projeto. Nenhum serviço recebe o áudio do microfone. O simulado salva os índices das respostas no armazenamento do navegador, sem sincronização entre dispositivos. É possível limpar o progresso no rodapé de qualquer página pública. O botão de sol ou lua da conversa grava a preferência de tema separadamente neste navegador.

Os links assinalados com ↗ abrem destinos externos. O catálogo de cursos, as consultas processuais, a segunda fase, os planos pagos e o instalador de Windows ainda pertencem à plataforma publicada. Antes da mudança de domínio, revise os destinos em `apps/web/app/sources.ts` e `apps/web/app/sections.tsx`. Os preços e o limite de três respostas diárias descrevem a oferta publicada. A prévia não controla assinaturas nem aplica essa cota.

## Abertura do Atlas

O símbolo aparece no primeiro acesso da aba e ao recarregar a página. Clique em **Pular** ou pressione **Esc** para ir direto ao site. A marcação temporária `atlas.intro` no armazenamento da aba evita repetir a animação ao navegar. A abertura dura cerca de 2,1 segundos de animação mais a transição de saída. O tempo de inicialização depende do aparelho. O Atlas usa uma imagem estática sem WebGL 2 e dispensa a abertura quando o sistema pede movimento reduzido.

A integração está em `apps/web/app/atlas-intro.tsx`. A marca usa o mesmo caminho SVG do cabeçalho, em `apps/web/lib/atlas-mark.ts`. O componente e a demonstração do anexo ficam em `apps/web/components/ui`. Essa pasta mantém os componentes compartilhados separados das rotas e corresponde ao alias `@/components/ui` configurado no TypeScript e no `components.json` do shadcn. O projeto já inclui as dependências no arquivo de versões do npm. O Tailwind gera utilitários para a pasta de componentes e preserva os estilos globais existentes.

## Navegar pela apresentação

Na página inicial, selecione um perfil para mudar o assistente e o exemplo. Use **Ver exemplo** ou role até a conversa. **Usar pergunta** copia o exemplo para o campo de edição, onde você pode ajustá-lo antes de enviar. A seguir, as abas **Pesquisa**, **Ferramentas**, **Editor** e **OAB** abrem as ações correspondentes. É possível alternar entre elas com as setas, Home e End.

A implementação de [Floo Landing Scroll](apps/web/components/ui/floo-landing-scroll.tsx) compartilha a rolagem da página com os controles do Atlas. O [módulo de animações](apps/web/app/landing-motion.ts) integra GSAP e ScrollTrigger às telas públicas. O modo de movimento reduzido mantém o conteúdo e os atalhos disponíveis sem animar a paisagem ou o texto. [Referências de design e imagens](docs/referencias.md).

## Rodar

Use Node.js 26.15.0 e npm 12.2.3 na raiz. A hospedagem gerenciada usa Node 24 e permanece na matriz de testes. No Windows, `atlas.cmd run build` seleciona as versões do projeto quando instaladas em `.tools`. No Windows, use npm.cmd se o PowerShell bloquear scripts.

```sh
npm ci --ignore-scripts
node worker.mjs
npm run dev
```

Abra http://127.0.0.1:3129. A pesquisa sem login usa o documento apenas no navegador. A demonstração usa o guia da aplicação e descarta mudanças ao sair. Para persistir, crie uma conta local com senha exclusiva de pelo menos 10 caracteres. Não há envio de e-mail, recuperação de senha ou verificação de identidade.

1. Crie um projeto e adicione um texto autorizado sem dados sensíveis. Cole o texto ou importe TXT/MD em UTF-8 ou PDF com texto. Limites de 10 MB, 200 páginas de PDF e 500 mil caracteres por documento.
2. Filtre por arquivo e busque uma expressão literal. A busca ignora caixa, preserva acentos e mostra até 100 linhas. Clique na referência para conferir o texto extraído. Compare com o original, especialmente em PDFs com colunas. Páginas sem camada de texto precisam de OCR externo.
3. Adicione citações ao editor, revise e salve manualmente. Exporte em Word ou Markdown. Citações editadas deixam de ser transcrições fiéis. A referência usa página física e linha extraída.
4. Saia e entre novamente para retomar a revisão. Cada conta tem um espaço próprio, até 50 projetos e 3 milhões de caracteres em documentos.

### Projetos e editor

Entre em **Chat → Projetos**. A biblioteca filtra projetos pelo nome ou pelo título de um arquivo, sem diferenciar acentos. No celular, abra **Projetos** para acessar a lista. Use o lápis ao lado do título para renomear o projeto. Os atalhos **Documentos** e **Revisão** levam aos respectivos painéis em telas estreitas.

Na revisão, selecione uma ou mais linhas e use os controles de título, lista ou citação. A prévia interpreta esses marcadores e o sumário leva aos títulos de seção. A alteração do tamanho da letra vale para a leitura na tela. **Modo foco** amplia a área de edição e **Esc** restaura os painéis.

Para salvar o projeto, clique em **Salvar** ou pressione **Ctrl + S** ou **Command + S**. A revisão continua com salvamento manual. Ao abrir uma resposta do chat no editor, **Salvar como projeto** cria um projeto na conta após confirmação. Essa ação guarda o título e o texto, incluindo as citações inseridas, sem os arquivos temporários. Sem login, o atalho de salvar baixa a revisão em Word.

## Verificar

```sh
npm test
npm run lint
npm run build
npx playwright install chromium
npm run e2e
npm run test:https
npm start
```

Os testes de navegador iniciam instâncias separadas nas portas 3128 e 3137 com bancos temporários. O segundo teste usa um provedor sintético, sem enviar conteúdo a um serviço de IA. A aplicação normal usa apps/web/.data/atlas.sqlite e arquivos auxiliares do SQLite. Se já existir o banco anterior astra.sqlite, o Atlas continua usando esse arquivo por padrão. Para mudar o caminho, use apps/web/.env.local conforme .env.example. O comando `node worker.mjs` prepara o worker do PDF quando os scripts de instalação estão desativados.

## Desempenho

O [relatório de desempenho](docs/desempenho.md) contém as medições, o teste de primeira visita e as instruções para gerar imagens otimizadas. Com a compilação de produção em execução, use `node tests/performance.mjs revisao 3` para repetir a comparação.

## Escopo

Leia as [decisões e riscos](docs/decisoes.md). Uso experimental em loopback, sem publicação. A IA depende de um provedor configurado no servidor. Não há integração com tribunais, serviços de cobrança ou dados da versão publicada. Não use em produção nem para guardar informações de clientes.

Com Docker e os certificados configurados, veja [como iniciar ou migrar o contêiner](docs/seguranca.md). O serviço atende em https://127.0.0.1:3130 e usa volumes independentes para banco e chaves.




## Ferramentas

Na página inicial ou em um projeto aberto, selecione **Ferramentas**. É possível estruturar uma minuta, treinar com cartões no formato “pergunta | resposta”, comparar dois textos e ocultar identificadores. O texto ainda precisa de revisão manual antes de ser compartilhado. Os cartões ficam na memória da aba enquanto a ferramenta está aberta.

Veja as [observações com REA](docs/observacoes-rea.md) para o escopo da comparação e as decisões de produto.

## Conversas

A tela de entrada aceita perguntas e anexos. Use **Ler no editor** para conferir o arquivo antes do envio. O chat sem provedor permite salvar perguntas como rascunhos depois de entrar na conta. O arquivo pendente não acompanha o rascunho. Em **Projetos**, a pesquisa documental e o editor continuam independentes da IA.

Configure as três variáveis de IA de .env.example no servidor e reinicie o processo para ativar respostas por streaming. A URL completa precisa aceitar POST HTTPS no formato Chat Completions, com Bearer e eventos SSE. A chave fica no servidor. O sistema não inclui modelos locais. Veja os limites em [migração](docs/migracao.md).
