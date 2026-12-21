# Desempenho do Atlas

No teste local de 16 de dezembro de 2026, a primeira visita em celular emulado transferiu **881 KiB a menos na página inicial** e **601 KiB a menos no chat**. As medições incluem a abertura com a logo.

## Primeira visita

| Tela | Transferência antes → depois | Redução | LCP antes → depois | CLS antes → depois |
| --- | ---: | ---: | ---: | ---: |
| Início · 390 px | 1.430 → 549 KiB | 61,6% | 292 → 228 ms | 0 → 0 |
| Chat · 390 px | 1.044 → 443 KiB | 57,6% | 144 → 104 ms | 0 → 0 |
| Início · 1.440 px | 1.268 → 572 KiB | 54,9% | 252 → 236 ms | 0,0023 → 0,0046 |
| Chat · 1.440 px | 1.044 → 471 KiB | 54,9% | 180 → 152 ms | 0,0020 → 0,0020 |

O LCP mediu a pintura da imagem de fundo. O usuário ainda vê a animação de abertura. O CLS indica o deslocamento inesperado de elementos. Houve um pequeno aumento na página inicial do computador.

| Tela | Imagens | Fontes | JavaScript | CSS | Tempo acima de 50 ms nas tarefas longas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Início · 390 px | 683 → 85 KiB | 361 → 140 KiB | 309 → 261 KiB | 56 → 44 KiB | 2.664 → 147 ms |
| Chat · 390 px | 306 → 18 KiB | 361 → 140 KiB | 309 → 242 KiB | 56 → 31 KiB | 2.411 → 37 ms |
| Início · 1.440 px | 522 → 108 KiB | 361 → 140 KiB | 309 → 261 KiB | 56 → 44 KiB | 576 → 165 ms |
| Chat · 1.440 px | 306 → 46 KiB | 361 → 140 KiB | 309 → 242 KiB | 56 → 31 KiB | 332 → 45 ms |

## Medição no site publicado em 17/12/2026

Uma visita por página e largura, antes e depois, no Chromium 160 com cache vazio e sem login em [atlas.rede.wine](https://atlas.rede.wine). A tabela registra a transferência inicial em KiB. O tamanho transferido não mede o tempo de carregamento.

| Página | 390 px antes | 390 px depois | 1.440 px antes | 1.440 px depois |
| --- | ---: | ---: | ---: | ---: |
| Início | 557 | 509 | 588 | 540 |
| Chat | 448 | 385 | 485 | 422 |
| Recursos | 993 | 640 | 1.019 | 665 |
| Ajuda | 492 | 444 | 527 | 479 |

A página Recursos reaproveita o fundo responsivo em AVIF. O chat carrega as animações do GSAP sem trazer o ScrollTrigger da página inicial. O seletor de planos entra sob demanda. As fontes transferidas passaram de 140 para 94 KiB. A Newsreader latina preserva os 224 caracteres do arquivo original nos pesos de 400 a 550. Para reconstruir as fontes com FontTools e suporte WOFF2, execute `python apps/web/optimize-type.py`. O teste `node tests/policy.mjs` verifica o uso da Newsreader normal e itálica na Ajuda.

Para repetir a medição pública, defina a variável SITE como `https://atlas.rede.wine` e execute `node tests/performance.mjs publicado 1`. Remova a variável para voltar ao servidor local.

## Como reproduzir a medição local

O teste usa a mediana de três visitas independentes por tela e versão. A aplicação foi compilada para produção com Next.js 16.5.2 e executada em 127.0.0.1 na porta 3129. O Playwright abriu um contexto de Chromium 160.0.8195.19 sem cache prévio e sem login a cada visita. As telas foram de 390 × 844 com densidade 2 e 1.440 × 900 com densidade 1. A CPU e a rede ficaram sem limitação artificial. Resultados locais não estimam a latência do servidor publicado nem a experiência em aparelhos físicos.

O teste observa a navegação e os recursos até 4,15 segundos após DOMContentLoaded. Soma transferSize, arredonda para KiB e registra as requisições, FCP, LCP e deslocamentos sem interação. O tempo de tarefas longas soma apenas a parcela acima de 50 ms de cada tarefa nessa janela. É uma medida de laboratório específica deste teste. A carga da máquina, a aceleração gráfica e o navegador afetam os tempos.

1. Na raiz, execute `npm run build` e depois `npm start`.
2. Em outro terminal, execute `node tests/performance.mjs revisao 3`.
3. Confira a tabela e os arquivos `test-results/perf-revisao*`. Use um nome diferente a cada comparação para preservar a série anterior.

## Manutenção

- As imagens de fundo usam AVIF em duas larguras com WebP de reserva. Os cartões usam picture e fontes de imagem responsivas. Após trocar uma foto original, execute `npm run assets -w web` para recriar as variantes e suas referências. Somente arquivos identificados pelo conteúdo devem entrar em `public/landscapes`. O cache desses arquivos dura um ano. A API de conta e de chat continua com `private, no-store`.
- As imagens principais são priorizadas por rota, conforme as [recomendações de LCP do web.dev](https://web.dev/articles/optimize-lcp). Host Grotesk atende ao texto e Newsreader aos títulos, com variação de peso. A variante de ajuste óptico foi retirada para economizar dados, o que pode mudar levemente as formas das letras.
- Após a revisão de segurança, o HTML é gerado por requisição para autorizar os scripts por nonce. A tabela histórica de transferências antecede essa mudança. O editor, as ferramentas e os painéis entram sob demanda com [next/dynamic](https://nextjs.org/docs/app/guides/lazy-loading). A primeira abertura de uma ferramenta pode requisitar um arquivo adicional.
- A abertura preserva o efeito da logo, com textura de 512 px e limite de resolução adaptável. O tempo nominal da animação passou de 3,5 para 2,1 segundos, além da saída. O chat agrupa fragmentos de resposta por quadro, mantém o resultado final completo e reaproveita mensagens e resultados de pesquisa enquanto as entradas relevantes não mudam.
