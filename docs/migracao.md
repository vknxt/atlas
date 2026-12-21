# Preparação da nova versão do Atlas

A nova interface está no projeto separado. Nenhum domínio, hospedagem ou dado do ambiente anterior foi alterado. O visual usa a marca Atlas e uma ilustração original gerada para esta página.

## Código e integração

- A interface pública fica em `apps/web/app/landing.tsx`, `sections.tsx` e `landing.css`. As páginas de início, recursos, Academy, planos e ajuda têm rotas separadas e compartilham `application.tsx`. Esse arquivo também contém o editor. As ferramentas ficam em `toolkit.tsx`. O campo de perguntas, o chat e o histórico ficam em `portal.tsx` e `portal.css`.
- Confira os links externos antes de substituir o domínio. Cursos, recursos comerciais e atendimento usam destinos da plataforma atual. A contratação de planos, a API pública comercial, o instalador, as consultas por CNJ/OAB e a integração completa de voz ainda dependem de serviços externos. A página de recursos reproduz um exemplo fixo pela síntese de voz do navegador. O simulado não cria um histórico na conta.
- A rota apps/web/app/api/chat/route.ts lê ATLAS_AI_ENDPOINT, ATLAS_AI_MODEL e ATLAS_AI_KEY no servidor. Sem uma dessas variáveis, não chama o provedor. GET informa apenas o domínio configurado. POST exige sessão, confirmação do domínio, origem correspondente e limite de seis requisições por minuto por organização em cada processo.
- Ao confirmar, a conversa envia ao provedor até oito mensagens anteriores mais a pergunta atual e os trechos associados. A seleção em conversation.ts usa coincidência de palavras em até cinco blocos de 1.200 caracteres por anexo. Um trecho pode ser incompleto ou irrelevante. Não há busca de legislação ou consulta judicial. Arquivos digitalizados sem texto precisam de OCR.
- O editor lê anexos sem provedor. O servidor armazena o texto importado nos projetos e, no histórico do chat, as perguntas, respostas e trechos usados. A versão 2 do esquema SQLite acrescenta a tabela de conversas. O limite por organização é de 60 conversas e aproximadamente dois milhões de caracteres. Cada conversa admite 80 mensagens. O botão de exclusão remove a conversa do histórico.
- O teste de integração usa exclusivamente uma instância com serviço sintético e banco descartável. Não valida a precisão de um modelo nem o contrato real de um provedor.

## Antes da troca de site

1. Validar a integração com o provedor escolhido em homologação usando material não sensível. Verificar custos, tratamento de dados, políticas de retenção, streaming e cancelamento.
2. Definir o banco e a autenticação de produção, a recuperação de conta e o mecanismo de sessão. Antes da migração, mapear os identificadores, permissões e formatos de exportação da versão anterior em ambiente autorizado. Os bancos ainda não estão ligados.
3. Conferir URLs públicas, redirecionamentos, metadados e acessibilidade. Implementar ou manter rotas legadas para as funcionalidades efetivamente em uso, incluindo planos, pagamentos, cursos e consultas. Não substituir uma assinatura real por um cadastro novo.
4. Validar um backup restaurável, ensaiar a migração, comparar contagens e permissões, verificar os links e testar o retorno à versão anterior antes de autorizar qualquer alteração no domínio.
