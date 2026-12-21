# Referências e imagens da edição atual

As gravações e os registros de teste mencionados aqui ficam no ambiente local de desenvolvimento, na pasta `test-results/`.

## Pesquisa de produto

Usei a organização de produto e público da [Clio](https://www.clio.com/), a apresentação das etapas de trabalho com contratos da [Luminance](https://www.luminance.com/) e a divisão entre produto, clientes e segurança da [Legora](https://legora.com/) para orientar a navegação da ATLAS. A página inicial reúne o que a pessoa precisa para começar, com acesso direto aos perfis e aos documentos. Cada tarefa tem exemplos próprios e as páginas de estudo, recursos, planos e ajuda continuam independentes.

Os controles de expansão se baseiam na [orientação sobre seções expansíveis da W3C](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) e na [pesquisa sobre ícones de expansão da Nielsen Norman Group](https://www.nngroup.com/articles/accordion-icons/). Na ajuda, os títulos das perguntas abrem a resposta e a seta indica o estado. A busca ignora caixa e acentos. O painel de exemplo, o comparador e o menu móvel indicam o seu estado com aria-expanded.

A tabela de comparação usa a [oferta mensal publicada pela ATLAS](https://atlasbr.top/planos). A versão gratuita limita as respostas comuns e não dá acesso à JURIS completa. A prévia demonstra a interface e não efetua cobrança nem implementa limites de planos. Confira os valores e condições comerciais novamente antes da publicação.

## Fotografias

As cinco imagens foram obtidas de páginas identificadas como gratuitas e estão armazenadas no projeto, sob a [licença do Unsplash](https://unsplash.com/license). A aplicação não precisa baixar as fotos do Unsplash em cada visita. São imagens ilustrativas. Nenhum edifício fotografado é identificado como sede da empresa ou tribunal brasileiro.

| Arquivo em apps/web/public/fotos | Autor e página da fotografia | Uso |
| --- | --- | --- |
| escrita.webp | [Benja Godin](https://unsplash.com/photos/a-person-writing-on-a-piece-of-paper-with-a-pen-NHy5hKskWcM) | Peças jurídicas |
| mesa.webp | [Andrea Stuart](https://unsplash.com/photos/laptop-coffee-and-plant-on-a-wooden-desk-Kx4DzUnAIFg) | Contratos e curso de IA |
| tribunal.webp | [Valentin Tatarnikov](https://unsplash.com/photos/a-grand-building-facade-with-many-white-classical-columns-eH-j6fLFZc4) | Processos e revisão em etapas |
| biblioteca.webp | [Zoshua Colah](https://unsplash.com/photos/a-library-filled-with-numerous-books-D986zlYJSAc) | Curso da primeira fase |
| cidade.webp | [Nadine E](https://unsplash.com/photos/modern-city-buildings-under-a-clear-blue-sky-kPHwmBcBpdY) | Curso de advocacia digital |

O símbolo ATLAS e a paisagem serra.webp já estavam no projeto. O sistema de tipos usa Host Grotesk, Newsreader e Georgia na área de trabalho. Os ícones são do Lucide. O uso das declarações e dos depoimentos do site atual deve ser confirmado por quem administra a marca antes de qualquer publicação.

## Chat e páginas internas

- A [busca em conversas do ChatGPT](https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt) inspirou o campo de pesquisa no histórico. A filtragem do Atlas ocorre no navegador e não faz uma chamada a cada tecla.
- O [guia de espaçamento do Adobe Spectrum](https://spectrum.adobe.com/page/spacing/) orientou a hierarquia de espaços. Recursos, Academy, Planos e Ajuda compartilham margens de seção em `inner-pages.css` e crescem com o conteúdo.
- Para a navegação por teclado, consultei o [padrão de diálogo modal do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Em telas de até 900 px, o painel do chat usa o diálogo nativo. O teste em `tests/stream.mjs` verifica que Escape fecha o menu e devolve o foco ao botão de abertura.

## Acesso e ferramentas

- O [guia de login do web.dev](https://web.dev/articles/sign-in-form-best-practices) orientou os campos de e-mail e senha, a integração com o preenchimento automático e a escolha de um único campo de senha no cadastro. O botão para conferir e ocultar a senha segue o [exemplo do GOV.UK](https://design-system.service.gov.uk/components/password-input/).
- A [busca do Linear](https://linear.app/docs/search) inspirou o acesso rápido. No Atlas, Ctrl + K ou Command + K abre as ferramentas enquanto o chat está visível, sem outra janela aberta.
- Os formulários usam a paisagem e a tipografia do próprio Atlas. Para conferir as janelas interativas, os testes de navegador abrem cada ferramenta, validam o estado dos campos e percorrem o fluxo de cadastro em uma base temporária.

## Projetos e editor

- A [biblioteca de arquivos nos projetos do ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) inspirou o acesso a documentos por projeto. O Atlas permite abrir o texto extraído na página indicada e citar um trecho na revisão.
- A [navegação por títulos do Google Docs](https://support.google.com/docs/answer/116338?hl=pt-BR) orientou o sumário interativo. O editor do Atlas oferece títulos de seção, citações e listas simples, com prévia e exportação em Word e Markdown.
- A área de projetos compartilha tema, cores e tipografia com o chat. O projeto ativo, os documentos e a revisão aparecem lado a lado em telas largas. Em telas estreitas, a lista abre em uma janela e os atalhos permitem alternar entre documentos e escrita.

## Abertura com a marca do Atlas

O arquivo fornecido para a integração contém o componente GlassReveal21st e uma demonstração. O código de refração e a dinâmica de mola vêm de [Glass Icon Reveal, de Zanwei Guo](https://github.com/zanwei/glass-icon-reveal). Uma cópia da [licença MIT](../apps/web/components/ui/LICENSE-glass-icon-reveal.txt) acompanha o componente.

As configurações de aliases e utilitários seguem a [instalação manual do shadcn](https://ui.shadcn.com/docs/installation/manual) e a [configuração do Tailwind sem Preflight](https://tailwindcss.com/docs/preflight#disabling-preflight). A animação do Atlas recebe o símbolo SVG local, roda uma vez e avisa a página ao terminar de desenhar o último quadro.

## Entrada no chat

Nos navegadores compatíveis, a [View Transition API](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition) suaviza a saída da página ao abrir o chat pelo menu. A animação de entrada usa CSS e também funciona quando o chat abre na própria página. A preferência de [movimento reduzido](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) desativa o efeito.

## Planos do Atlas

O seletor adapta o CoinPlanPicker do arquivo enviado. Os materiais, as luzes e a interação partem do exemplo. A marca em relevo usa o mesmo caminho SVG da abertura, interpretado pelo [SVGLoader do Three.js](https://threejs.org/docs/pages/SVGLoader.html). A cena é importada apenas quando a página de planos precisa dela. A versão estática continua selecionável durante o carregamento, sem WebGL 2 ou com movimento reduzido.

As três opções usam o [padrão de grupo de opções da WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/radio/). As setas mudam o plano. Home e End vão para a primeira e a última opção. No celular, dá para deslizar as moedas 3D.

Os preços, os destinos de assinatura e os limites vêm da página de planos anterior do Atlas. A versão adaptada não oferece o desconto anual nem a garantia de reembolso da demonstração. O plano gratuito abre o cadastro para visitantes, e os planos pagos levam à página externa do Atlas.

## Navegação líquida

A barra superior adapta o [Meniscus, de Code and Chill](https://codeandchill.store/components/meniscus), a partir do código React enviado. O recorte SVG se deforma com a velocidade da esfera e a cor acompanha o destino. O GSAP controla a mola e a abertura do menu compacto. O Atlas preserva os links de página e o botão que abre a janela de ferramentas, com ícones do Lucide e nomes em português.

As setas, Home e End mudam o foco, e Enter abre o destino. A adaptação mantém a [navegação por links](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) e usa [captura do ponteiro](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) durante o arraste. A preferência por movimento reduzido dispensa a mola e o atraso de navegação.

## Movimento na página inicial

As timelines coordenam a entrada do cabeçalho e do título, a troca de perfil e a demonstração do chat. O ScrollTrigger coordena a paisagem, as fotografias e a escrita da minuta quando ela entra na tela. A minuta pode ser pausada ou repetida. Com movimento reduzido, o texto completo fica disponível de imediato. [GSAP com React](https://gsap.com/resources/React/) · [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)


## Abertura e navegação do Atlas

A abertura usa o componente Floo Landing Scroll do TXT fornecido, adaptado para React e TypeScript com a pergunta, os perfis e as ferramentas do Atlas. As quatro camadas de paisagem referenciadas no TXT foram convertidas em WebP e estão em `apps/web/public/fotos`. Os originais são [céu](https://cdn.21st.dev/assets/mirror/11/11c45a6d4420c8c16a29142d3752c02cb4036f56744dcbbbd028bbae1dbed0b1.jpg), [gramado](https://cdn.21st.dev/assets/mirror/f0/f0a14beb1df62be62358a7bbc2d92f0f96c1d00acf14fe52683dcebd3fd3e7d0.png), [pedra](https://cdn.21st.dev/assets/mirror/eb/ebbd2f311e36e48571c9f30f9933d22ba17cca7a3b5f6d3c1a4b52462fc58ccb.jpg) e [primeiro plano](https://cdn.21st.dev/assets/mirror/92/92138436e33b5d007103fb5d96f1c0d53a7634b625d8ca85f5f52bc48a7afe7c.png). Conferir as permissões de publicação desses recursos antes de usar a versão em produção. A fonte Newsreader é servida pelo próprio site via Fontsource.

O [Harvey](https://www.harvey.ai/) serviu de referência para a organização por tarefa jurídica e o [Legora](https://legora.com/) para apresentar recursos por meio de exemplos. Na versão do Atlas, as quatro abas usam as ferramentas e rotas existentes. No computador, a rolagem apresenta Pesquisa e Ferramentas até que o visitante escolha uma aba. As setas, Home e End também mudam a seleção. Em telas compactas, a troca é manual.

O [gsap.matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) coordena a preferência de movimento reduzido. A página usa a rolagem do próprio documento, sem capturar a roda do mouse. Os quatro exemplos de ferramenta são ilustrações. O exemplo de conversa continua disponível sem conexão a um provedor de IA.

## Minuta interativa

A seção da página inicial usa o Warp Carousel de Louis Studios fornecido no TXT. O componente foi adaptado em `apps/web/components/ui/warp-carousel.tsx` para corrigir quebras de linha do arquivo colado, tornar o verso dos cartões legível, responder ao teclado e acompanhar uma seleção externa. As cores e os textos são do Atlas. A integração em `apps/web/app/document-demo.tsx` mantém o exemplo jurídico e envia a minuta integral e a fonte ao editor mesmo que a escrita ainda esteja em andamento.

O [guia de carrosséis do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) e as [orientações de animação](https://www.w3.org/WAI/tutorials/carousels/animations/) orientaram os controles. Os quatro cartões avançam em ciclo. Na primeira volta, o texto aparece aos poucos. A partir da segunda, a minuta fica completa e só muda o destaque. Cada etapa dura 3,6 segundos. Para ler sem esperar, escolha uma etapa. Para continuar dali, use o controle ao lado das quatro barras. O botão Repetir na folha reinicia a escrita. As setas, Home e End funcionam quando o carrossel recebe foco. Em telas compactas, “Ver trecho” leva à passagem destacada. Com movimento reduzido, o texto aparece completo e não há avanço automático.

Gravação em computador (`warp-1440.webm`) · Gravação em celular emulado (`warp-390.webm`)

## Rodapé e navegação por tarefas

O rodapé adapta o Meadow Rise Footer fornecido no TXT. O componente em `apps/web/components/ui/meadow-rise-footer.tsx` desenha as colinas e alterna entre dia, entardecer e noite. Os controles de aparência atuam apenas sobre a paisagem. Em `apps/web/app/sections.tsx`, os contatos ficam junto da marca e os links se organizam em quatro grupos. O botão principal leva ao cadastro ou ao chat segundo a sessão.

A organização segue o [estudo de rodapés do Nielsen Norman Group](https://www.nngroup.com/articles/footers/). Os grupos compactos usam o [padrão de expansão da W3C](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). A animação pode ser [pausada](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). Com movimento reduzido a paisagem aparece estática e, se o navegador não oferecer Canvas, a navegação permanece disponível.

As páginas de [Clio](https://www.clio.com/features/) e [Harvey](https://www.harvey.ai/) serviram como referências para a apresentação de tarefas jurídicas. Os cartões levam às ferramentas, e o exemplo de contrato permite ir direto à cláusula ou à estrutura da minuta. A revisão dos controles considerou o [foco visível da W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html).

Rodapé no computador (`meadow-1440.webm`) · Rodapé no celular emulado (`meadow-390.webm`)


## Chat e movimento

A nova entrada do chat usa a marca do Atlas com órbitas em SVG. Em `apps/web/app/chat-motion.tsx`, as sequências de abertura, mudança de assistente e chegada de mensagens usam [GSAP com React](https://gsap.com/resources/React/). A troca de tema também responde à preferência por movimento reduzido. O exemplo continua separado do histórico e preserva o rascunho.

Os atalhos seguem uma divisão por tarefas, inspirada nas páginas de [Harvey](https://www.harvey.ai/platform/agents) e [Clio](https://www.clio.com/features/legal-ai-software/). Os controles da minuta seguem o [padrão de carrossel da W3C](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/). A reprodução para quando a página fica em segundo plano ou a demonstração sai da tela.

Chat no computador (`atlas-chat-gsap-1440.webm`) · Chat no celular emulado (`atlas-chat-gsap-390.webm`) · Ciclo da minuta (`atlas-loop-1440.webm`)

## Ferramentas e continuidade da minuta

A galeria abre por Ctrl K ou pelo botão Ferramentas. A busca aceita termos como “petição”, “CPF” e “flashcards”. Use as setas para percorrer os resultados. A navegação entre Minuta, Cartões, Comparar e Ocultar mantém os dados na janela até o fechamento. A ideia de atalhos para tarefas frequentes veio do [Raycast](https://www.raycast.com/core-features/quicklinks). A apresentação lado a lado da revisão foi inspirada no [Harvey Review Tables](https://www.harvey.ai/platform/review-tables/).

Em `apps/web/app/tool-motion.ts`, o GSAP acompanha a altura da ferramenta, sobrepõe a saída e a entrada das telas e anima as duas faces dos cartões de estudo. A troca mantém somente a ferramenta atual interativa. A implementação usa o padrão de [integração do GSAP com React](https://gsap.com/resources/React/).

Em `apps/web/app/document-demo.tsx`, uma única linha do tempo coordena escrita, posição dos cartões, legenda e progresso. O componente Warp recebe a posição fracionária, inclusive durante a volta do 04 para o 01. A profundidade e o ângulo variam de forma contínua para que os cartões permaneçam legíveis. O controle de pausa e o modo manual seguem as [orientações da W3C para carrosséis](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/).

Galeria no computador (`atlas-tools-1440.webm`) · Galeria no celular emulado (`atlas-tools-390.webm`) · Minuta no computador (`atlas-loop-1440.webm`) · Minuta no celular emulado (`atlas-loop-390.webm`)

## Chat, projetos e documentos

A barra lateral mantém o visual original do chat e acrescenta apenas Prazos e Processos à lista principal. O seletor do assistente fica no campo de mensagem. O [Atlas publicado](https://atlasbr.top/) serviu para confirmar os destinos de [Mentoria](https://atlasbr.top/mentoria-atlas) e [Loja](https://atlasbr.top/loja).

A separação entre documentos do projeto e revisão segue a ideia de trabalho com acervos do [Harvey Vault](https://www.harvey.ai/platform/vault). O menu usa o padrão de [botão de menu da W3C](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/). As transições usam [GSAP para React](https://gsap.com/resources/React/) e Flip para expandir e recolher a folha do editor a partir de sua posição.

A versão 3 do banco acrescentou perfil e agenda por organização. Os prazos são informados manualmente, sem notificações ou cálculo. O cadastro de processos confere o formato de 20 algarismos, sem verificar a existência do processo ou consultar tribunais. O Estúdio desenha um cartão PNG no navegador. Anúncios permite preparar e copiar textos, sem veiculação. A nova conta ainda não sincroniza planos com a plataforma publicada.

Gravação do chat e do editor no computador (`atlas-workspace-1440.webm`) · Gravação no celular emulado (`atlas-workspace-390.webm`)

## Agenda do chat

O vínculo opcional entre um prazo e seu processo usa como referência o [calendário jurídico da Clio](https://www.clio.com/features/legal-calendaring-software/). A versão 4 do banco mantém os registros existentes e permite desfazer a associação sem apagar a data. Cada vínculo é validado no servidor dentro da organização. A marcação de conclusão e o arquivamento reorganizam a lista com [GSAP Flip](https://gsap.com/docs/v3/Plugins/Flip/). O calendário usa a data local do navegador.

Gravação no computador (`atlas-agenda-1440.webm`) · Gravação no celular emulado (`atlas-agenda-390.webm`)

## Perfil e preferências do chat

As prévias de aparência seguem as opções de tema [do Notion](https://www.notion.com/help/account-settings). As abas usam as [teclas de navegação do padrão WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) e o painel usa [GSAP com React](https://gsap.com/resources/React/) para encerrar animações quando o conteúdo muda. A preferência por movimento reduzido desativa as transições do painel.

A versão 5 do banco acrescenta a cor das iniciais ao perfil e preserva os nomes existentes. Tema, tamanho da letra, envio pelo teclado, atalhos e visibilidade do e-mail ficam no navegador e acompanham outras abas do mesmo site.

Gravação no computador (`atlas-account-1440.webm`) · Gravação no celular emulado (`atlas-account-390.webm`)

## Histórico e relatórios no chat

A busca por título e conteúdo partiu das [referências de pesquisa do ChatGPT](https://help.openai.com/en/articles/10056348-how-do-i-search-my-chat-history-in-chatgpt). O Atlas também consulta rascunhos e nomes de arquivos e destaca ocorrências mesmo sem acentos. A versão 6 do banco guarda as fixações por conversa da organização. A transição usa [GSAP Flip](https://gsap.com/docs/v3/Plugins/Flip/).

O painel lê relatórios diários no navegador. As referências foram a [exportação de tabelas do Google Ads](https://support.google.com/google-ads/answer/2404176?hl=en) e a [visualização de relatórios do TikTok Ads](https://ads.tiktok.com/resources/help/article/how-to-use-view-report-in-tiktok-ads-manager). O importador reconhece um subconjunto de colunas em português e inglês. Os valores são em reais e não há conversão de moeda. O traço representa uma métrica indisponível. Meta Ads aparece apenas como canal futuro.

Gravação no computador (`atlas-history-1440.webm`) · Gravação no celular emulado (`atlas-history-390.webm`)
