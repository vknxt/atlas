# Histórico das revisões da ATLAS

A [revisão da versão com Floo](revisao-floo.md) é a mais recente. Os resultados a seguir correspondem às telas anteriores à mudança da página inicial.

## Página inicial anterior

`GATE: PASS`

A página inicial passou na segunda rodada do verificador design-taste-frontend. Não ficaram falhas abertas no teste da inicial. A aprovação considera as quatro exceções justificadas abaixo.

- **Contato**. O endereço do WhatsApp é o contato público indicado na [ATLAS](https://atlasbr.top/). Nenhuma mensagem foi enviada.
- **Folha de movimento**. O Next.js incorpora motion.css ao CSS compilado. O verificador procurava o arquivo separado.
- **Atalho de teclado**. “Ir ao conteúdo” precede o cabeçalho para facilitar a navegação.
- **Contêiner da aplicação**. Um elemento do React mantém o formulário ao trocar de tela para o editor. Esse elemento não desloca o cabeçalho.

A antiga exceção da minuta ilustrativa não se aplica mais e foi ignorada pelo verificador.

## Decisões de design

Software jurídico para estudantes da OAB e profissionais da advocacia. Os textos usam verbos diretos, informam onde conferir uma fonte e distinguem exemplos de consultas reais.

Mantive o símbolo, a ilustração da serra e a paleta branca e azul da edição anterior, com Host Grotesk e destaques em Georgia. A abertura tem duas colunas com o assistente e uma conversa de exemplo. O seletor de público fica perto do campo de pergunta. O painel de conversa recolhe em telas menores. O efeito de contagem aparece na oferta da página inicial. A explicação em Recursos pode ser percorrida por botões no ritmo da pessoa. A página inicial não usa cenas 3D. O seletor de planos carrega a cena das moedas em separado. As [fontes de pesquisa e fotografias](referencias.md) estão documentadas separadamente.

## Cobertura e limites

- O teste de layout da página inicial não encontrou problemas em 1440 × 900, 1024 × 768, 820 × 1180, 768 × 1024 e 390 × 844. O verificador geral também percorreu a inicial com 320 px de largura.
- Conferi separadamente as áreas de Recursos, Academy, Planos e Ajuda em 1440 e 390 px. Essas páginas têm conteúdo de comprimentos diferentes e cabeçalho no fluxo do documento. O verificador de páginas de apresentação ainda reporta diferenças de altura, distância entre seções, posição do título e alinhamento de conteúdos internos nas páginas secundárias. A comparação de planos foi projetada para rolagem vertical no celular. A aprovação da inicial não se estende automaticamente a essas telas.
- Na medição local de 1440 e 390 px, o LCP mediano ficou em 284 e 260 ms, respectivamente, com CLS zero e nenhuma requisição quebrada. A análise de desempenho indicou zero falhas e cinco avisos relativos ao tamanho do JavaScript, às dimensões das fotos e às fontes. A medição local não representa a velocidade de uma futura hospedagem.
- Houve 18 avisos gerais na inicial. Incluem cortes e contraste do contador animado, títulos e ações em português, extensão do texto ilustrativo, créditos de imagem, indicador da minuta, identificação de fontes e do atalho, metadados para compartilhamento, estado do formulário e alinhamento do menu e das seções. As legendas dos botões seguem o português do produto. A última ação permite conhecer os recursos. A minuta é um exemplo de documento longo. O formulário exibe feedback ao enviar. Ainda falta uma imagem social específica.
- Build de produção, ESLint, oito testes unitários e duas jornadas em Chromium passaram. Os testes exercitam perfil, preenchimento do exemplo, menu pelo teclado, simulado com retomada e revisão do erro, guia da minuta, busca sem acentos, filtro do comparador, troca de tema, projetos, anexos, exportação e chat com um provedor sintético.
- O site publicado não foi alterado. A marca e as informações comerciais foram fornecidas no projeto. O domínio definitivo e os destinos dos links externos precisam ser revisados antes da migração. Não houve pagamentos ou consultas a processos. Cursos, cobrança, instalador e consultas processuais continuam no serviço atual. A voz é ilustrativa. O chat não tem provedor de produção conectado. Não foram executados testes com contas reais ou validação jurídica dos documentos.

## Verificação da página de Planos

A página de planos usa as cores, o cabeçalho, a serra e a tipografia do Atlas. O seletor ocupa uma área dividida no computador e uma coluna no celular. A proposta é mostrar o valor de cada opção antes da escolha e deixar a comparação completa a um clique. O Pro aparece primeiro por ser o plano recomendado na versão anterior. Cada moeda usa a marca em relevo. O gesto de deslizar muda o plano, enquanto um toque na moeda central gira o símbolo. A animação para depois de alguns segundos em repouso.

Os testes em Chromium cobriram as larguras de 320, 390, 768, 820, 1024 e 1440 px. Foram conferidos o clique e o toque nas moedas, a troca por gesto, as setas do teclado, o cadastro gratuito, os dois endereços externos e a tabela de oito recursos com filtro. Nos testes de perda de contexto, falha de shader, ausência de WebGL 2 e preferência por movimento reduzido, as opções continuaram disponíveis. As prévias em celular usam emulação. Não houve pagamento nem validação do serviço de assinatura.

### Verificação visual

`GATE: OPEN 11 (rounds used up)`

O design-taste-frontend encerrou a terceira rodada com 11 apontamentos em aberto e 13 avisos. O resultado da inicial acima continua restrito àquela página.

- **shader-lint** (1). O verificador trata a inclusão de common como se fosse o nome de uma variável GLSL. O Three.js expande esse trecho antes de compilar. Testei a renderização e a troca para os símbolos estáticos quando a compilação falha.
- **heading-scale** (1). O valor em reais recebe mais destaque que o nome do plano. Essa hierarquia preserva a leitura da oferta original.
- **moment-none** (1). A interação foi implementada com as moedas do componente fornecido. O kit procura uma animação da própria biblioteca.
- **one-section** (1). O cartão agrupa a seleção e a oferta na mesma superfície. O teste identifica a mudança de fundo como uma segunda seção.
- **one-heading** (1). O título da página e o nome do plano usam h1 e h2 no mesmo bloco para formar uma hierarquia navegável.
- **container-edges** (3). O painel de preço tem recuo interno. A janela da abertura fica fora do fluxo da página. O alinhamento externo foi conferido nas capturas.
- **split-pair** (1). A moeda fica à esquerda e os dados à direita. O objeto fica centralizado na área disponível e o preço começa no topo do painel.
- **off-grid** (1). Os botões no menu móvel seguem o espaçamento da navegação interna, com medidas diferentes das colunas do cartão.
- **edge-left** (1). O nome, a descrição e a lista têm o mesmo recuo dentro do cartão no celular, distante da margem externa da página.

As quatro exceções herdadas da página inicial continuam documentadas no início deste arquivo. Cobrem o link de atendimento, o CSS de movimento incorporado pelo Next.js, o atalho de acessibilidade e o contêiner da aplicação. Para esta adaptação, preservei o texto em português, os rótulos das ações e as fontes do projeto.
