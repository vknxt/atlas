GATE: OPEN 21 (rounds used up)

# Atlas · Revisão de 16 de dezembro de 2026

As gravações e os registros de teste mencionados aqui ficam no ambiente local de desenvolvimento, na pasta `test-results/`.

Abertura Floo e páginas internas no build local de produção. Veja as gravações para computador (`atlas-floo-1440.webm`) e celular (`atlas-floo-390.webm`). Elas começam depois da introdução da marca. O teste de navegação cobre a introdução separadamente.

## Experiência

O Atlas é um aplicativo jurídico. A tarefa principal é escrever uma pergunta ou anexar um documento. A demonstração da resposta aparece logo depois. O painel seguinte apresenta Pesquisa, Ferramentas, Editor e OAB. Tocar ou clicar em uma aba preserva a escolha durante a rolagem. Também funcionam as setas e as teclas Home e End.

A paleta combina azul da marca para ações, marinho para leitura e branco nas superfícies de trabalho. A Newsreader diferencia os títulos dos textos e controles sem serifa. As quatro camadas da paisagem do TXT usam cerca de 215 KiB no total. A rolagem da página move a paisagem e apresenta a conversa. Em telas compactas o visitante controla a abertura da conversa. A opção de movimento reduzido conserva o conteúdo e o posicionamento dos indicadores.

A voz do produto é direta, em português do Brasil, com verbos de ação e exemplos sempre identificados como ilustrações.

## Verificação funcional

- Passaram a compilação de produção, o ESLint, oito testes unitários e as duas jornadas do Chromium. A segunda usa um provedor de IA simulado e cobre consentimento, anexo, histórico e editor.
- Início, Academy, Ajuda, Recursos, Planos e Chat foram conferidos a 320, 390, 768, 820, 1024 e 1440 px com movimento reduzido. Os testes de largura não detectaram transbordamento horizontal, erros de página nem requisições com erro.
- A 390 px, tocar em “Ver exemplo” trouxe o painel para cerca de 26 px do topo. “Usar pergunta” preencheu o campo. O indicador de perfil e o de cada um dos três planos acompanharam a opção selecionada com movimento reduzido.
- Com animações ativas, os primeiros 34 passos de Tab a 1440 px mantiveram o elemento ativo dentro da janela. A navegação das abas por teclado e o modo sem WebGL também foram testados.
- O teste em celular usa emulação. A verificação local não mede o desempenho de uma futura hospedagem nem substitui testes em Safari, Firefox ou aparelhos físicos.

## Verificação visual automática

O verificador design-taste-frontend avalia a página inicial a 1440 e 390 px. O registro completo (`gate-floo-3.txt`) contém as medidas por elemento. As rodadas iniciais registraram 44 e 36 ocorrências abertas.

### Quatro exceções anteriores aplicadas

- `phone-number` — O rodapé usa o link público de atendimento do site de referência, solicitado pelo usuário e conferido no HTML da ATLAS.
- `motion-layer` — O Next.js incorpora motion.css via import em layout.tsx. A folha faz parte do CSS compilado e não tem URL isolada.
- `container-edges` — O atalho de teclado para o conteúdo precede o cabeçalho por acessibilidade e aparece ao receber foco.
- `container-edges` — O contêiner do React mantém o formulário ao alternar entre o editor e a página, sem deslocar o cabeçalho.

### Ocorrências em aberto

| Regra | Largura em px | Observação |
| --- | --- | --- |
| `pinned` | 1440 e 390 | Fundo da paisagem fixo por três telas de rolagem. |
| `pinned` | 1440 | Primeiro plano da paisagem fixo por três telas de rolagem. |
| `pinned` | 1440 | Painel das quatro abas fixo por uma tela de rolagem. |
| `copy-headings` | 1440 | “Uma minuta para revisar” e “Encontre a cláusula” apresentam a tarefa sem repetir o nome do produto. |
| `copy-actions` | 1440 e 390 | O verificador agrupa Anexar, Perguntar e Escolher documento na abertura. |
| `off-grid` | 1440 | O texto da marca no rodapé começa 22 px à direita da coluna de referência. |
| `empty-area` | 1440 | A medição estática interpreta parte da distância reservada à animação como espaço vazio. |
| `hero-enter` | 1440 | A entrada GSAP não tem o atributo específico do kit de design. |
| `moment-none` | 1440 | O verificador não identifica os efeitos próprios do Atlas como animações do kit. |
| `hero-screen` | 1440 | A abertura completa ocupa 3.600 px em uma janela de 900 px de altura. |
| `section-height` | 1440 | O rodapé é 111 px mais baixo que a janela. |
| `section-air` | 1440 | A faixa de ferramentas tem uma linha divisória. |
| `one-section` | 1440 | Ao chegar ao final, aparecem 111 px da seção anterior junto ao rodapé. |
| `one-heading` | 1440 | O título do painel de ferramentas é um h2 dentro da seção de abertura. |
| `container-edges` | 1440 | A moldura da abertura tem margens próprias em vez da largura padrão das seções de texto. |
| `flush` | 390 | Distância de 7 px entre o fim da ilustração e a próxima seção. |
| `spill` | 390 | A camada decorativa ultrapassa o painel de vidro em 67 px. |
| `heading-scale` | 390 | Os subtítulos de ferramenta e de recurso têm tamanhos diferentes, 36 e 25 px. |
| `edge-left` | 1440 | A minuta começa na coluna direita, a 735 px, fora da linha prevista pelo verificador. |
| `hero-fold` | 1440 e 390 | A abertura com demonstração e abas ultrapassa a primeira tela. |
| `neighbour` | 390 | Ao enquadrar a minuta, aparecem 165 px da seção Recursos. |

O verificador também registrou 22 avisos nas categorias `flush`, `copy-buttons`, `copy-actions`, `off-grid`, `section-gaps`, `photo-credit`, `heading-align`, `copy-length`, `progress-bar`, `fold-action`, `font-load`, `hero-enter`, `moment-none`, `skip-link`, `share-meta`, `form-fields`, `container-edges`, `row-lines`, `nav`. O cadastro e os atalhos das ferramentas usam textos diferentes porque levam a destinos diferentes. A ação final abre os recursos e mantém a descrição desse destino. Os créditos das imagens estão nas referências.

### Como interpretar a lista

- A duração da abertura, as camadas fixas, o segundo título e as transições entre seções seguem o efeito de rolagem do TXT. O verificador espera seções independentes com altura de exatamente uma tela. As entradas e mudanças de painel rodam em GSAP e não usam os marcadores de animação procurados pelo verificador.
- O primeiro bloco contém o formulário e as ferramentas. Anexar, perguntar, ver o exemplo e escolher um arquivo têm funções e prioridades visuais diferentes. A validação de estilo contabiliza as ações do painel seguinte no mesmo bloco.
- O primeiro plano da paisagem cruza a base da ilustração da busca. Essa camada decorativa é independente do conteúdo. Diferenças de margens, escala de subtítulos e densidade entre seções permanecem indicadas na tabela para revisão visual.
- Os avisos de redação sobre “Testar grátis” e os títulos foram mantidos porque descrevem tarefas em português. A minuta tem texto longo e um indicador de progresso para demonstrar a escrita do documento. O botão “Escolher documento” pertence à etapa seguinte à pergunta.

## Limites e publicação

O nome, os perfis e as condições comerciais vieram do projeto. A demonstração jurídica é ilustrativa. Nenhuma conta real, cobrança ou consulta processual foi usada. A versão local não enviou mensagens ao contato do rodapé nem mudou o domínio público. Não foi configurado um provedor de IA de produção.

Os [créditos e as origens dos arquivos](referencias.md) incluem as imagens dos cursos e recursos e os quatro arquivos da paisagem do TXT em `apps/web/public/fotos`. As permissões de publicação da paisagem ainda precisam ser confirmadas. Antes de publicar, revisar o domínio canônico, os destinos externos e a imagem de compartilhamento. Não houve criação de nova marca ou de formulário com endereço fictício.
