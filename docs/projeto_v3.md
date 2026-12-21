# ATLAS — Projeto de reconstrução integral

> Especificação de produto, arquitetura e implementação | Revisão 2.0 | 15/12/2026 | Português do Brasil

**Status:** proposta técnica para implementação do zero, não software já implementado. ATLAS é o nome de referência usado neste documento; antes de lançar, confirmar titularidade ou autorização de uso da marca. Se for um projeto independente, adotar identidade, código, materiais e marca próprios. Nenhum acesso a sistemas privados de terceiros está pressuposto.

## 0. Instruções para a equipe e agentes de programação

Este arquivo é a fonte de verdade inicial do produto. Deve ser versionado junto ao código e atualizado por decisões arquiteturais (ADRs). Não é um pedido para gerar uma demonstração estática: o objetivo é uma aplicação funcional, testável, segura, com dados persistentes e integrações reais, quando contratadas.

1. Implementar por fases e entregar cada fase com testes, migrações, documentação e critérios de aceite.
2. Não copiar o HTML, CSS, código, identidade visual, textos, cursos, base privada ou dados de clientes do site de referência. Usar implementação original.
3. Não fabricar resultados de IA, fontes, pagamentos, usuários, certificados, status de segurança ou integrações. Fixtures sintéticas são permitidas exclusivamente em ambiente de testes e devem ser identificadas.
4. Não criar botões sem ação, telas vazias disfarçadas de funcionalidades concluídas ou endpoints que retornam sucesso fictício. Recursos incompletos devem ficar desabilitados com explicação.
5. Segurança, privacidade, acessibilidade, rastreabilidade e isolamento entre organizações são requisitos transversais, não tarefas de acabamento.
6. Usar bibliotecas mantidas e versões estáveis suportadas, verificando documentação oficial e licenças antes de fixar versões. Não instalar tecnologias redundantes sem ADR e teste de necessidade.
7. Nenhuma chave de API, credencial, documento de cliente, informação pessoal ou segredo poderá entrar no repositório, nos logs ou no frontend.
8. Não executar ferramentas externas, operações financeiras, publicações, envios de mensagem ou ações irreversíveis sem autorização adequada. Não usar dados de terceiros sem base legal e permissão.
9. Quando faltar uma integração, contrato comercial ou autorização, criar interfaces, adaptadores e testes locais; registrar a dependência como bloqueio de produção.
10. Registrar custos, riscos e critérios de qualidade reais. Não declarar a plataforma integralmente resistente a computadores quânticos ou sem alucinações.

## 1. Resumo executivo

Reconstruir uma plataforma brasileira de inteligência artificial multimodal, originalmente referenciada no atlasbr.top, com um motor central reutilizável e espaços de trabalho especializados em Direito, pesquisa, produtividade, programação, segurança defensiva, negócios, educação e criação digital.

A primeira versão comercial deverá resolver o trabalho jurídico e documental com qualidade superior, enquanto a arquitetura permite expandir para os demais ambientes sem fragmentar identidade, cobrança ou armazenamento. A vantagem competitiva deve surgir da qualidade da recuperação de informações, verificação de evidências, integração de fluxos, privacidade e custo por tarefa — não do simples número de modelos disponíveis.

### 1.1 Objetivos

- Uma conta e uma experiência consistentes em web, desktop e mobile.
- IA multimodelo, multimodal e independente de fornecedor único, com roteamento por capacidade, custo, latência e política de dados.
- Pesquisa jurídica fundamentada, temporal e auditável, usando conteúdo autorizado.
- Documentos profissionais editáveis, revisão humana e colaboração.
- Criptografia pós-quântica híbrida onde interoperável, inventário criptográfico, agilidade de migração e proteção de dados desde a concepção.
- Plataforma empresarial multi-tenant com integrações, API comercial e cobrança transparente.
- Desempenho mensurável, experiência acessível, observabilidade e recuperação de falhas.
- Expansão progressiva, evitando dezenas de serviços e custos fixos prematuros.

### 1.2 Públicos e jornadas

| Público | Trabalho principal | Jornada inicial |
|---|---|---|
| Estudante de Direito/OAB | Estudar e praticar | Diagnóstico → trilha → exercício → explicação → revisão |
| Advogado individual | Pesquisa e produção de peças | Caso → fontes → minuta → conferência → exportação |
| Escritório | Trabalhar em equipe | Organização → permissões → biblioteca → revisão → auditoria |
| Departamento jurídico | Revisar contratos em escala | Importação → matriz → exceções → revisão → relatório |
| Desenvolvedor | Criar software e integrar IA | Projeto → edição → testes → prévia → publicação autorizada |
| Empresa | Organizar operações e campanhas | CRM → relatório → proposta → aprovação → integração |
| Criador | Produzir material multimodal | Briefing → criação → edição → exportação |
| Professor | Organizar conteúdo e avaliação | Curso → turmas → atividades → feedback → certificado |

## 2. Inventário da referência e requisitos de paridade

A página inicial e as páginas públicas de planos, API, privacidade e Windows foram consultadas em 15/12/2026. Trata-se de funcionalidades anunciadas, não de confirmação do funcionamento interno. Não foram executados testes autenticados, auditoria técnica, inspeção de código privado ou testes de carga. Áreas adicionais abaixo são provenientes da análise pública anterior e devem ser confirmadas em discovery quando necessário.

| Área anunciada | Reconstrução proposta | Fase |
|---|---|---|
| Chat geral, tutor e modo socrático | Chat multimodelo, projetos, memória controlada, ferramentas | 1 |
| Juris, peças, contratos, prazos | Motor jurídico, editor, regras, evidências e revisão | 2 |
| Consultas processuais CNJ/OAB | Adaptadores de dados licenciados, acompanhamento autorizado | 2/3 |
| Research / Investigação | Pesquisa assíncrona com evidências e relatórios | 2 |
| Arquivos, favoritos, histórico | Biblioteca, metadados, versões, pesquisa e exportação | 1/2 |
| API contratual e criativa | Gateway versionado, jobs, webhooks e SDK | 3 |
| Créditos, planos, pagamentos | Catálogo central, ledger, quotas, reconciliação | 1/3 |
| Voice e imagens | Voz em tempo real, estúdio multimodal | 4 |
| Dev e Sites | Ambiente de desenvolvimento e publicação autorizada | 4 |
| Cyber | Segurança defensiva e educação em ambiente autorizado | 4 |
| Prospectar, relatórios, anúncios | CRM e operações com consentimento e aprovações | 5 |
| Academy e OAB | LMS, tutor, banco de questões e simulados | 5 |
| Mentoria, loja, certificados | Turmas, comunidade moderada e catálogo | 5 |
| Windows | Aplicativo assinado, com funcionalidades nativas | 6 |
| Integrações corporativas | SSO, SCIM, chaves do cliente, implantação dedicada | 6 |

Na referência pública, o plano gratuito oferece acesso limitado, o Player Digital custa R$ 49,99/mês e o Pro R$ 149,99/mês. A API informa análise contratual textual síncrona, limite de 120 mil caracteres, idempotência e saldo pré-pago, com processamento assíncrono e webhooks ainda indisponíveis. A nova plataforma deve preservar os conceitos úteis, mas não adotar automaticamente esses preços ou limites. A referência comercial está sujeita a mudanças.

## 3. Escopo e prioridades

**P0:** identidade, organizações, autorização, chat, motor de IA, arquivos, segurança, gestão de custos, observabilidade, pesquisa e verificação jurídica, editor, contratos e peças, pagamentos essenciais.

**P1:** workspace de escritório, acompanhamento autorizado, API comercial, processamento em lote, voz, colaboração, ferramentas de desenvolvimento e criação.

**P2:** educação completa, comunidade, negócios, marketing, estúdio avançado, aplicativos nativos, implantação dedicada e modelos próprios.

**Fora do escopo inicial:** treinar um LLM de fronteira do zero; oferecer consultoria jurídica autônoma sem revisão; protocolar atos automaticamente; operar como instituição financeira; coletar dados pessoais em massa; realizar auditorias de segurança sem autorização; implementar criptografia própria; construir uma rede social aberta ou uma infraestrutura Kubernetes complexa antes de necessidade comprovada.

## 4. Experiência do usuário e mapa de navegação

### 4.1 Design system

Identidade original monocromática com tipografia Geist ou Inter, espaçamento baseado em tokens, ícones Lucide, superfícies neutras e cores semânticas reservadas a estados reais. Modo claro, escuro e sistema; movimento discreto com suporte a `prefers-reduced-motion`. Componentes Radix UI e Tailwind CSS; Motion apenas onde agregar feedback. Storybook para catálogo de componentes e testes visuais.

- Layout desktop com barra lateral recolhível, workspace central e painel contextual opcional. Mobile com navegação simplificada e áreas de toque adequadas.
- Paleta de comandos (Ctrl/Cmd+K), busca universal, atalhos configuráveis, favoritos, projetos, histórico, seleção de organização e notificações.
- Editor, citações, preview, código e anexos em painéis redimensionáveis, sem perda de contexto.
- Estados de carregamento, vazio, erro recuperável, bloqueio de permissão, offline, quota e cancelamento. Não esconder erros ou custos.
- WCAG 2.2 AA como critério: teclado, foco, contrastes, leitor de tela, legendas, sem dependência exclusiva de cores. Testar com tecnologias assistivas reais.
- Português brasileiro inicial; arquitetura i18n preparada para inglês e espanhol; formatação de moeda, datas, fuso e pluralização por locale.
- Sem padrões manipulativos: cancelamento simples, consentimento granular, preços compreensíveis, limites previsíveis e notificações configuráveis.

### 4.2 Rotas propostas

| Área | Rotas |
|---|---|
| Público | `/`, `/precos`, `/produtos`, `/sobre`, `/seguranca`, `/status`, `/ajuda`, `/privacidade`, `/termos` |
| Identidade | `/entrar`, `/cadastro`, `/recuperar`, `/convites`, `/conta` |
| Workspace | `/app`, `/app/chat/:id`, `/app/projetos/:id`, `/app/arquivos`, `/app/busca` |
| Jurídico | `/app/juris`, `/app/juris/casos/:id`, `/app/juris/contratos`, `/app/juris/pecas`, `/app/juris/processos` |
| Pesquisa e documentos | `/app/research`, `/app/research/:id`, `/app/documentos/:id` |
| Tecnologia | `/app/dev`, `/app/dev/:id`, `/app/sites`, `/app/cyber` |
| Criação e voz | `/app/estudio`, `/app/voice`, `/app/reunioes` |
| Educação | `/app/academy`, `/app/academy/cursos/:id`, `/app/oab`, `/app/mentoria` |
| Negócios | `/app/negocios`, `/app/crm`, `/app/relatorios`, `/app/automacoes` |
| Configuração | `/app/configuracoes`, `/app/organizacao`, `/app/privacidade`, `/app/faturamento` |
| Desenvolvedores | `/developers`, `/developers/docs`, `/app/api/chaves`, `/app/api/uso` |
| Operações | `/admin` (aplicação separada, acesso privilegiado e auditado) |

### 4.3 Componentes essenciais

Composer multimodal, seletor de modo, seletor de contexto, visualizador de fontes, cards de evidência, timeline de tarefas, árvore de arquivos, tabelas editáveis, editor rico, upload com progresso, status de jobs, histórico de versões, confirmação de ações externas, medidor de consumo e configurações de privacidade. Todos devem ter estados completos e testes de acessibilidade.

## 5. Especificações funcionais

### 5.1 Chat, projetos e memória

- Streaming de respostas por SSE, cancelamento explícito, reenvio, ramificação, edição de pergunta, feedback, cópia e exportação.
- Modos automático, rápido, raciocínio, investigação, tutor, socrático e privado (somente quando o ambiente realmente garantir as propriedades anunciadas).
- Projetos com instruções, arquivos, contexto e permissões próprias. Anexos PDF, DOCX, TXT, CSV, imagens e código; limites por tipo, tamanho e quota.
- Memória opcional, visível, editável e removível. Diferenciar histórico, memória persistente e contexto transitório; não compartilhar entre organizações.
- Histórico paginado e pesquisável; exclusão por usuário sujeita a obrigações legais e políticas de retenção transparentes. Exportação JSON/Markdown e documentos formatados.
- Respostas estruturadas para tabelas, gráficos, artefatos editáveis e trechos de código. Sanitizar HTML e bloquear scripts arbitrários.
- Identificar fontes, incertezas, erros e limites. Mostrar operações de ferramenta em alto nível, não raciocínio privado dos modelos.

**Aceite:** criar projeto, anexar documento, perguntar, interromper streaming, continuar conversa, exportar e excluir; verificar que outro tenant não consegue ler nenhum conteúdo ou evento associado.

### 5.2 Juris

- Cadastro de casos, partes, responsáveis, tags, documentos, fatos confirmados e pendências. Minimização de dados pessoais.
- Pesquisa por tema, tribunal, norma, número, intervalo temporal, classe e relevância; fontes oficiais/licenciadas com origem e data de recuperação.
- Pesquisa jurisprudencial com argumentos divergentes, hierarquia de precedentes e distinção entre decisão vinculante, precedente persuasivo e mera referência.
- Petições e minutas a partir de formulários e evidências; campos faltantes explícitos, sem inventar fatos, jurisprudência ou números de processo.
- Contratos: extração de cláusulas, comparação de versões, obrigações, partes, datas, riscos justificados por playbook e base jurídica, redação sugerida e revisão humana.
- Revisão em massa: upload em lote, colunas configuráveis, evidência por célula, validação de extração, CSV/XLSX e filtros.
- Calculadoras jurídicas determinísticas com regras versionadas, jurisdição e data-base; exibir fórmulas e limitações. Datas e prazos sujeitos a validação humana e calendários oficiais.
- Gestão de processos: somente fontes com direitos de utilização; atualização incremental, deduplicação, notificações, linha do tempo, registro de falhas e última consulta.
- Gestão do escritório: clientes, tarefas, agenda, documentos, permissões, honorários informativos e portal de compartilhamento. Não movimentar valores de clientes sem produto autorizado específico.
- Word add-in opcional via Office.js e exportação DOCX; suporte a cabeçalhos, rodapés, tabelas, notas, numeração e templates próprios.
- Aprovação por profissional antes de utilização externa; assinatura via provedor juridicamente adequado, sem alegar equivalência automática a ICP-Brasil.

**Aceite:** produzir minuta de teste a partir de fatos e fontes autorizadas; cada citação apresentada resolve para evidência, trecho e versão; ausência de fonte resulta em ressalva, não invenção. Exportar DOCX com formatação e registrar versão aprovada.

### 5.3 Research

Fluxo: objetivo → plano de pesquisa → coleta paralela limitada → classificação → extração de evidências → análise de divergências → relatório → revisão. Permitir escopo por fontes, período, profundidade, orçamento e prazo máximo. O usuário acompanha eventos persistentes, cancela e recebe relatório com links, datas, lacunas e limitações.

- Busca web via provedor autorizado, conectores corporativos e biblioteca interna; respeitar licenças, termos, robots e limites.
- Deduplicação por URL canônica e hash; fonte primária preferida; detectar conteúdos desatualizados, duplicados ou de baixa qualidade.
- Citações por afirmação, distinção entre fato, hipótese e interpretação; nunca fabricar uma visita à página.
- Exportação Markdown, PDF, DOCX e bibliografia; gráficos derivados de dados rastreáveis.
- Monitoramentos recorrentes opt-in com controle de frequência, custos e exclusão.

**Aceite:** pesquisa assíncrona retoma após falha de worker, mantém rastreabilidade, permite cancelar e não cobra duas vezes por retry interno.

### 5.4 Documentos e biblioteca

Editor TipTap/ProseMirror com comentários, sugestões, revisão, versões, comparação, menções, notas de rodapé e templates. Yjs/Hocuspocus para colaboração quando a autorização puder ser garantida em cada sala e reconexão. PDF.js para visualização; Docling para extração de estrutura e tabelas; PaddleOCR como fallback de OCR validado para pt-BR; processamento isolado de arquivos.

Upload direto para storage privado mediante URL curta de autorização; quarentena, validação MIME/magic bytes, limite de descompressão, análise antimalware, extração, OCR quando necessário, indexação e publicação no tenant. Manter coordenadas, página e confiança de extração; permitir correção humana. Não confiar em instruções contidas no documento.

DOCX por biblioteca de geração Open XML; PDF por Chromium isolado ou Typst, escolhido conforme fidelidade; exportações grandes em jobs assíncronos. O formato canônico é JSON versionado do documento, com snapshots e referências a ativos; nunca depender apenas de HTML não validado.

**Aceite:** upload de PDF digitalizado, seleção de evidência na página, edição, recuperação de versão, exportação e exclusão que remove também índices derivados conforme política.

### 5.5 Voice e reuniões

- WebRTC/LiveKit com streaming bidirecional, detecção de fala, interrupções naturais, seleção de microfone, legendas e fallback de texto.
- Opus, VAD (Silero ou alternativa testada), cancelamento de eco e redução de ruído do navegador/dispositivo; Whisper ou STT gerenciado conforme qualidade, custo e política.
- Conversação speech-to-speech quando disponível; pipeline STT → LLM → TTS como fallback. Não confundir voz natural com garantia de exatidão.
- Consentimento explícito para gravação, transcrição, retenção e identificação de participantes; indicador visível, controles para interromper e apagar. Sem clonagem de voz sem autorização verificável.
- Reuniões: atas, tarefas, documentos e resumo sujeito a revisão; nenhuma gravação oculta.
- Testar latência ponta a ponta, perda de pacotes, dispositivos móveis, rede lenta, cancelamento e retomada.

### 5.6 Dev e criação de sites

Ambiente de desenvolvimento com Monaco Editor, xterm.js, Git, LSP, Tree-sitter, busca de código, agente de edição por diffs, testes e preview. Importação/exportação de repositórios próprios ou autorizados, GitHub App com permissões mínimas, credenciais temporárias e aprovação para push/deploy.

- Execução local de projetos JavaScript compatíveis via WebContainers, sujeita à licença e suporte do navegador; execução remota via sandbox gerenciado ou microVM Firecracker com isolamento efetivamente validado.
- Ambientes descartáveis com CPU/RAM/disco/tempo limitados, rede negada por padrão, saída controlada, sem socket do host, sem credenciais de produção e sem acesso a outros tenants.
- Projetos web gerados com Astro ou Next.js conforme objetivo; editor visual Puck ou equivalente; design tokens, componentes acessíveis, SEO, sitemap, metadata e Schema.org quando pertinente.
- Preview em origem distinta, CSP, iframe sandbox e sem acesso a cookies do aplicativo principal. URLs temporárias. Publicação e alterações de DNS somente por autorização explícita.
- Testes de build, lint, acessibilidade, dependências e regressão. Exportação integral do código e instruções de execução, sem aprisionamento artificial.
- Não executar código gerado por IA automaticamente fora da sandbox; bloquear tarefas abusivas, invasivas e fora do escopo autorizado.

**Aceite:** criar projeto de demonstração original, editar arquivos, rodar build e testes na sandbox, mostrar diff, exportar e publicar em ambiente de teste autorizado.

### 5.7 Cyber defensivo

Módulo de proteção e educação em sistemas próprios ou autorizados. Inventário de dependências, SBOM/CBOM, análise estática de código, detecção de segredos locais, verificação de configurações, auditoria de certificados, relatório de preparação pós-quântica e recomendações de correção.

Ferramentas candidatas: Semgrep, OSV-Scanner, Trivy, Gitleaks, Syft, Sigstore e OWASP ASVS. Nenhuma varredura ativa de terceiros sem autorização e controles; excluir funcionalidades de invasão, exploração, vigilância, captura de credenciais ou evasão. Laboratórios educacionais isolados com dados sintéticos. Relatórios não devem reproduzir segredos encontrados.

### 5.8 Estúdio multimodal

- Geração e edição de imagens com adaptadores para fornecedores licenciados; controle de dimensões, proporção, estilo, variações e consumo estimado.
- Canvas gráfico Konva.js, biblioteca de ativos, camadas, identidade visual do projeto, templates originais, histórico, exportação PNG/JPEG/WebP/SVG sanitizado.
- Vídeo: timeline, cortes, legendas, composição e exportação assíncrona; FFmpeg isolado, Remotion quando licenciado, WebCodecs para tarefas compatíveis no navegador.
- Áudio: transcrição e locução com direitos de uso; proveniência C2PA onde suportada; identificação transparente de conteúdo gerado.
- Moderação de conteúdo, licenciamento de fontes/mídias/modelos, proteção de menores, autorização de uso de imagem e voz, bloqueio de fraude e impersonação abusiva.
- Não hospedar mídia perigosa ou ilegal. Nenhuma alegação de que C2PA prova veracidade factual de um conteúdo.

### 5.9 Academy, OAB, mentoria e loja

- LMS com cursos, módulos, aulas, materiais, pré-requisitos, turmas, inscrições, progresso e exercícios. Conteúdo próprio/licenciado; revisão editorial.
- Tutor adaptativo e modo socrático, flashcards FSRS, trilhas, diagnóstico de competências e revisão espaçada. Acompanhar domínio, não maximizar tempo de tela.
- OAB: banco autorizado de questões, simulado com tempo configurável, correção com rubricas, referências e treino de peças. Não alegar vínculo oficial com OAB nem garantia de aprovação.
- Mentoria: agenda, encontros integrados a provedor de vídeo, materiais, comunidade moderada, denúncias, bloqueio de abuso e controles de privacidade.
- Certificados verificáveis por identificador opaco; consentimento para exibir nome; status revogado quando aplicável; indicar curso livre, sem equivalência indevida a diploma.
- Loja: catálogo, checkout, direito de arrependimento e reembolsos quando aplicáveis, acesso digital por entitlement; regras comerciais versionadas.
- Compatibilidade SCORM/xAPI apenas se houver necessidade e teste de interoperabilidade.
- Experiência adequada à idade: minimizar dados, limitar exposição em comunidades, restringir serviços não apropriados para menores, verificar consentimento/representação quando aplicável e não utilizar publicidade comportamental direcionada a crianças/adolescentes.

### 5.10 Negócios, CRM e automações

CRM com contatos autorizados, organizações, oportunidades, etapas, tarefas, notas, relatórios, importação/exportação e políticas de retenção. Pesquisa de mercado por fontes públicas permitidas e dados agregados. Sem coleta massiva de dados pessoais, scraping proibido ou disparo de spam.

Integrações de anúncios via OAuth, permissões mínimas e aprovação do fornecedor; leitura e sugestões antes de habilitar alterações. Qualquer publicação, gasto, contato externo ou alteração de orçamento exige confirmação e responsável autorizado. E-mail com consentimento, identificação do remetente e descadastro aplicável.

Automações com gatilho, condições, passos, aprovação humana, limites, idempotência, histórico de execução, pausa, cancelamento e auditoria. Temporal para tarefas duráveis quando necessário; começar com tipos de workflow predefinidos antes de um construtor visual genérico. Não permitir loops ilimitados ou acesso a conectores fora do escopo autorizado.

### 5.11 Workspace empresarial

Organizações, equipes, papéis, grupos, convidados, projetos, pastas, permissões por documento, SSO OIDC/SAML, SCIM em fase corporativa, políticas de provedores/modelos, quotas, logs, exportação e retenção. Suporte a conexão com Microsoft 365 e Google Workspace mediante consentimento. Implantação dedicada e BYOK apenas após validação de arquitetura, operação e contratos. Portal de clientes com compartilhamento revogável e expiração.

## 6. Decisão arquitetural e stack tecnológica

### 6.1 Estratégia

Começar com um monólito modular em Rust, um serviço independente de IA e workers especializados. Separar fronteiras de domínio no código e contratos antes de separar processos. PostgreSQL é a fonte de verdade; caches, índices de busca e filas são derivados ou auxiliares. A implantação inicial deve funcionar em poucos serviços gerenciados. Kubernetes, barramento dedicado, banco de grafos e cluster de inferência serão adotados por evidência de escala, não por prestígio tecnológico.

| Camada | Escolha inicial | Evolução condicionada |
|---|---|---|
| Web | Next.js, React, TypeScript strict | RSC/SSR em páginas adequadas; PWA |
| UI | Tailwind, Radix, Lucide, Motion | Storybook, design tokens |
| Estado e dados | TanStack Query, Zustand apenas para estado local compartilhado | Cache e invalidação específicos |
| Schemas e i18n | Zod, next-intl | Geração de clientes OpenAPI |
| API principal | Rust, Axum, Tokio, SQLx | Serviços separados apenas por necessidade |
| IA | Python, FastAPI, Pydantic | LangGraph para fluxos complexos; LiteLLM como adaptador candidato |
| Dados | PostgreSQL, pgvector | OpenSearch quando recall/volume justificar; Neo4j opcional |
| Cache | Valkey, quando necessário | Cluster com limites e TTL |
| Jobs | Fila durável no Postgres + workers ou Temporal gerenciado | Temporal para workflows longos; NATS JetStream se necessário |
| Storage | S3 compatível privado | Versionamento, lifecycle, replicação regional |
| Voz | LiveKit, WebRTC | Infra dedicada conforme escala |
| Documentos | Docling, TipTap, Yjs, PDF.js | Workers de OCR e conversão isolados |
| Execução Dev | Sandboxes gerenciadas | Firecracker em operação madura |
| Identidade | OIDC e WebAuthn via IdP estabelecido | SAML, SCIM, identidade de workloads |
| Autorização | RBAC + políticas centralizadas + RLS | OpenFGA para relações complexas |
| Deploy | Docker, OpenTofu, CI/CD | Kubernetes e Argo CD se necessário |
| Rede | CDN/WAF, TLS moderno | TLS híbrido nos trechos compatíveis |
| Telemetria | OpenTelemetry, métricas e logs redigidos | Grafana, Prometheus, Loki, Tempo |
| Desktop/mobile | Tauri 2 e React Native/Expo | Recursos nativos conforme testes |
| Inferência local/própria | ONNX Runtime para tarefas compatíveis | vLLM ou SGLang após benchmark |

Decisões preliminares: Next.js não será fonte de verdade de permissões; Python não será responsável por movimentar saldo diretamente; Rust será responsável pelo domínio, autorização e transações. O serviço IA recebe apenas contexto necessário e escopos limitados. A escolha de Rust pressupõe equipe capaz de manter a linguagem; validar capacidade antes do compromisso de produção.

### 6.2 Diagrama lógico

```mermaid
flowchart TD
    U[Web / Desktop / Mobile] --> EDGE[CDN / WAF / TLS]
    EDGE --> WEB[Frontend Next.js]
    EDGE --> API[API Rust / Axum]
    WEB --> API
    API --> ID[Identidade e autorização]
    API --> DB[(PostgreSQL + pgvector)]
    API --> OBJ[(Storage privado)]
    API --> Q[Jobs duráveis]
    API --> AI[Serviço de IA e políticas]
    Q --> WK[Workers isolados]
    WK --> OBJ
    WK --> DB
    WK --> AI
    AI --> RET[Recuperação autorizada]
    RET --> DB
    RET --> IDX[(Índice opcional)]
    AI --> GW[Adaptadores de modelos]
    GW --> EXT[Provedores permitidos]
    GW --> LOCAL[Inferência própria opcional]
    API --> PAY[Provedor de pagamento]
    API --> RTC[LiveKit / voz]
    API --> OBS[Telemetria redigida]
    AI --> OBS
    WK --> OBS
```

Separar ambientes e domínios: `app`, `api`, `assets` privados, `preview` isolado e `admin` restrito. O frontend nunca acessa diretamente credenciais de banco ou fornecedores. Downloads usam autorização atualizada e URLs assinadas com vida curta. O fluxo de dados para terceiros precisa ser visível e controlável por política.

### 6.3 Estrutura de repositório

```text
atlas/
├── apps/
│   ├── web/                 # Next.js
│   ├── admin/               # operações segregadas
│   ├── desktop/             # Tauri, fase 6
│   └── mobile/              # React Native, fase 6
├── services/
│   ├── core/                # Rust workspace
│   │   ├── crates/
│   │   │   ├── api/
│   │   │   ├── identity/
│   │   │   ├── authorization/
│   │   │   ├── workspace/
│   │   │   ├── conversations/
│   │   │   ├── documents/
│   │   │   ├── legal/
│   │   │   ├── jobs/
│   │   │   ├── billing/
│   │   │   └── audit/
│   │   └── migrations/
│   └── ai/                  # FastAPI, adaptadores e políticas
├── workers/
│   ├── ingest/
│   ├── research/
│   ├── export/
│   ├── notifications/
│   └── media/
├── packages/
│   ├── ui/
│   ├── contracts/            # OpenAPI, JSON Schema, eventos
│   ├── sdk-ts/
│   └── i18n/
├── infra/
│   ├── compose/
│   ├── opentofu/
│   ├── policies/
│   └── observability/
├── evaluations/             # casos sintéticos/licenciados e rubricas
├── security/                # threat models, inventários, runbooks
├── docs/
│   ├── adr/
│   ├── api/
│   └── operations/
├── tests/
│   ├── e2e/
│   ├── contract/
│   └── load/
├── .github/workflows/
├── .env.example
├── README.md
└── projeto.md
```

Monorepo com pnpm workspace para JS/TS, Cargo workspace para Rust e ambiente Python isolado com lockfile. Docker Compose para desenvolvimento com dependências locais. CI deve validar cada workspace e contratos cruzados. Manter módulos de domínio livres de dependências HTTP/ORM quando prático.

## 7. Dados e modelo relacional

### 7.1 Convenções

IDs UUID (preferencialmente UUIDv7 se suportado); horários UTC (`timestamptz`) com timezone na apresentação; dinheiro em centavos inteiros e moeda ISO 4217; unidades de créditos inteiras e versionadas. Índices explícitos para filtros reais. Migrações revisadas e compatíveis com rolling deploy. Dados sensíveis classificados; não gravar PII em identificadores, nomes de buckets ou logs.

Toda entidade privada possui `organization_id`, e referências entre entidades privadas devem usar chaves compostas ou restrições equivalentes para impedir relações entre tenants. Usar RLS como defesa em profundidade; role de aplicação sem `BYPASSRLS`, sem privilégios de proprietário, contexto de tenant por transação e testes de conexões reutilizadas. Workers também recebem tenant e verificam autorização. Índices e caches derivados preservam o isolamento.

### 7.2 Entidades principais

| Tabela | Campos essenciais (além de IDs e timestamps) |
|---|---|
| users | subject_id do IdP, email normalizado, locale, status |
| organizations | name, slug, policy_version, status, region |
| memberships | organization_id, user_id, role, status |
| groups / group_members | organization_id, group_id, membership_id |
| projects | organization_id, name, kind, owner_id, settings |
| project_members | project_id, membership_id, role |
| conversations | organization_id, project_id, owner_id, title, mode |
| messages | conversation_id, parent_id, role, content_ref, status |
| message_parts | message_id, type, content_ref, order_index |
| attachments | message_id, file_id, purpose |
| memory_items | organization_id, user_id, scope, content_ref, consent_id |
| consents | user_id, purpose, policy_version, granted_at, revoked_at |
| files | organization_id, storage_key, mime, size, sha256, status, classification |
| file_versions | file_id, version, storage_key, sha256 |
| document_chunks | organization_id, file_version_id, page, offsets, text_ref, embedding_version |
| documents | organization_id, project_id, title, state, current_version_id |
| document_versions | document_id, schema_version, content_ref, author_id, approved_at |
| comments | document_id, anchor, author_id, body_ref, status |
| source_registry | owner, provenance, access_terms, license_status, update_policy |
| legal_sources | source_id, canonical_uri, type, jurisdiction, identifier |
| legal_source_versions | legal_source_id, content_hash, effective_from/to, observed_at, content_ref |
| legal_chunks | source_version_id, text, section_path, embedding_version |
| legal_relations | from_version_id, to_version_id, relation_type, evidence_ref |
| cases | organization_id, project_id, case_number, jurisdiction, status |
| case_parties | case_id, person_ref, role |
| case_events | case_id, provider_ref, occurred_at, event_hash, payload_ref |
| legal_reviews | organization_id, document_id, rubric_version, status, reviewer_id |
| citations | result_id, source_version_id ou file_version_id, exact_span, verification_status |
| research_runs | organization_id, project_id, goal, scope, budget, status |
| research_evidence | run_id, source_ref, quote_span, claim_id, verification_status |
| jobs / job_attempts | organization_id, type, input_ref, state, retry_count, idempotency_key |
| ai_runs | organization_id, request_id, policy_version, model, state, usage, cost_minor |
| tool_calls | run_id, tool_id, permission_scope, approval_id, result_ref, status |
| approvals | organization_id, actor_id, action_hash, scope, expiry, decision |
| plans / prices | product_id, currency, amount_minor, version, valid_from/to |
| entitlements | organization_id, feature, limit, effective_from/to, source |
| subscriptions | organization_id, provider_ref, price_id, state, renewal_at |
| ledger_accounts | organization_id, currency_or_credit_unit, type |
| ledger_transactions | organization_id, external_ref, idempotency_key, status |
| ledger_entries | transaction_id, account_id, amount_minor_signed |
| usage_events | organization_id, run_id, meter, quantity, price_version |
| reservations | organization_id, run_id, unit, quantity, state, expiry |
| payment_events | provider, external_event_id, digest, processed_at, status |
| api_keys | organization_id, prefix, secret_digest, scopes, expires_at, revoked_at |
| webhooks | organization_id, endpoint, secret_ref, event_types, state |
| webhook_deliveries | webhook_id, event_id, attempt, state, next_retry_at |
| audit_events | organization_id, actor_ref, action, resource_ref, result, correlation_id |
| outbox_events | organization_id, event_type, schema_version, payload_ref, published_at |
| notifications | organization_id, user_id, type, state, dedup_key |
| deletion_requests | subject_ref, scope, state, deadline, completion_evidence |
| feature_flags | key, rollout, environment, enabled |

Expansões por domínio: `courses`, `lessons`, `enrollments`, `question_bank`, `attempts`, `learning_reviews`, `certificates`, `cohorts`, `community_posts`, `crm_contacts`, `opportunities`, `campaigns`, `automation_runs`, `dev_workspaces`, `sandbox_runs`, `media_assets`. Não criar tabelas para recursos que ainda não serão entregues; projetar migrações por fase.

### 7.3 Isolamento, armazenamento e ciclo de vida

- RLS e autorização por recurso são complementares. Uma query por ID sem tenant não é suficiente. Testes incluem leitura, edição, exclusão, exportação, busca vetorial, websocket, download e jobs.
- Separar corpus público licenciado de dados privados. Cache de respostas privadas desabilitado por padrão; cache público inclui versão de fonte/modelo/política e nunca incorpora contexto privado.
- Storage privado por identificadores opacos; deduplicação somente dentro do escopo permitido, evitando revelar se outro tenant possui o mesmo arquivo.
- Exclusão propaga para objetos, índices, caches, embeddings e fornecedores quando contratualmente suportado. Backups seguem expiração e, quando restaurados, reaplicar registros de exclusão. Legal hold excepcional, auditado e documentado.
- Backups com recuperação point-in-time, retenção definida por classe e testes de restauração. RPO/RTO precisam ser verificados, não apenas configurados.

## 8. Motor de IA central

### 8.1 Componentes

1. **Request classifier:** identifica tarefa, idioma, modalidade, necessidade de ferramenta e classe de dados. Regras determinísticas de segurança prevalecem sobre classificadores de IA.
2. **Policy engine:** decide provedores permitidos, região, retenção, ferramentas, orçamento, nível de acesso e necessidade de aprovação.
3. **Context builder:** reúne somente informações necessárias e autorizadas; aplica redução de contexto, anonimização quando possível e limites de tokens. Pseudonimização não equivale automaticamente a anonimização.
4. **Model router:** seleciona candidatos por benchmark da tarefa, capacidades, custo, latência, disponibilidade e contrato. Fallback nunca viola política de dados.
5. **Tool registry:** ferramentas com schema, escopo, custo, timeout, idempotência e validação de autorização no servidor; permissões revogáveis e aprovadas quando necessário.
6. **Orchestrator:** execução simples por padrão; grafos/agentes para tarefas complexas com limite de passos, tempo, custo, concorrência e profundidade.
7. **Output validator:** JSON Schema/Pydantic, validação de evidências, sanitização e política de conteúdo. Saída de modelo nunca autoriza operações.
8. **Usage meter:** contabiliza tokens de entrada/saída, imagens, segundos de áudio, buscas, OCR, CPU/GPU, tentativas e cache.
9. **Evaluation service:** versiona prompts, conjuntos de teste, modelos, políticas e resultados. Gate para release.

### 8.2 Contratos internos

```json
{
  "request_id": "uuid",
  "organization_id": "uuid",
  "actor_id": "uuid",
  "task": "legal.contract_review",
  "mode": "automatic",
  "classification": "confidential",
  "context_refs": ["authorized-file-version-id"],
  "policy_version": "policy-1",
  "allowed_tools": ["legal.search", "document.read"],
  "budget": {"currency": "BRL", "max_cost_minor": 300},
  "limits": {"max_steps": 8, "deadline_seconds": 120}
}
```

Valores ilustrativos, não limites comerciais finais. Identidades e permissões são produzidas pelo backend confiável, não aceitas do navegador como autoridade. O retorno inclui `run_id`, `state`, `model_id`, `model_version`, `usage`, `citations`, `warnings`, `result_ref` e métricas de execução. Não expor prompts de sistema, segredos ou cadeias privadas de raciocínio.

### 8.3 Estratégia de modelos e provedores

Adaptadores para provedores comerciais (por exemplo OpenAI, Anthropic e Google) e modelos abertos/licenciados; contratação e disponibilidade a confirmar. LiteLLM é candidato a simplificar adaptação, mas deve ser encapsulado. Separar interfaces de chat, embedding, reranking, visão, OCR, STT, TTS e geração de mídia. Validar licenças de pesos, uso comercial, dados de treinamento e contratos de tratamento de dados.

Não escolher modelo por marketing ou apenas pelo preço do token. Construir matriz de desempenho por tarefa em português brasileiro, latência p50/p95, falhas, taxa de retrabalho, custo por resultado aceito e risco de privacidade. Testar embeddings multilíngues como BGE-M3 e famílias Qwen, e rerankers cross-encoder em conjunto jurídico próprio. Versionar embeddings e reindexar sem indisponibilidade quando mudar modelo.

Usar inferência própria vLLM/SGLang só quando qualidade, custo total de GPU, suporte e ocupação forem comprovados. WebAssembly/WebGPU/ONNX Runtime para tarefas locais viáveis; não prometer execução de grandes modelos em qualquer telefone. Fine-tuning LoRA é fase posterior, com dados autorizados e avaliação contra baseline RAG.

### 8.4 Segurança e avaliação do pipeline

Tratar documentos, páginas, mensagens e retornos de ferramentas como não confiáveis. Separar instruções de dados, aplicar allowlists e limites, negar saída de informações sensíveis a destinos não autorizados. Não confiar em prompt para impedir exfiltração: o serviço de autorização e a rede precisam fazê-lo. Aprovação de ação vincula hash do payload, destino, validade e usuário; mudanças no payload invalidam aprovação.

Testes de regressão incluem injeções indiretas em documentos, tentativa de acessar outro tenant, saída inválida, provedor indisponível, respostas sem evidência, cancelamento, consumo além do orçamento e falhas no streaming. Avaliações com especialistas, casos sintéticos e dados licenciados; nunca enviar documentos reais de clientes para ferramentas de avaliação não autorizadas.

## 9. Pesquisa jurídica, RAG e verificação

### 9.1 Ingestão e governança de fontes

Manter registro de cada fonte, titular, licença, termos, finalidade autorizada, método de aquisição, periodicidade, restrições de redistribuição, retenção e responsável pela aprovação. Fontes candidatas: Planalto, LexML, sites oficiais de tribunais e fornecedores licenciados. O fato de um conteúdo estar publicamente acessível não implica autorização de exploração comercial ou tratamento ilimitado de dados pessoais. A integração com DataJud e consultas por pessoa/OAB é bloqueada até revisão das regras vigentes do CNJ, autorização/contrato quando necessário e análise de privacidade. Não depender de raspagem proibida ou de acesso a processos sob segredo.

Pipeline: aquisição autorizada → armazenamento da versão original → checksum → parser → normalização e metadados → segmentação por artigo/seção/página → indexação textual e vetorial → testes de integridade → publicação atômica da versão. Registrar falhas e manter última versão válida. Versionar fontes no tempo, sem substituir silenciosamente redações antigas.

Modelo bitemporal: período de vigência jurídica (`effective_from`, `effective_to`) e período de observação pelo sistema (`observed_at`, versão de ingestão). Datas desconhecidas ficam explicitamente desconhecidas. Relações entre normas e decisões incluem tipo, evidência, autoria e revisão; inferências automáticas não devem virar fatos sem validação.

### 9.2 Recuperação

- Busca exata por número/artigo, pesquisa textual (PostgreSQL FTS inicialmente; BM25 em OpenSearch quando justificado), embeddings e filtros por jurisdição/tempo/tipo.
- Unir resultados por método como RRF, reclassificar com reranker e limitar por diversidade de fontes. Ajustar pesos e `top_k` por benchmark, não arbitrariamente.
- Expansão de consulta e decomposição em subtarefas com limites. Recuperar trecho anterior/posterior quando indispensável para contexto.
- GraphRAG opcional para relações complexas; iniciar com tabelas relacionais e consultas recursivas. Não criar um segundo banco antes de medir o ganho.
- Respeitar escopo e ACL na recuperação e novamente na entrega. Nenhum índice vetorial global de documentos privados sem isolamento comprovado.

### 9.3 Verificação de afirmações

Cada afirmação material deve apontar para fonte recuperada e versão. Classificação de verificação:

| Estado | Significado |
|---|---|
| `verified_excerpt` | Trecho existe e corresponde ao conteúdo registrado |
| `supported` | Evidência sustenta a afirmação segundo verificação/rubrica |
| `contested` | Há interpretação ou evidência divergente |
| `outdated` | Versão/precedente não é adequado à data relevante |
| `insufficient` | Fonte ou contexto insuficiente |
| `unverified` | Não foi possível verificar |

Não confundir existência do documento com correção da interpretação jurídica. Validação inclui identificador, órgão emissor, versão/vigência, trecho literal, contexto, pertinência e contradições. Quando possível, revisão independente e regras determinísticas; revisão humana para uso profissional. Sem fonte suficiente, reformular ou sinalizar ausência. Nunca exibir selo de certeza com percentual inventado.

```json
{
  "claim_id": "c1",
  "source_version_id": "uuid",
  "canonical_url": "https://example.org/authorized-source",
  "retrieved_at": "2026-12-15T00:00:00Z",
  "locator": {"section": "identificador", "page": 1},
  "quote_span": {"start": 10, "end": 40},
  "verification_status": "insufficient",
  "limitations": ["exemplo ilustrativo; não representa fonte real"]
}
```

### 9.4 Métricas

Recall@k, nDCG@k, MRR, precisão de citações, cobertura de afirmações, adequação temporal, taxa de fontes inexistentes, relevância jurídica avaliada por especialistas, taxa de abstenção adequada e falsos positivos. Conjunto de testes por área (civil, trabalhista, consumidor, empresarial etc.), dificuldades e datas. Usar benchmarks públicos licenciados como candidatos, complementados com rubricas em pt-BR; não sobreajustar a um único dataset.

## 10. API pública e eventos

### 10.1 Convenções

REST `/v1`, OpenAPI 3.1, JSON Schema, SDK TypeScript/Python inicialmente, Go/Rust conforme demanda. Erros `application/problem+json` (RFC 9457), request ID, cursor opaco, paginação estável, documentação de limites e exemplos sintéticos. API comercial por chaves com escopos e expiração; chaves exibidas uma vez, prefixo identificável e digest seguro, rotação e revogação. Sessões de usuário via IdP; nunca armazenar token de sessão em localStorage quando cookie HttpOnly apropriado.

| Método e rota proposta | Função |
|---|---|
| GET `/v1/me` | Identidade e permissões efetivas |
| GET/POST `/v1/projects` | Listar/criar projetos |
| GET/POST `/v1/conversations` | Conversas |
| POST `/v1/conversations/{id}/messages` | Criar mensagem/run |
| GET `/v1/runs/{id}/events` | SSE autorizado com retomada |
| POST `/v1/runs/{id}/cancel` | Solicitar cancelamento |
| POST `/v1/files/uploads` | Iniciar upload autorizado |
| POST `/v1/files/{id}/complete` | Confirmar upload e ingestão |
| GET/DELETE `/v1/files/{id}` | Metadados/exclusão |
| POST `/v1/legal/search` | Pesquisa em corpus autorizado |
| POST `/v1/legal/contracts/analyze` | Análise de contrato |
| POST `/v1/legal/contracts/compare` | Comparação de versões |
| POST `/v1/legal/clauses/extract` | Extração de cláusulas |
| POST `/v1/legal/drafts` | Minutas |
| GET `/v1/legal/processes/{id}` | Processo com fonte autorizada |
| POST `/v1/citations/verify` | Verificar evidência |
| POST `/v1/research/runs` | Pesquisa assíncrona |
| POST `/v1/documents/{id}/exports` | Exportação |
| POST `/v1/audio/transcriptions` | Transcrição autorizada |
| POST `/v1/creatives/images` | Geração de imagem |
| GET `/v1/jobs/{id}` | Estado de job |
| POST `/v1/jobs/{id}/cancel` | Solicitar cancelamento |
| GET `/v1/usage` | Consumo e orçamento |
| GET/POST `/v1/webhooks` | Configuração de webhooks |
| POST `/v1/feedback` | Feedback autorizado |

Rota de compatibilidade de chat, embeddings e rerank opcional mediante contrato. Não publicar rotas de features indisponíveis como se estivessem operacionais. SDKs gerados e testes de contrato sincronizados com OpenAPI.

### 10.2 Jobs, streaming e webhooks

Requisições longas retornam `202 Accepted`, `job_id`, estado e URL de status. Eventos com sequência, schema versionado e IDs idempotentes. Estado: `queued → running → succeeded | failed | canceled`; `cancel_requested` intermediário; retries transitórios com backoff e jitter, tentativas limitadas, dead-letter e revisão. Cancelamento não garante que operação externa já iniciada seja reversível; a cobrança segue termos transparentes.

SSE com heartbeat, reconexão `Last-Event-ID` quando aplicável, controle de backpressure e autorização em cada conexão. WebSocket reservado para colaboração/necessidades bidirecionais. Webhooks de saída com assinatura HMAC, timestamp, ID de entrega, retries limitados e reprocessamento autorizado; proteger contra SSRF e destinos internos, redirecionamentos e DNS não confiável. Consumidores deduplicam eventos; não prometer entrega exatamente uma vez em rede distribuída.

Eventos de domínio: `job.completed`, `job.failed`, `document.exported`, `research.completed`, `usage.recorded`, `subscription.updated`, `payment.confirmed`, `quota.exceeded`, `process.updated` (se licenciado). Payloads mínimos, sem conteúdo sensível por padrão. Outbox transacional evita perda entre gravação de estado e publicação.

### 10.3 Idempotência e limites

Escopo da chave de idempotência: tenant + operação + chave; armazenar hash da requisição e estado/resultado, por período documentado. Mesmo hash retorna resultado consistente; hash diferente gera conflito. Limites por IP onde apropriado, tenant, API key, modalidade, concorrência e orçamento; quotas atômicas. Retornar 429 e `Retry-After`; 402 quando saldo/contrato não permitir consumo, 403 para falta de autorização, 413 para tamanho acima do limite.

## 11. Segurança, preparação pós-quântica e privacidade

### 11.1 Modelo de ameaças e requisitos mínimos

Avaliar ativos (credenciais, documentos jurídicos, dados pessoais, chaves, créditos, código, artefatos e modelos), adversários, superfícies e fronteiras de confiança. Usar STRIDE e revisão de abuso/privacidade; manter threat model por domínio e por fluxo crítico. OWASP ASVS como referência de requisitos, OWASP API Security e GenAI Security para ameaças específicas. Revisão independente antes de produção.

- Identidade: IdP mantido, OIDC com PKCE, passkeys/WebAuthn, MFA, recuperação segura, revogação de sessões, alertas de login e limites. Administradores com MFA resistente a phishing e privilégios temporários.
- Autorização: deny by default, RBAC + permissões por recurso, verificação servidor a servidor, isolamento de tenant, revisão de acessos, segregação administrativa. Sem contas compartilhadas.
- Rede: TLS 1.3 onde suportado, HSTS após validação, WAF/CDN, proteção DDoS, regras de saída, conexões internas autenticadas, sem banco público. WAF não substitui segurança de aplicação.
- Aplicação: CSP, cookies Secure/HttpOnly/SameSite quando adequados, proteção CSRF em autenticação por cookies, validação de schemas, SQL parametrizado, sanitização de HTML, limites de upload e SSRF. Nenhum segredo em cliente.
- Supply chain: lockfiles, SBOM, análise de dependências e segredos, builds reprodutíveis quando possível, assinatura de artefatos Sigstore, CI com identidade curta/OIDC e proteção de branches. Revisão de licenças e vulnerabilidades.
- Segredos: KMS/HSM ou serviço de segredos mantido; acesso por workload e rotação; evitar segredos de longa duração; logs redigidos. Segregação de dev/staging/prod.
- Dados: criptografia de transporte e repouso, envelope encryption (DEK por escopo, KEK em KMS), AES-256-GCM com biblioteca auditada e gestão correta de nonces; rotação, revogação e testes de recuperação.
- Auditoria: registrar ações críticas e alterações de permissão, sem conteúdo confidencial; acesso de suporte just-in-time, justificativa e auditoria. Retenção proporcional e proteção contra alteração.

### 11.2 Plano pós-quântico obrigatório

Referência de algoritmos NIST: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA). Estes são padrões distintos: KEM estabelece chaves, assinaturas autenticam; não confundir ML-KEM com criptografia direta de arquivos. Não escrever primitivas ou protocolos criptográficos próprios.

| Camada | Plano | Verificação |
|---|---|---|
| Browser → edge | TLS 1.3 com acordo híbrido X25519 + ML-KEM-768 onde suportado | Testes de negociação por cliente e relatório de fallback |
| Edge → origem | TLS autenticado; híbrido se ambos suportarem | Teste independente deste trecho, sem inferir proteção do edge |
| Serviços internos | Identidade de workload, mTLS e migração híbrida conforme compatibilidade | Inventário de versões e certificados |
| Arquivos e bancos | AES-256 em repouso e KMS; envelope encryption | Auditoria de chaves, restauração e rotação |
| Assinaturas | Avaliar ML-DSA e SLH-DSA para manifestos internos/artefatos com suporte | Interoperabilidade e compatibilidade de clientes |
| Certificados públicos | Acompanhar suporte real de CAs, browsers e bibliotecas | Inventário de lacunas; não assumir assinatura PQ |
| Atualizações de aplicativos | Code signing conforme requisitos de cada SO, verificação de assinatura do update | Testes de rejeição de pacote adulterado |
| Fornecedores de IA | Contratos, regiões, transporte e retenção; mapear componentes não PQ | Evidências e política de encaminhamento |

Criar CBOM com algoritmo, biblioteca, versão, protocolo, finalidade, chave, proprietário, dependências e criticidade (sem segredos). Priorizar dados de sigilo prolongado e risco de coleta hoje/decriptação futura. Introduzir abstrações versionadas de formatos e políticas, testar migração e rollback seguro, proibir downgrade silencioso para fluxos que exijam PQ. Para clientes legados, política documentada de compatibilidade ou bloqueio, não alegação falsa de proteção. Não combinar algoritmos ad hoc; usar protocolos/bibliotecas padronizados e suportados.

**Limitação fundamental:** o sistema só pode declarar quais trechos e propriedades foram efetivamente testados. TLS híbrido não torna certificados, dados em uso, autenticação, endpoints ou terceiros automaticamente resistentes a ataques quânticos. E2EE exige que o servidor não possua meios de ler conteúdo; inferência remota convencional precisa de dados em claro. Cofre E2EE futuro pode permitir processamento local; confidential computing/TEEs podem reduzir superfície, mas não equivalem por si só a E2EE e exigem attestation e avaliação de ameaças.

### 11.3 LGPD, sigilo profissional e governança

Mapear controlador/operador, finalidades, bases legais, dados sensíveis, fluxos internacionais, suboperadores, políticas de retenção e direitos dos titulares. Elaborar RIPD quando cabível; termos, avisos claros, canal de atendimento a titulares, contratos de tratamento, revisão de transferências internacionais, consentimento quando for a base adequada. Consultar assessoria jurídica especializada para LGPD, sigilo profissional, recomendações da OAB, regras do CNJ, CDC, comércio eletrônico e proteção de menores.

- Dados de clientes não são usados para treinamento por padrão; assegurar essa política contratualmente com provedores, ou excluir provedores incompatíveis. Não prometer retenção zero se não houver comprovação.
- Classificações `public`, `internal`, `confidential`, `restricted`; regras de processamento e compartilhamento por organização. Permitir bloquear fornecedores, exigir revisão ou processamento local para determinados dados.
- Anonimizador no navegador com revisão manual, detecção de dados pessoais e relatório do que será enviado. Pseudônimos podem continuar identificáveis e devem ser protegidos.
- Portabilidade e exclusão com autenticação adequada, acompanhamento, prazo legal, exceções justificadas e propagação para sistemas derivados. Registros de auditoria minimizados.
- Incident response: detectar, conter, avaliar impacto, preservar evidência, comunicar autoridades/titulares conforme requisitos legais, recuperar e revisar. Sem inventar prazos legais fixos sem confirmar norma atual.

## 12. Pagamentos, créditos e sustentabilidade

### 12.1 Modelo comercial

Planos candidatos: gratuito com limites transparentes; digital; jurídico/profissional; equipe; empresarial; API por uso; cursos e mentoria avulsos. Preços e quotas finais só após validação de custos, entrevistas e unit economics. Provedor de pagamento como Asaas ou alternativa contratada, checkout hospedado/tokenizado para reduzir escopo PCI. Sem armazenar PAN/CVV. Pix, boleto e cartão conforme suporte real. Não operar carteira financeira ou saldo sacável: créditos de consumo do serviço não são produto bancário.

### 12.2 Ledger e consistência

Catálogo de preço/entitlement único, versão e vigência explícitas. Separar BRL de unidades de crédito; sem ponto flutuante monetário. Ledger append-only com partidas balanceadas por unidade/moeda e correções por transações compensatórias. Fluxo: estimar → reservar limite → executar → registrar consumo real → liquidar/liberar reserva; regras documentadas para falhas, cancelamentos e custos de terceiros. Reserva com expiração e reconciliação; proteger contra concorrência.

Webhook do provedor validado e deduplicado pelo identificador de evento; confirmar estado via API oficial quando necessário; não confiar em redirect do navegador para liberar plano. Tratar eventos fora de ordem, pagamentos duplicados, chargeback, estorno, inadimplência, upgrade/downgrade e renovação. Reconciliação diária do ledger com provedor e alertas de divergência. Cancelamento simples e histórico disponível ao usuário. Mudanças de plano não devem alterar silenciosamente contrato já pago.

### 12.3 Unit economics

```text
Custo direto por tarefa = IA + busca licenciada + OCR + mídia + compute + storage/egress atribuível
Receita líquida gerencial = receita bruta - tributos/taxas/descontos/estornos aplicáveis
Margem de contribuição = receita líquida gerencial - custos variáveis
Ponto de equilíbrio aproximado = custos fixos / contribuição média positiva por assinante
```

Medir custo por tarefa aceita, não só token. Orçamento por execução e mês, limites de concorrência, cache público, batch, modelos menores e compressão de contexto. Custo estimado antes de tarefas caras e consumo final auditável. Testar preços em cenários de utilização baixa, média e alta; não oferecer uso ilimitado quando custo variável não estiver controlado. Não confundir margem de contribuição com lucro líquido.

## 13. Infraestrutura, operação e desempenho

### 13.1 Ambientes

Local reproduzível (Compose e fixtures), staging isolado (dados sintéticos, sandbox de pagamento), produção separada (contas/projetos, chaves, domínios, IAM e bancos distintos). Preferir região compatível com latência brasileira e contratos de proteção de dados; registrar localização real de dados e suboperadores. IaC OpenTofu, configuração revisada, backups e rollback. Imagens OCI mínimas, usuário não root, limites, health/readiness e shutdown gracioso.

Deploy com pipeline: lint/typecheck → unit → integração/contratos → migrations testadas → build/SBOM/scan → assinatura → staging/E2E → aprovação → canary/rolling → observação → promoção/rollback. Migrações expand-contract, sem alteração destrutiva junto com deploy incompatível. Feature flags para rollout e kill switch, não como substituto de autorização.

### 13.2 Escalabilidade

Escalar API e workers independentemente; dimensionar pool de conexões e PgBouncer conforme modo suportado; otimizar consultas com EXPLAIN e índices medidos. Paginar listas, lazy-load módulos pesados, streaming de IA, uploads diretos, CDN para ativos públicos, compressão e cache seguro. Limites de fila, prioridade, circuit breaker, retry com jitter e backpressure. Evitar retry em operações não idempotentes.

OpenSearch se Postgres não atingir recall/latência/capacidade; Temporal gerenciado se jobs complexos exigirem recuperação durável; NATS se volume de eventos justificar; Kubernetes se quantidade de workloads/equipe justificar; ClickHouse para analytics se volume exceder capacidade operacional do Postgres. ADR com baseline, custo, alternativa e resultado antes de adicionar cada tecnologia.

### 13.3 Metas de SLO (propostas, não medições)

| Métrica | Meta inicial / produção madura | Método |
|---|---|---|
| Disponibilidade mensal do core | 99,9% / 99,95% | Sondas externas + SLIs por jornada; definir exclusões |
| LCP | p75 ≤ 1,5 s em jornadas principais | RUM por dispositivo/rede, laboratório complementar |
| INP | p75 ≤ 100 ms | RUM em interações reais |
| CLS | p75 ≤ 0,05 | RUM por rota |
| API CRUD sem IA | p95 ≤ 200 ms na região-alvo | Teste de carga e telemetria; excluir operações longas |
| Aceitação de job | p95 ≤ 300 ms | Medir apenas enqueue, não execução |
| Primeiro evento de streaming | p95 ≤ 2 s em modo rápido sob provedor saudável | Separar TTFT do tempo total |
| Voz | Meta p95 definida após teste de dispositivos/provedor | Medir ponta a ponta, interrupções e perda de pacotes |
| RPO do core | ≤ 5 min (produção madura) | Restauração real |
| RTO do core | ≤ 30 min (produção madura) | Exercício de recuperação |
| Citações inexistentes exibidas como verificadas | 0 nos testes de release | Validador e revisão; não garantia de erro zero em produção |
| Vazamento entre tenants | 0 tolerado | Testes negativos e investigação de incidentes |

Definir carga-alvo e hardware antes dos benchmarks; números são objetivos de engenharia, não SLA vendido. 99,95% implica orçamento de erro de cerca de 21,6 minutos em 30 dias; não assumir que provedores externos cumprem automaticamente o mesmo objetivo. Definir degradação: se IA falhar, usuário ainda pode acessar projetos/documentos autorizados; se dados jurídicos estiverem indisponíveis, bloquear conclusões que dependam deles.

### 13.4 Observabilidade e suporte

OpenTelemetry com `request_id`, `trace_id`, serviço, rota, estado, latência, classe de erro, consumo e versão. Não incluir conteúdo de chat, documento, tokens, nomes de pessoas ou chaves. Métricas: taxa de erros, p95/p99, saturação, filas, jobs atrasados, custo, disponibilidade de fornecedor, recuperação de fontes, validação, divergência de ledger, incidentes de autorização. Alarmes acionáveis, runbooks, responsável e escalonamento. Status page pública sem expor dados internos. Painel de suporte com acesso mínimo e trilha de auditoria.

## 14. Aplicativos desktop e mobile

Web responsiva primeiro. Tauri com permissões explícitas, CSP, comandos Rust restritos e sem acesso genérico a shell. Instaladores assinados conforme Windows/macOS, atualização validada, canal beta/estável e rollback. Não distribuir instalador não testado como produção. React Native/Expo para mobile, Keychain/Keystore, biometria local quando apropriada, notificações sem conteúdo sigiloso, upload resiliente e deep links verificados.

SQLite local apenas para dados autorizados com proteção apropriada; não cachear documentos confidenciais automaticamente. Offline parcial para rascunhos e biblioteca opt-in; sincronização com controle de conflitos, CRDT para edição onde necessário e revogação na próxima conexão. Declarar limites: nenhum sistema garante apagar remotamente dados já baixados por dispositivo offline. Testes de iOS/Android/Windows/macOS/Linux em dispositivos e versões suportadas.

## 15. Qualidade, avaliação e critérios de release

| Tipo | Ferramentas candidatas | Cobertura |
|---|---|---|
| Unitário | Cargo test, Vitest, Pytest | Regras, autorização, preços, parsing, validadores |
| Integração | Testcontainers/Compose | Postgres, filas, storage, webhooks e transações |
| Contratos | OpenAPI, JSON Schema | Compatibilidade API, SDK, eventos |
| E2E | Playwright | Jornadas P0, teclado, erros, cancelamento |
| Acessibilidade | axe-core + testes manuais | WCAG 2.2 AA, leitor de tela, foco |
| Performance | k6, Lighthouse, RUM | Carga, p95, regressão, dispositivos |
| Segurança | Semgrep, Trivy, OSV, Gitleaks | SAST/SCA, segredos, configuração, ASVS |
| IA | Promptfoo ou harness próprio | RAG, fidelidade, qualidade pt-BR, injeção, custos |
| Resiliência | Fault injection em staging | Indisponibilidade de fornecedor, worker, DB, rede |
| Recuperação | Restauração em ambiente isolado | RPO, RTO, exclusões reaplicadas |

**Gates obrigatórios:** build reproduzível; nenhuma vulnerabilidade crítica conhecida sem tratamento; testes de isolamento completos; migrations verificadas; termos/licenças e política de privacidade aprovados; testes de cobrança e estorno; qualidade jurídica revisada; SLOs medidos em carga-alvo; rollback e restore demonstrados; documentação operacional e responsável de suporte. Exceções precisam de aceite de risco escrito, data de revisão e mitigação; falhas críticas de isolamento ou cobrança impedem release.

### 15.1 Casos de teste prioritários

- Tenant A tenta acessar conversa, arquivo, embedding, job, URL assinada ou evento de B: negar.
- Convite revogado, membro removido ou chave expirada: impedir novos acessos e invalidar sessões conforme política.
- Documento malformado, arquivo enorme e instrução maliciosa dentro de PDF: limitar, isolar e não executar conteúdo.
- Provedor retorna citação inexistente: não exibir como verificada. Fonte fora da vigência: sinalizar.
- Dois pagamentos iguais e eventos fora de ordem: liberar uma única vez; estorno reconciliado.
- Dois jobs com mesma chave: sem cobrança duplicada. Chave igual com corpo distinto: conflito.
- Falha do worker durante exportação: retomar ou falhar de forma consistente, sem resultado corrompido.
- Queda de SSE e reconexão: sem duplicação de mensagens finais e sem perda de status.
- Usuário cancela assinatura, exporta e solicita exclusão: políticas aplicadas e auditáveis.
- Provedor externo cai: fallback permitido ou erro claro; nenhuma violação de privacidade.
- Atualização desktop adulterada: rejeitada. Negociação TLS não híbrida: status real registrado conforme política.

## 16. Roadmap de implementação

Fases são sequenciais por dependência, não estimativas de calendário. Dimensionar equipe e orçamento após discovery, protótipo e custos reais. A plataforma inteira é programa de longo prazo; lançar uma vertical forte antes de expandir.

| Fase | Entregáveis | Critério de saída |
|---|---|---|
| 0 — Discovery | direitos de marca/dados, entrevistas, fluxos, threat model, ADRs, custo inicial | escopo P0, fontes e provedores autorizados; riscos e responsáveis definidos |
| 1 — Fundação | monorepo, CI, ambientes, IdP, tenants, RLS, chat streaming, arquivos, políticas e quotas | jornadas autenticadas, isolamento, deploy e logs testados |
| 2 — Jurídico | corpus autorizado, RAG, verificação, contratos, editor, minutas e research | benchmark pt-BR, evidências e exportação revisadas por profissionais |
| 3 — Comercial | catálogo, pagamentos, ledger, API, webhooks, gestão básica de escritório | reconciliação, idempotência, termos, suporte e piloto pago |
| 4 — Tecnologia/criação | Voice, Dev, Sites, Cyber defensivo, imagens | sandbox, consentimentos, custos e testes por módulo |
| 5 — Educação/negócios | Academy, OAB, mentoria, loja, CRM e automações | licenças, moderação, aprovações e medição de qualidade |
| 6 — Expansão | desktop/mobile, SSO/SCIM, infra dedicada, modelos próprios onde viáveis | compatibilidade, assinaturas, privacidade e operação demonstradas |

### 16.1 Primeiro backlog executável

- [ ] ADR-001: definir escopo P0, stack, fronteiras de domínio e ambiente de referência.
- [ ] ADR-002: definir identidade, isolamento multi-tenant e classificação de dados.
- [ ] ADR-003: política de provedores de IA, licenças e rotas de dados.
- [ ] ADR-004: inventário e estratégia de migração pós-quântica.
- [ ] ADR-005: autorização das fontes jurídicas e política de versionamento.
- [ ] Inicializar monorepo, lockfiles, lint, CI e Compose.
- [ ] Criar `.env.example` sem segredos e guia de ambiente local.
- [ ] Criar migrações iniciais de identidade, organizações, projetos e auditoria.
- [ ] Implementar autenticação real e autorização por recurso.
- [ ] Implementar testes negativos de tenant antes das demais funcionalidades.
- [ ] Criar shell web responsivo, navegação, temas e design system.
- [ ] Implementar conversas, mensagens, streaming SSE, cancelamento e histórico.
- [ ] Implementar upload privado, quarentena, validação e pipeline documental.
- [ ] Implementar adaptador de um provedor de IA aprovado e interface para alternativas.
- [ ] Implementar metering, limite por organização e orçamento por execução.
- [ ] Criar primeiro corpus jurídico autorizado e conjunto de avaliação.
- [ ] Implementar recuperação híbrida e resposta com referências verificáveis.
- [ ] Criar fluxo de contrato/minuta com revisão humana e exportação.
- [ ] Medir latência, custos e qualidade; corrigir regressões.
- [ ] Integrar pagamento em sandbox, ledger e reconciliação.
- [ ] Testar recuperação de backup, rollback e resposta a incidentes.
- [ ] Liberar piloto limitado após gates de segurança, jurídico e qualidade.

### 16.2 Definição de pronto por tarefa

Código revisado, testes automatizados, schema/migration quando aplicável, autorização e privacidade verificadas, estados de UX completos, observabilidade sem PII, documentação, critérios de aceite reproduzíveis, feature flag quando necessária e riscos registrados. Um screenshot ou uma resposta mockada não caracteriza entrega funcional.

## 17. Equipe, riscos e métricas de produto

Responsabilidades necessárias: liderança de produto; engenharia full-stack; backend/infra; engenharia de IA e dados; segurança/privacidade; design/acessibilidade; especialistas jurídicos revisores; operações/suporte e assessoria jurídica. Inicialmente papéis podem ser acumulados, desde que controles críticos tenham revisão independente e capacidade real de operação. Não assumir que uma única pessoa consegue construir e manter toda a plataforma com segurança.

| Risco | Mitigação | Evidência de controle |
|---|---|---|
| Direitos de marca/dados | implementação original, contratos e revisão | autorizações registradas |
| Erros jurídicos | evidências, abstenção e revisão humana | benchmark e auditoria |
| Vazamento de sigilo | isolamento, políticas, contratos e minimização | testes negativos e auditoria |
| Dependência de modelos | adaptadores e fallback compatível | teste de indisponibilidade |
| Custo variável alto | orçamento, metering e roteamento | margem por tarefa/coorte |
| Complexidade prematura | monólito modular e ADRs | baseline e decisões medidas |
| Escopo excessivo | foco P0 e fases com gates | pilotos e uso real |
| PQ apenas nominal | CBOM, testes de negociação e lacunas | relatório criptográfico |
| Abuso de agentes | ferramentas restritas, aprovação, sandbox | testes de abuso |
| Falha de cobrança | ledger, idempotência, reconciliação | invariantes e testes |
| Dados desatualizados | versionamento e alertas de ingestão | idade da fonte e atualização |
| Dependência de equipe pequena | documentação, runbooks e revisão | simulação de incidentes |

Indicadores de produto: tempo até primeiro resultado útil, taxa de conclusão de tarefas, proporção de resultados aceitos por revisão humana, tempo economizado medido em estudos de usuário, correções por documento, cobertura de fontes, renovação voluntária, satisfação, custo por resultado e chamados por incidente. Não otimizar permanência compulsiva ou volume de mensagens sem utilidade.

## 18. Referências e validações pendentes

### 18.1 Referência do produto (consultas públicas em 15/12/2026)

- https://atlasbr.top/ — posicionamento, fluxos jurídicos, cursos, voz, planos e segurança anunciada.
- https://atlasbr.top/planos — funcionalidades, preços e limites anunciados.
- https://atlasbr.top/api — endpoints, cobrança e limitações documentadas.
- https://atlasbr.top/privacidade — política pública de tratamento de dados.
- https://atlasbr.top/windows — distribuição desktop anunciada.

As informações anteriores são uma descrição resumida da referência, não especificações copiadas nem garantia de funcionamento. Preços, recursos e políticas podem mudar. Não foram verificados sistemas autenticados nem código privado.

### 18.2 Documentação técnica de referência para implementação

Consultar a versão vigente de cada documentação antes de implementar; esta lista é um conjunto de referências técnicas, não comprovação de que todas foram auditadas neste trabalho.

- Next.js: https://nextjs.org/docs
- Axum: https://docs.rs/axum/ ; Tokio: https://tokio.rs/ ; SQLx: https://docs.rs/sqlx/
- FastAPI: https://fastapi.tiangolo.com/ ; Pydantic: https://docs.pydantic.dev/
- PostgreSQL: https://www.postgresql.org/docs/ ; pgvector: https://github.com/pgvector/pgvector
- OpenSearch: https://docs.opensearch.org/ ; Valkey: https://valkey.io/
- Temporal: https://docs.temporal.io/ ; OpenFGA: https://openfga.dev/docs
- LangGraph: https://docs.langchain.com/ ; LiteLLM: https://docs.litellm.ai/
- vLLM: https://docs.vllm.ai/ ; ONNX Runtime: https://onnxruntime.ai/
- Docling: https://docling-project.github.io/docling/ ; TipTap: https://tiptap.dev/docs ; Yjs: https://docs.yjs.dev/
- LiveKit: https://docs.livekit.io/ ; Tauri: https://v2.tauri.app/ ; React Native: https://reactnative.dev/
- OpenTofu: https://opentofu.org/docs/ ; OpenTelemetry: https://opentelemetry.io/docs/
- OpenAPI: https://spec.openapis.org/oas/latest.html ; RFC 9457: https://www.rfc-editor.org/rfc/rfc9457
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP GenAI Security: https://genai.owasp.org/
- NIST FIPS 203: https://csrc.nist.gov/pubs/fips/203/final
- NIST FIPS 204: https://csrc.nist.gov/pubs/fips/204/final
- NIST FIPS 205: https://csrc.nist.gov/pubs/fips/205/final
- Cloudflare PQC: https://developers.cloudflare.com/ssl/post-quantum-cryptography/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Legislação: https://www.planalto.gov.br/ ; LexML: https://www.lexml.gov.br/
- CNJ: https://www.cnj.jus.br/ ; ANPD: https://www.gov.br/anpd/ ; OAB: https://www.oab.org.br/

### 18.3 Bloqueios e decisões em aberto

- Confirmar se há autorização para usar a marca ATLAS; a proposta não concede direitos sobre a referência.
- Obter autorização/licenças de corpus, processos, cursos, modelos e mídias. Verificar normas vigentes do CNJ (inclusive regras de uso comercial de DataJud) e requisitos de LGPD/OAB.
- Escolher provedores e regiões mediante contratos, DPA, retenção, qualidade, preços e testes. Sem credenciais ou contratação neste documento.
- Definir tamanho de equipe, orçamento, carga-alvo, preços, limites, prazos e arquitetura de produção após discovery. Não há estimativa financeira confiável sem esses dados.
- Confirmar suporte pós-quântico real em cada trecho, biblioteca e fornecedor; auditoria independente e testes de interoperabilidade antes de alegações de segurança.
- Benchmark de modelos, embeddings, OCR, voz e documentos em português brasileiro; nenhum modelo foi medido nesta proposta.
- Validar escopo legal de acompanhamento de processos, assinatura eletrônica, tratamento de dados de menores, cobrança e integrações publicitárias.

## 19. Visão final

O produto deverá ser um workspace de inteligência artificial com identidade e infraestrutura compartilhadas, mas com especialização real em cada fluxo. Começar pela qualidade jurídica, pesquisa, documentos e segurança. Expandir somente quando os módulos anteriores forem úteis, auditáveis, sustentáveis e confiáveis.

A propriedade tecnológica mais importante será o motor de recuperação e verificação, o sistema de políticas e orquestração, o conhecimento autorizado e os fluxos de trabalho originais — não uma coleção de APIs de terceiros. Este projeto especifica a direção técnica e os critérios de implementação; não representa código desenvolvido, certificação, licença, auditoria ou promessa de desempenho.

## 20. Revisão 2.0 — experiência integrada e diferenciação técnica

> Adendo normativo de 15/12/2026. Preserva a especificação original; quando houver conflito de prioridade, prevalecem os gates de segurança, autorização, qualidade e custo deste adendo. As decisões novas são propostas, não implementações verificadas.

### 20.1 Produto orientado a projetos, não a ferramentas isoladas

O projeto torna-se a unidade central de trabalho. Conversas, arquivos, fontes, artefatos, tarefas, resultados de agentes e aprovações pertencem a um projeto, com permissões herdadas e exceções explícitas. Criar templates para caso jurídico, revisão contratual, pesquisa, software, campanha e estudo. Não duplicar dados ou memória ao alternar módulos. O chat é uma interface de comando, não o único modo de navegar.

- Home autenticada: retomar trabalho, projetos recentes, tarefas pendentes, atividade de jobs, limites de consumo e ações rápidas. Sem métricas inventadas ou notificações manipulativas.
- Workspace: navegação por projeto, canvas de artefatos editáveis, painel contextual de evidências e atividade. URLs persistentes e controle de acesso por recurso.
- Artefatos: documentos, tabelas, relatórios, código, diagramas, mídia e planos com versões, dependências, comentários, exportação e opção de comparar/reverter. Saída de IA cria rascunho; alteração de material aprovado exige revisão.
- Fluxos guiados com dados faltantes explícitos, prévia de custo e entrega final editável. Gerar apenas etapas relevantes, sem forçar conversa longa.
- Busca universal respeita autorização antes de recuperação, inclusive em títulos, sugestões e contagem de resultados. Cada resultado indica projeto, tipo e data.
- Integrações opt-in com Microsoft 365, Google Workspace, GitHub e calendário mediante OAuth de escopo mínimo; cada conexão possui regras de retenção, revogação e auditoria. Conectores de escrita são separados dos de leitura.

### 20.2 Landing page, aquisição e interface

Separar site público (conteúdo, demonstração, preços, documentação e transparência) do workspace autenticado (aplicação). Usar o posicionamento jurídico brasileiro como porta de entrada e apresentar outros produtos por jornadas próprias, não por uma lista interminável na home. Implementar páginas indexáveis por produto, templates e artigos originais revisados, sitemap, canonical, redirects, metadados, dados estruturados apenas quando correspondam ao conteúdo e Open Graph. Nunca indexar conversas, pesquisas, processos de clientes ou documentos privados.

A demonstração pública deve usar um corpus de exemplo explicitamente sintético ou autorizado, sem solicitar documentos confidenciais. Onboarding por objetivo (pesquisar, revisar, estudar, programar), com importação opcional, tour pulável e preço claro antes de ações pagas. Acessibilidade desde o protótipo: navegação por teclado, ordem de foco, estados anunciados, suporte a zoom e leitores de tela. Testar em iPhone, Android de entrada e desktop, inclusive rede móvel limitada.

Medir conclusão de primeira tarefa útil, tempo até resultado utilizável, abandono por etapa, erros e retorno voluntário. Não maximizar tempo de tela. Usar RUM com minimização de dados e consentimento quando necessário. Orçamento inicial proposto para rota pública: até 150 KiB de JS inicial comprimido (validar viabilidade); aplicação: orçamento por rota e dispositivo, com lazy-loading de editores, PDF, IDE e mídia. Não sacrificar acessibilidade para atingir números. Cache apenas de dados públicos ou explicitamente autorizados, sem cache compartilhado de respostas privadas.

### 20.3 Motor de execução e contexto de segunda geração

Separar plano, execução, estado e política. Cada job deve ter ID, tenant, versão, orçamento, prazo, capacidade requerida, estado e referências autorizadas. Estados: queued, running, awaiting_approval, succeeded, failed, cancelled, expired. Registrar eventos ordenados para retomar o streaming, sem armazenar raciocínio privado. Persistir checkpoints de tarefas e referências de artefatos, não cadeias de pensamento. Temporal é candidato para execução durável; efeitos externos usam idempotência e reconciliação, pois retry não garante exatamente uma execução externa.

Context engineering: montar contexto por necessidade, carregar ferramentas sob demanda, selecionar trechos autorizados e preservar proveniência. Resumos persistentes distinguem fatos confirmados, hipóteses, preferências e dados desatualizados. Revogar permissão invalida referências, índices e caches derivados conforme política. Evitar colocar todos os arquivos e todas as ferramentas no prompt.

Modelo de execução: rota direta para tarefas simples; workflow determinístico para cálculos e extrações; agente único com ferramentas limitadas quando necessário; paralelismo apenas para subtarefas independentes cujo ganho tenha sido medido. Cada rota usa orçamento máximo e critérios de parada. Não adotar votação de modelos como prova de veracidade. Aprovação humana para efeitos externos sensíveis, com prévia do destino, conteúdo e custo.

### 20.4 Grafo de evidências e revisão jurídica contínua

Acrescentar ao modelo de dados: `claims`, `evidence_links`, `verification_runs`, `artifact_dependencies`, `review_cells`, `review_cell_versions`, `evaluation_cases`, `source_change_events`, `connector_grants`, `approval_requests`, `job_events`. Cada entidade é escopada por organização e projeto quando aplicável. Índices e armazenamento derivados devem respeitar a mesma autorização.

Cada afirmação relevante de um relatório deve referenciar trecho de fonte, localização, versão, hash e data de consulta. Separar existência de citação, exatidão do trecho, pertinência jurídica e vigência. Status: verificada quanto à fonte, evidência insuficiente, divergente, desatualizada, revisão necessária. Nenhum status representa certeza jurídica absoluta. Se fonte mudar, marcar artefatos dependentes como potencialmente desatualizados sem sobrescrever conteúdo aprovado.

Revisão tabular avançada: colunas tipadas (texto, moeda, data, enum, trecho), agrupamento de contratos e aditivos, teste piloto em pequena amostra, execução incremental em novos documentos, bloqueio de células revisadas, comentário por célula, referência ao trecho e exportação XLSX. Separar ausência de informação, falha de extração e não aplicabilidade. Revisão humana obrigatória em resultados críticos.

Benchmarks: avaliar BM25, busca exata de referência, vetorial, híbrida, reranking e expansão de consulta em JUÁ e JurisTCU, sob condições de licença. Conjunto próprio separado e revisado por profissionais. Medir Recall@k, nDCG@k, precisão de citações, suporte semântico, vigência, abstention, custo e latência. Não usar o conjunto final para calibrar prompts. Comparar por área, tribunal, período e tipo de consulta. Usar resultados como gate, nunca como garantia de precisão em produção.

### 20.5 Plataforma de qualidade da IA

Versionar prompt, modelo, parâmetros, retriever, embeddings, ferramenta, política e benchmark. Manter matriz champion/challenger por tarefa. Novos modelos são testados offline e, quando autorizado, em amostras de tráfego sem efeitos externos, com política de dados respeitada; depois canary e rollback. Testes adversariais defensivos de isolamento, autorização, injeção de instruções e falhas de fornecedor. Telemetria GenAI OpenTelemetry com versão fixada e sem conteúdo sensível por padrão. Painel de qualidade por tarefa, não apenas média global.

Critérios propostos: zero citações inexistentes marcadas verificadas no corpus de release; zero acesso indevido nos testes negativos; regressões jurídicas críticas bloqueiam deploy; estabelecer thresholds de recuperação e resposta a partir de baseline validado por profissionais. Relatórios de qualidade devem indicar tamanho da amostra, versão e limitações. Não anunciar 100% de acerto.

### 20.6 Segurança e controles de segunda geração

Implementar plano de migração pós-quântica alinhado ao NIST IR 8547 final e CSWP 39 atualizado: inventário criptográfico vivo, classificação por duração de sigilo, matriz de suporte por trecho de rede e fornecedor, testes de interoperabilidade, plano de substituição de certificados e assinaturas, rotação/reencapsulamento de chaves quando aplicável e política de fallback observável. ML-KEM é estabelecimento de chaves, não substituto direto de AES. Não desenvolver primitivas próprias. Reutilizar bibliotecas auditadas, verificar versões e não declarar resistência integral antes de auditoria.

Criar gateway de execução de ferramentas independente do modelo: autorização determinística por recurso, escopo, ação, orçamento e aprovação; rede de saída restrita; credenciais temporárias de menor privilégio; isolamento de sandbox de código; auditoria mínima. Conteúdo externo nunca concede privilégios. Adicionar mecanismo de revogação de conectores, botão de cancelamento e limites de concorrência por tenant. Criar centro de privacidade com mapa de dados enviados a fornecedores, configurações de memória, retenção, exportação, exclusão e sessões.

### 20.7 Melhorias específicas por módulo

| Módulo | Diferencial 2.0 | Critério de aceite |
|---|---|---|
| Juris | Evidências por afirmação, atualização de fontes, revisão em massa | Abrir fonte e trecho a partir de uma célula; preservar revisão manual |
| Research | Plano revisável, escopo de fontes e relatório versionado | Retomar job interrompido; listar divergências e lacunas |
| Documentos | Sugestões com diff e aprovação por trecho | Exportar DOCX preservando estrutura de amostra; comparar versões |
| Dev | Alterações revisáveis, preview e testes em sandbox autorizado | Aprovar patch, executar teste e reverter versão sem expor segredos |
| Sites | Editor visual + código exportável e publicação autorizada | Exportar código e publicar apenas após confirmação; checar acessibilidade |
| Cyber | Inventário e remediação defensiva de ativos autorizados | Relatório com evidência, prioridade, responsável e rechecagem autorizada |
| Voice | Continuidade de contexto e transcrição opt-in | Cancelar áudio, retomar no chat, excluir gravação conforme política |
| Estúdio | Projetos versionados, ativos licenciados e exportação | Reproduzir edição, manter origem de ativos e exportar formato escolhido |
| Academy | Diagnóstico, recuperação ativa e feedback por objetivo | Avaliação pré/pós, trilha adaptada, acessibilidade e revisão de questões |
| Negócios | CRM + fluxos aprovados e histórico de decisões | Testar automação sem efeitos externos antes de ativar |
| API | Eventos versionados, SDKs e observabilidade de consumo | Repetir webhook sem duplicar efeito; revogar chave e verificar escopo |
| Admin | Gestão de operação, qualidade, custo e incidentes | Rollback de feature, reconciliação de ledger, auditoria sem conteúdo sensível |

### 20.8 Backlog incremental priorizado

| ID | Entrega | Dependência | Prioridade |
|---|---|---|---|
| V2-01 | Modelo de projetos, artefatos, ACL e navegação | Identidade/DB | P0 |
| V2-02 | Home, landing, onboarding e telemetria de desempenho | Design system | P0 |
| V2-03 | Contrato de jobs, eventos e cancelamento | Gateway/DB | P0 |
| V2-04 | Gateway de ferramentas e políticas independentes | Identidade | P0 |
| V2-05 | Grafo de evidências e versão de fontes | Licenças/ingestão | P0 |
| V2-06 | Benchmark retrieval e baseline jurídico | Corpus autorizado | P0 |
| V2-07 | Registro de avaliações e gates de release | V2-06 | P0 |
| V2-08 | Inventário PQC e matriz de interoperabilidade | Infraestrutura | P0 |
| V2-09 | Editor com diff, revisão e exportação | V2-01/05 | P1 |
| V2-10 | Revisão tabular incremental | V2-05/09 | P1 |
| V2-11 | Centro de privacidade e conectores | V2-04/08 | P1 |
| V2-12 | Templates reutilizáveis e automação de projetos | V2-03/04 | P1 |
| V2-13 | Melhorias específicas nos demais módulos | Core validado | P2 |

Não iniciar todos os módulos em paralelo sem equipe e orçamento definidos. A primeira fatia vertical funcional é cadastro → projeto → documento autorizado → pesquisa → evidências → revisão → exportação. Medir qualidade, custo e desempenho antes da expansão.

### 20.9 Referências novas consultadas

- https://atlasbr.top/ — homepage pública revisitada em 15/12/2026; rotas /planos e /api não foram recuperadas nesta nova consulta, portanto os detalhes anteriores não foram reconfirmados.
- https://www.harvey.ai/blog/more-powerful-review-tables — revisão incremental, teste piloto, preservação de revisão humana.
- https://legora.com/product/editor — edição integrada a pesquisa e revisão.
- https://www.anthropic.com/research/effective-context-engineering-for-ai-agents — engenharia de contexto.
- https://docs.temporal.io/durable-execution — execução durável.
- https://link.springer.com/article/10.1007/s10579-026-09977-x — JUÁ, benchmark de recuperação jurídica brasileira.
- https://link.springer.com/article/10.1007/s10579-025-09881-w — JurisTCU.
- https://aclanthology.org/2026.propor-2.9/ — pipeline de verificação de citações no português jurídico brasileiro.
- https://law.stanford.edu/publications/hallucination-free-assessing-the-reliability-of-leading-ai-legal-research-tools/ — avaliação de confiabilidade de IA jurídica.
- https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html — segurança de agentes.
- https://csrc.nist.gov/pubs/ir/8547/final — transição para criptografia pós-quântica, publicação final de 27/10/2026.
- https://csrc.nist.gov/pubs/cswp/39/upd1/considerations-for-achieving-crypto-agility/final — agilidade criptográfica.
- https://web.dev/articles/vitals — métricas de experiência web.
- https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/ — convenções de observabilidade GenAI.

A revisão não inclui auditoria de código, testes autenticados, medição real de desempenho, aprovação de licenças ou implementação. A titularidade da marca e a autorização de conteúdo continuam pendentes.

## 21. Revisão 3.0 — identidade visual, UX e engenharia de interface

> Adendo de 15/12/2026. Preserva o escopo e a segurança das revisões anteriores. Define uma direção visual proposta, não um redesign implementado. A marca ATLAS é referência de trabalho; uso comercial depende de titularidade/autorização. Nenhum ativo, texto comercial ou código de terceiros deve ser copiado.

### 21.1 Diagnóstico e princípios

A homepage pública consultada apresenta Juris como produto principal, demonstrações ilustrativas, peças, contratos, processos, OAB, Voice, preços e fontes. Produtos digitais aparecem também na comparação comercial. Não foi possível auditar a interface autenticada, inspecionar visualmente o site completo ou medir sua experiência real. Não inferir defeitos de CSS ou desempenho a partir da extração textual.

Princípios: clareza antes de decoração; identidade própria antes de imitação; conteúdo antes de cartões; informação densa apenas quando necessária; navegação previsível; IA com resultados editáveis e rastreáveis; privacidade visível sem promessas absolutas; animação funcional, nunca necessária para compreender conteúdo. Manter a especialização jurídica como entrada comercial, com páginas próprias para outras áreas, sem diluir o posicionamento.

### 21.2 Identidade visual e tokens

Direção proposta: premium editorial/tecnológica, superfícies opacas, tipografia precisa, linhas finas e contraste. Marca original com símbolo geométrico simples, legível em 16 px e em impressão monocromática. Sem copiar marcas concorrentes. Criar variantes horizontal, vertical, símbolo, favicon, máscara PWA e assinatura institucional. Não usar imagens de banco genéricas, fundos de robôs, excesso de bento grids, gradientes fluorescentes ou glassmorphism em todo o app.

| Token semântico | Dark | Light | Uso |
|---|---|---|---|
| canvas | #0C0D0F | #F5F5F3 | fundo geral |
| surface | #17191D | #FFFFFF | painéis e documentos |
| surface-raised | #202329 | #EDEEF0 | menus e hover |
| border-subtle | #2A2D33 | #D9DCE1 | divisão decorativa |
| border-interactive | #747982 | #767B84 | contorno funcional quando necessário |
| text-primary | #F5F5F3 | #14161A | títulos e leitura |
| text-secondary | #A5A7AC | #50545C | texto secundário |
| accent | #93B9FF | #2457B5 | links, seleção e foco |
| on-accent | #0C0D0F | #FFFFFF | texto sobre ação preenchida |
| positive | #83D3AA | #17643A | sucesso |
| caution | #F1CC82 | #81530C | revisão e atenção |
| critical | #FFA2AA | #A32232 | falha ou ação destrutiva |

Valores candidatos: medir contraste para combinações reais, estados hover, seleção, foco, campos e gráficos. Não confiar em cor isolada. Usar labels/ícones e nomes acessíveis. Tokens semânticos separados dos primitivos; armazenar em JSON/CSS custom properties, compartilhar com Figma e aplicações. Sem hex arbitrário em componentes; exceções para conteúdo e gráficos documentadas.

Tipografia: Geist Sans para interface, Geist Mono para código e identificadores. Considerar serifada editorial apenas em materiais públicos, nunca como requisito de leitura jurídica. Fontes locais com licenças verificadas, WOFF2 e fallback de métricas próximas; português com acentos. Escala: 12/16 metadata, 14/20 interface, 16/24 leitura, 20/28 títulos menores, 28/36 página, 40–72 hero responsivo com clamp. Largura de leitura de 65–80 caracteres. Números tabulares em valores/tempos. Grid 4/8 px; raios 6/10/14; sombras discretas apenas para superfícies sobrepostas. Ícones Lucide 16/20/24, traço consistente, labels nas ações ambíguas.

### 21.3 Site público e aquisição

Mapa: /, /juris, /research, /dev, /sites, /cyber, /academy, /voice, /studio, /negocios, /precos, /seguranca, /privacidade, /docs, /status, /sobre, /ajuda. Rotas antigas recebem redirecionamentos somente se houver equivalência. Cada página tem benefício claro, demonstração específica, fluxo de uso, limites, preço aplicável, FAQ e CTA. Sem depoimentos, logos de clientes, métricas ou selos inventados.

Home: header compacto com menu Produtos, Soluções, Preços, Segurança, Entrar e CTA; hero com headline editorial original e uma demonstração do workspace; seletor de jornada jurídica, estudo, tecnologia e empresa; três fluxos principais demonstrados com dados sintéticos; seção de evidências verificáveis; segurança com limites reais; planos transparentes; rodapé com documentação, acessibilidade, status e termos. Exemplo de headline proposta: 'Inteligência para transformar trabalho.' Subtítulo jurídico orientado a pesquisa, revisão e criação com fontes. Hero não bloqueia LCP por vídeo/3D. Demonstração acessível a teclado, pausável, sem formulário de dados pessoais. Não confundir animação demonstrativa com processamento real. CTA principal 'Experimentar grátis' somente se houver oferta real; alternativa 'Ver demonstração'.

Marketing com ilustrações próprias: abstração geométrica de documentos e relações, capturas autorizadas do produto real, vídeo opcional com legendas e poster leve. Evitar autoplay sonoro, scroll hijacking e carrossel obrigatório. Preços de catálogo único, diferenças de plano, consumo, validade de créditos, cancelamento e custos adicionais antes da compra.

### 21.4 Aplicação autenticada: estrutura e navegação

Desktop: rail opcional de 56–64 px, sidebar 240–280 px redimensionável, área central fluida e inspetor contextual 320–400 px recolhível. Não forçar três colunas em telas menores. Topbar de 48–56 px com breadcrumbs, estado do projeto, busca e ações contextuais. Layout máximo não limita IDE/documentos; texto conversacional usa largura confortável. Sidebar agrupada em Trabalho (início, conversas, projetos, documentos, pesquisa, tarefas), Ferramentas (módulos disponíveis), Administração (organização, consumo, configurações). Favoritos e recentes por usuário. Deep links, histórico de navegador, persistência de layout não sensível.

Mobile: navegação inferior com Início, Projetos, Criar, Atividade e Mais; painéis auxiliares em páginas/sheets acessíveis, sem comprimir desktop. Compositor respeita teclado virtual, safe-area e área de visualização dinâmica. Gestos possuem alternativa por botão. Ações primárias alcançáveis com uma mão, alvo preferencial 44 px. Testar 320, 390, 768, 1024, 1440 e 1920 CSS px, zoom 200/400% conforme cenário, landscape, fonte aumentada, teclado, leitores de tela e baixa conectividade. Não ocultar funcionalidades essenciais no mobile; fluxos complexos têm modo focado.

Command palette Ctrl/Cmd+K com busca autorizada, navegação, ações, histórico local permitido e atalhos personalizáveis; evitar conflitos com navegador/assistive tech. Atalhos descobríveis. Central de atividades reúne jobs, falhas, aprovações e notificações; controlar frequência e preferências. Suporte contextual e feedback voluntário, sem mecanismos de dependência.

### 21.5 Telas e fluxos obrigatórios

| Tela | Layout e interação principal | Critério de aceitação |
|---|---|---|
| Home autenticada | continuar projeto, criação rápida, tarefas reais | abrir último projeto em um clique |
| Chat | compositor expandível, anexos, modos, artefatos | cancelar e retomar streaming sem perder conteúdo confirmado |
| Pesquisa | plano, fontes, resultado, status e inspetor | abrir trecho original e ver limitações |
| Juris | documento central + evidências + revisão | distinguir fonte validada de interpretação |
| Contratos | tabela virtualizada + documento lado a lado | editar célula, filtrar e abrir trecho correspondente |
| Documentos | árvore, editor, comentários, versões | comparar, reverter com confirmação e exportar |
| Dev | arquivos, editor, terminal isolado, diff, preview | testes, revisão de alterações, publicação autorizada |
| Sites | canvas responsivo, árvore e propriedades | prévia desktop/mobile, exportação do código |
| Cyber | inventário autorizado, riscos, remediação | permissão e escopo claros; nenhuma análise não autorizada |
| Voice | transcrição, controles, estados de conexão | microfone visível, encerrar, consentimento e fallback texto |
| Estúdio | biblioteca, canvas, controles e versões | desfazer/refazer, exportar e indicar origem de conteúdo |
| Academy/OAB | trilha, aula, exercício e revisão espaçada | acompanhar conhecimento, sem ranking compulsivo |
| Negócios | CRM, tabela/kanban, relatórios | aprovar ações externas e custos antes da execução |
| API | chaves, escopos, docs e consumo | revogação clara, segredo não reexibido |
| Configurações | conta, segurança, memória, privacidade e cobrança | exclusão/exportação, revogação de acesso e cancelamento acessíveis |
| Admin | alertas, qualidade, operações, incidentes | acesso segregado, trilha de auditoria, sem acesso indiscriminado a conteúdo |

Estados obrigatórios por tela: carregamento com dimensões estáveis, vazio com próximo passo, offline, erro recuperável, permissão negada, limite de plano, processamento parcial, sucesso, cancelado e dados desatualizados. Sem botões decorativos sem ação. Empty states reais, mensagens de erro em português, retry seguro e preservação de rascunho. Estados de ações destrutivas exigem confirmação proporcional e opção de desfazer quando viável.

### 21.6 UX de IA e confiança

Compositor único: texto, anexos, ferramentas, voz e modo automático; recursos avançados progressivamente revelados. Mostrar estimativa de custo para jobs pagos/longos, permissão para conectores e quais fontes serão consultadas. Não simular raciocínio interno: mostrar etapas externas observáveis, progresso indeterminado quando não houver medida, duração real, fontes encontradas e status. Resposta pode virar documento, tabela, relatório, código ou tarefa com versão e aprovação. Ações de copiar, editar, refazer, comparar e exportar não sobrescrevem versões aprovadas silenciosamente.

Inspetor de evidências: citações inline clicáveis, trecho da fonte, URL, tribunal/data/versão quando aplicável, correspondência exata ou interpretativa e status 'verificado', 'não confirmado', 'divergente' ou 'desatualizado'. Não usar score inventado. Permitir revisão humana e sinalizar dependências quando fonte mudar. Resultados jurídicos são apoio profissional, não decisão automática. Para arquivos confidenciais, indicar destino de processamento e oferecer alternativas compatíveis; UI não altera regras de autorização do backend.

### 21.7 Motion e microinterações

CSS para hover/focus e transições simples; Motion para painéis, mudanças de layout e menus; View Transition API com detecção de suporte e fallback, sem depender de comportamento experimental. Duração candidata 100–160 ms feedback, 180–240 ms painel, 240–320 ms mudança de contexto. Usar transform/opacity preferencialmente; medir custo, evitar blur e sombras animadas grandes. Respeitar prefers-reduced-motion e oferecer preferência interna. Sem parallax obrigatório, vídeo invasivo, cursor customizado que impede interação ou animações que atrasam tarefa. Não prometer 120 fps universais; medir fluidez em aparelhos reais. Skeleton reservado e sem pulso em modo reduzido.

### 21.8 Engenharia do frontend e design system

Preservar Next.js/React/TypeScript. Tailwind para utilitários e tokens CSS; Radix como base de primitivas acessíveis, não uma aparência pronta. React Aria pode ser avaliado para widgets complexos onde houver lacuna; evitar duplicar primitivas. Storybook como catálogo de componentes, estados e documentação. TanStack Query para estado remoto interativo; Zustand apenas para estado efêmero de UI compartilhado; servidor é autoridade de dados e autorização. TanStack Table/Virtual para grandes tabelas, avaliando navegação assistiva e exportação; TipTap/ProseMirror e Yjs para editor; Monaco carregado sob demanda; Apache ECharts somente para dados reais e com alternativa textual/tabular. CSS Grid, container queries e layouts responsivos; SVG para ilustrações originais. Carregar WebGL/WebGPU somente quando o fluxo de criação ou processamento justificar e com fallback. Usar semantic HTML, semântico ARIA quando necessário, e DOM acessível.

Pacotes: packages/design-tokens (temas), packages/ui (primitivas), packages/product-ui (componentes de domínio), apps/web (rotas), apps/storybook (catálogo) ou storybook dentro do pacote UI. Documentar API, variantes, foco, teclado, estados, RTL quando pertinente e i18n. Não incluir segredos ou dados de clientes nos fixtures. Componentes: Button, Input, Dialog, Sheet, Menu, Tabs, Combobox, Tooltip, Table, Tree, ResizablePanel, Composer, Message, Citation, EvidenceInspector, Artifact, JobStatus, Upload, DiffViewer, ConsentDialog, ErrorBoundary, EmptyState, PricingTable, UsageMeter.

### 21.9 Qualidade visual, performance e acessibilidade

Metas: LCP p75 <=1,5s, INP p75 <=100ms, CLS p75 <=0,05 (ambiciosas, não resultados); medir por rota, dispositivo e rede, separando dados laboratoriais de RUM. Orçamento inicial público JS comprimido <=150 KiB como hipótese sujeita a medição; lazy-load editor, PDF, IDE, gráficos e mídia. Imagens responsivas AVIF/WebP, dimensões explícitas, prioridade só para LCP, CDN apenas conteúdo público. Não fazer cache público de informações privadas. Virtualização, workers para cálculos pesados, streaming incremental e cancelamento. Medir também tempo até primeira tarefa útil, tempo de abertura de projeto, latência de primeira resposta de IA por modo, retomada de job, consumo de memória e erros.

WCAG 2.2 AA: contraste texto 4,5:1 normal e 3:1 grande conforme critérios; controles e foco conforme critérios de contraste não textual; foco visível e não encoberto; alvos de interação 24 CSS px mínimos com exceções normativas, preferir 44 px em toque; teclado, landmarks, skip link, labels, mensagens anunciadas, zoom/reflow, reduced motion, legendas e alternativas a gestos/arrastar. Testar axe-core e Storybook, mais testes manuais NVDA/VoiceOver/TalkBack e teclado. Ferramentas automáticas não certificam conformidade integral.

Pipeline: Storybook estados, testes de interação, snapshots visuais em tema claro/escuro e tamanhos definidos, Playwright E2E com fixtures sintéticos, testes de acessibilidade, Lighthouse CI, RUM com minimização, revisão de design humana e feature flags. Não aprovar alterações visuais automaticamente sem inspecionar diff. Testes de navegação e isolamento incluem busca, nomes de projetos, previews, notificações, histórico e deep links; interface não substitui validação de servidor. Segurança pós-quântica e todos os gates anteriores continuam obrigatórios conforme matriz de compatibilidade.

### 21.10 Sequência de implementação do redesign

| ID | Entrega | Aceitação |
|---|---|---|
| UX-01 | Inventário de jornadas e sitemap | rotas, permissões, tarefas e estados documentados |
| UX-02 | Identidade, tokens, tipografia e ícones | temas contrastados, marca autorizada/original |
| UX-03 | Primitivas e Storybook | teclado, foco, estados e testes |
| UX-04 | Landing e páginas de produto | responsividade, conteúdo real, demonstração identificada |
| UX-05 | Shell autenticado e busca | deep links, ACL e layouts responsivos |
| UX-06 | Chat, jobs, evidências e artefatos | fluxo funcional ponta a ponta |
| UX-07 | Juris, contratos e documentos | edição, revisão e exportação real |
| UX-08 | Demais módulos | consistência e funcionalidades reais por fase |
| UX-09 | Mobile, acessibilidade e performance | testes reais e relatório de gaps |
| UX-10 | Regressão visual e piloto | métricas, feedback e rollback |

Prototipar as jornadas públicas e autenticadas antes de implementar todas as telas. Validar com usuários representativos (advogados, estudantes, equipes), com consentimento e dados sintéticos. Priorizar sucesso de tarefa, tempo, erros, compreensão das fontes e satisfação voluntária, não tempo de tela. Evitar ampliar escopo antes de validar a fatia vertical do produto principal. Nenhuma tela deve ser apresentada como funcional se for apenas mockup.

### 21.11 Fontes consultadas nesta revisão

- https://atlasbr.top/ — homepage pública, conteúdo consultado em 15/12/2026.
- https://linear.app/changelog/2026-03-12-ui-refresh — clareza e consistência visual.
- https://vercel.com/geist/introduction — sistema visual e cores.
- https://vercel.com/geist/typography — escala e tipografia.
- https://www.raycast.com/core-features/ai — workspace e comandos.
- https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them — artefatos editáveis.
- https://www.harvey.ai/platform/vault — revisão tabular e organização de documentos.
- https://www.harvey.ai/platform/spaces — espaços de trabalho governados.
- https://www.w3.org/TR/WCAG22/ — requisitos de acessibilidade.
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API — transições nativas com fallback.
- https://motion.dev/docs/react-accessibility — animações acessíveis.
- https://storybook.js.org/docs/writing-tests — testes de componentes.
- https://web.dev/articles/top-cwv — otimizações de Core Web Vitals.

Limitações: esta revisão é especificação, não código implementado, design em Figma, auditoria visual autenticada, teste de usabilidade, benchmark ou certificação. As referências inspiram princípios, não autorizam cópia. Paleta, textos e dimensões são propostas que exigem validação antes de produção.
