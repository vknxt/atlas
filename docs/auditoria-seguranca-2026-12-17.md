# Revisão de segurança do Atlas

17 de dezembro de 2026 · [atlas.rede.wine](https://atlas.rede.wine)

## Escopo

Revisão defensiva do código da aplicação, políticas do navegador, autenticação, sessões, isolamento entre contas, documentos, chat, MCP, dependências, pacote de publicação e configurações disponíveis na Hostinger. Os testes com autenticação, alteração e exclusão de dados usaram bancos temporários e contas fictícias. As verificações públicas usaram a navegação normal do site. A revisão usou o [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) como referência parcial.

## Correções e evidências

| Área | Mudança aplicada | Como foi verificada |
| --- | --- | --- |
| Scripts | Removida a autorização geral para scripts embutidos. O servidor gera um nonce aleatório para cada documento HTML. | Chromium verificou os cabeçalhos, a troca do nonce entre visitas e a ausência de violações durante a navegação. |
| Senhas | Novos cadastros exigem 15 caracteres e rejeitam alguns padrões previsíveis. O login antigo foi preservado. | Testes de cadastro, contagem Unicode e migração de conta antiga. |
| Limites | As janelas de acesso, segurança e chat passam a ser compartilhadas por processos que usam o mesmo banco. | Duas conexões, reabertura do banco e expiração após um minuto. |
| Sessões | Uma aba visível verifica a revogação remota a cada minuto. Uma solicitação de gravação verifica a sessão no servidor. | Dois contextos independentes do Chromium e relógio simulado. O banco recusa a sessão revogada. |
| Dados recebidos | Conta, chat e MCP contam os bytes recebidos e rejeitam formatos inválidos. O limite de documentos passou a incluir 500 arquivos por conta, preservando os existentes. | Testes de UTF-8, tamanho e formato. Teste de importação, busca e exportação de documento. |
| Integração contínua | O fluxo de verificação usa permissão de leitura, não mantém credenciais do checkout e executa auditoria de dependências e teste de segurança da conta. | Revisão do arquivo de automação. Os comandos de aplicação foram executados localmente. |

## Verificações adicionais

- A Hostinger concluiu a publicação. No domínio público, as dez páginas e uma nova visita à inicial passaram na verificação de CSP, sem reutilização de nonce. A abertura do painel de segurança para visitantes mostrou o login em 320, 390 e 1.440 px. A página inicial e a consulta anônima de sessão responderam com HTTP 200 e cache privado desativado. O redirecionamento de rede.wine retornou HTTP 301 para o Atlas.
- Os 21 testes automatizados passaram. As suítes de navegador cobriram segundo fator, códigos de recuperação, isolamento de contas, chat com provedor simulado, edição, exportação, exclusão e navegação. O layout foi conferido em 11 tamanhos.
- A Hostinger informou certificado ativo, renovação automática, redirecionamento HTTPS habilitado e nenhum arquivo com detecção ativa no domínio. A verificação de pacotes Node.js da hospedagem e as auditorias npm do projeto e do pacote também não apontaram vulnerabilidades conhecidas durante a revisão.
- A inspeção de nomes do pacote não encontrou arquivos de ambiente, banco ou chaves. Uma busca local por assinaturas comuns de credenciais no código não encontrou correspondências. A checagem não cobre o histórico de versões.
- O teste HTTPS híbrido é local. O certificado público e a negociação TLS externa ficam na borda da Hostinger.

## Limites e prioridades restantes

1. Antes de usar documentos confidenciais, validar a restauração de um backup de produção em ambiente isolado, com o banco e as chaves sob controles separados. A revisão usou cópias sintéticas.
2. A sessão tem validade absoluta de até 24 horas. O site ainda não impõe bloqueio por inatividade. Uma política de bloqueio deve considerar o risco de perda de edições locais. Uma sessão revogada pode deixar conteúdo visível até a próxima verificação bem-sucedida. Abas suspensas dependem do retorno à tela.
3. O cadastro ainda não confirma a titularidade do e-mail. A mensagem de cadastro duplicado revela que o endereço já está registrado. A recuperação do segundo fator depende dos códigos guardados pelo usuário. A validação de padrões de senha não equivale a uma lista abrangente de senhas vazadas.
4. A geração de HTML por requisição aumenta o trabalho do servidor. Verificar métricas reais de latência e capacidade. As folhas de estilo ainda permitem CSS embutido.
5. Não houve teste de intrusão, carga, restauração de dados reais, auditoria de contas administrativas, infraestrutura interna da hospedagem ou serviços externos de IA e pagamento. Esta revisão não certifica conformidade nem garante ausência de falhas.

## Referências

A regra para novos cadastros segue a orientação de comprimento do [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html). As mudanças nas APIs e sessões foram orientadas pelas recomendações da OWASP para [autenticação](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [gestão de sessões](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) e [segurança REST](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html). O [guia de CSP do Next.js](https://nextjs.org/docs/app/guides/content-security-policy) descreve o custo de gerar um nonce a cada requisição.
