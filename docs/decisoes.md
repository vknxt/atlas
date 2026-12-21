# Decisões iniciais

## ADR-001 · Escopo local

Uma aplicação Next.js, React e TypeScript no workspace apps/web. Interface pública em /, demonstração em memória e área privada no mesmo endereço após autenticação. GET /api retorna o espaço da sessão. POST /api trata cadastro, entrada, saída, projeto, importação e revisão. A migração inicial em app/store.ts cria as tabelas e marca user_version 1. Banco SQLite do Node para um processo local com Docker desligado. O primeiro fluxo dispensa serviços externos pagos. Custos de infraestrutura em produção ainda não estimados.

## ADR-002 · Identidade e isolamento

Uma organização pessoal por usuário. A API determina a organização pela sessão, verifica o projeto no servidor e serializa alterações em transações. O teste negativo cobre leitura e alteração cruzadas. A versão da nota previne sobrescrita concorrente. Eventos de projeto, importação e salvamento registram ação, recurso, organização e hora. A sessão é opaca e expira em 24 horas. E-mail, documentos e revisões são privados, mas legíveis por quem tiver acesso ao banco. Todos os textos são enviados ao navegador da própria conta, sem paginação.

Antes de um piloto, implementar IdP, recuperação, revogação, papéis, PostgreSQL com RLS e testes de políticas, limites distribuídos, exclusão e retenção, gestão externa de chaves, backups automatizados e restauração periódica. Revisar origem e HTTPS atrás de proxy. Impedir importação de arquivos maliciosos com quarentena, isolamento de parser e limites de recursos. O parser atual roda no navegador e pode travar com arquivos complexos. Não expor a instância à rede.

## ADR-003 · IA

Nenhum provedor habilitado. A pesquisa é determinística. Antes de enviar conteúdo a terceiros, definir base de uso, retenção, consentimento, contrato, orçamento e avaliação de precisão. Chat, streaming, cobrança e ferramentas são etapas futuras.

## ADR-004 · Criptografia

Senhas derivadas com scrypt e sal aleatório. Tokens de sessão aleatórios de 32 bytes, persistidos como SHA-256. O servidor padrão usa TLS 1.3 com X25519MLKEM768. O SQLite usa ChaCha20-Poly1305 e derivação a partir de ML-KEM-768. Consulte o [inventário, limites e procedimentos de recuperação](seguranca.md).

## ADR-005 · Fontes

Apenas conteúdo autorizado pelo usuário, confirmado no formulário. Sem corpus de terceiros. Cada importação recebe novo identificador. O sistema guarda o texto confirmado, sem preservar o arquivo binário ou garantir autenticidade. Próximas etapas incluem proveniência com hash, versões, OCR, licenças, benchmark em português e avaliação humana das citações. Aprovação de marca, responsáveis e entrevistas de descoberta seguem pendentes.

## Ferramentas

O npm resolveu ESLint 9.39.5 por compatibilidade com eslint-plugin-import. Essa versão está fora de suporte. Migrar o lint para uma versão mantida e validar os plugins antes de produção.
