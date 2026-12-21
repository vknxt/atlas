# Segurança do Atlas local

## Transporte e compatibilidade

O servidor de `npm start` atende em `https://127.0.0.1:3443`. Todas as páginas, arquivos e APIs desse servidor exigem TLS 1.3 com [X25519MLKEM768 no OpenSSL](https://docs.openssl.org/3.5/man3/SSL_CTX_set1_curves/). A negociação combina X25519 e ML-KEM-768. Clientes sem o grupo híbrido falham na conexão. A assinatura do certificado de teste é ECDSA. Não há assinatura pós-quântica nem criptografia de ponta a ponta entre usuários.

Use Node 26.15.0 ou Node 24 atualizado com suporte a ML-KEM e ao grupo híbrido. Instale com `npm ci --ignore-scripts` e rode `node worker.mjs` para preparar o PDF. Isso usa os módulos nativos pré-compilados. O servidor lê `apps/web/.env.local`. Configure `ATLAS_PUBLIC_ORIGIN` com a origem HTTPS exata se mudar o endereço. Configure os caminhos absolutos de `ATLAS_TLS_CERT` e `ATLAS_TLS_KEY` para uma cadeia PEM e uma chave PEM que correspondam ao endereço. Por padrão o servidor procura `cert.pem` e `key.pem` em `~/.atlas/tls`. Nunca coloque segredos em variáveis NEXT_PUBLIC ou no repositório.

Em uma máquina de desenvolvimento nova, use um certificado de uma autoridade de desenvolvimento confiável com o IP 127.0.0.1 no SAN. Para testes automatizados isolados, o comando abaixo gera um certificado autoassinado temporário. Execute somente em um diretório privado **vazio** fora do projeto. Ele não instala confiança no sistema. Evite entrar na conta em uma conexão com aviso de certificado.

```sh
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" -addext "basicConstraints=critical,CA:FALSE" -keyout key.pem -out cert.pem
```

Depois da migração, execute `npm run build`, `npm run test:https` e `npm start`. O teste usa um banco temporário e uma instância de Chromium isolada com a chave pública específica do certificado local. Para confirmar o grupo e validar o certificado de teste com o servidor ativo, rode no diretório dos certificados

```sh
openssl s_client -connect 127.0.0.1:3443 -tls1_3 -groups X25519MLKEM768 -brief -verify_ip 127.0.0.1 -CAfile cert.pem -verify_return_error
```

O modo de desenvolvimento `npm run dev` continua em HTTP de loopback na porta 3129. Use dados fictícios e deixe ATLAS_PUBLIC_ORIGIN sem configuração nesse modo. Não exponha esse serviço. O servidor HTTPS usa um cookie de sessão separado com prefixo __Host-, Secure, HttpOnly e SameSite Strict. É preciso entrar outra vez ao mudar do HTTP para o HTTPS. A API verifica origem, porta, tipo de conteúdo e limites. O limite de quatro operações simultâneas de autenticação e segurança vale por processo. O [scrypt](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) usa N=32768, r=8 e p=3. O primeiro login válido atualiza hashes antigos.

Novos cadastros exigem pelo menos 15 caracteres e rejeitam alguns padrões previsíveis. O acesso de contas antigas continua aceitando a senha original. A regra vale apenas para a criação de contas.

## Troca de sessão e limites de leitura

Cada aba mantém em memória um marcador da sessão que carregou. A API devolve esse marcador em `X-Atlas-Session` e exige correspondência com o cookie nas gravações autenticadas e no chat. O marcador é um hash com separação de domínio, distinto do identificador no banco. O servidor continua validando o cookie HttpOnly, a origem e as permissões. Ao publicar esta versão, abas com código antigo precisam ser recarregadas antes de salvar.

Ao trocar de sessão, as abas recebem um aviso por BroadcastChannel sem dados da conta. A verificação em `/api?view=session` também ocorre ao retornar à aba, ao restaurar a página ou a cada minuto em abas visíveis com sessão. A verificação não estende a duração da sessão. Falhas de rede temporárias preservam o trabalho em memória. Uma sessão diferente ou expirada limpa a tela e pode descartar edições ainda não salvas.

A importação de PDF, TXT e Markdown interrompe a extração acima de 500 mil caracteres. O cliente limita os arquivos a 10 MB e PDFs a 200 páginas. O servidor impõe os limites do texto armazenado independentemente do navegador. O chat interrompe a leitura do provedor acima de 2 MiB por fluxo, 131.072 caracteres por linha, ou 16 mil caracteres de resposta.

## Política de conteúdo no navegador

Na compilação de produção, o proxy gera 24 bytes aleatórios por requisição HTML. Os scripts do Atlas e do Next.js recebem esse valor como nonce. A política usa strict-dynamic e proíbe a avaliação dinâmica de JavaScript e os manipuladores em atributos HTML. O Atlas ainda permite estilos embutidos. O HTML passa a ser gerado por requisição e enviado com private, no-store. Os arquivos estáticos continuam com cache próprio. Veja o [guia do Next.js](https://nextjs.org/docs/app/guides/content-security-policy).

Execute `node tests/policy.mjs` com o servidor de produção local ativo. O teste também aceita a variável SITE com a origem do ambiente publicado. Nesse modo, visita dez páginas e repete a inicial, verifica a política e as fontes e não envia anexos.

## Banco e chaves

O SQLite3 Multiple Ciphers protege as páginas e o WAL com [ChaCha20-Poly1305](https://utelle.github.io/SQLite3MultipleCiphers/docs/ciphers/cipher_chacha20/). A biblioteca nativa do Node encapsula um segredo com [ML-KEM-768, FIPS 203](https://csrc.nist.gov/pubs/fips/203/final). HKDF-SHA-256 deriva os 32 bytes entregues à biblioteca do banco. A chave privada PKCS#8 fica separada do banco, conforme o princípio de [separação de chaves e dados da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html).

- O arquivo .sqlite guarda as contas, sessões, perfis, projetos, documentos, agenda e histórico persistentes.
- O arquivo correspondente .sqlite.kem.json guarda a versão, o identificador e o encapsulamento público. Preserve esse arquivo junto do banco.
- O diretório `ATLAS_KEY_DIR` ou `~/.atlas/keys` guarda arquivos .der privados. Restrinja o acesso à conta do serviço. No Windows use ACLs. Em Linux use diretório 0700 e arquivos 0600. Não compartilhe esse diretório com o banco. Mantenha cópia protegida separada em um cofre externo. **Perder a chave ou o encapsulamento pode tornar todos os dados irrecuperáveis.**

## Migração e recuperação offline

1. Pare todos os processos que acessam o banco. Confira ATLAS_DB e ATLAS_KEY_DIR. Use um volume protegido e com espaço para as cópias. Preserve uma cópia consistente anterior em armazenamento seguro.
2. Execute `npm run db:migrate` na raiz. O utilitário consolida o WAL, prepara uma cópia temporária inicialmente em claro e a cifra antes de substituir a origem. Confere integridade, chaves estrangeiras e contagem de registros no original, na cópia e no backup. O par .sqlite.backup e .sqlite.backup.kem.json é um retrato do momento da migração. Não é um backup contínuo.
3. Rode o mesmo comando de novo para conferir a integridade. Se houver um erro, preserve os arquivos existentes, inclusive eventuais arquivos auxiliares e o diretório .migration. Não gere uma chave substituta para o mesmo banco. Restos de arquivos antigos, snapshots e backups anteriores podem conter dados em claro.
4. Para testar a restauração, copie o par de backup para uma pasta privada nova como restore.sqlite e restore.sqlite.kem.json. Aponte ATLAS_DB para o arquivo restore.sqlite e ATLAS_KEY_DIR para o diretório privado correspondente. Execute `npm run db:migrate` para verificar e inicie uma instância isolada. Confira registros e login. Revogue sessões restauradas antes de reutilizar um backup em serviço. Restaure a configuração de ambiente ao terminar.
5. Para novos backups, pare a aplicação, faça um checkpoint consistente do WAL com o banco aberto pela biblioteca cifrada e preserve o conjunto completo. Não copie apenas o .sqlite de uma instância em uso.

## Verificação em duas etapas e dados da conta

Abra Ajuda → Gerenciar segurança ou Chat → Configurações → Segurança e dados. Ative a verificação com a senha atual e um aplicativo TOTP. O navegador cria o QR localmente. A chave fica no banco cifrado. O vínculo pendente vale por dez minutos, limitado à sessão que o solicitou. A verificação aceita uma janela de um intervalo de 30 segundos para cada lado e rejeita a reutilização do mesmo intervalo. Mantenha o relógio do servidor sincronizado.

Guarde os oito códigos de recuperação em local seguro. O servidor armazena apenas os resumos SHA-256 dos códigos aleatórios. Cada código vale para uma operação. Gerar uma lista substituta invalida a anterior. Se perder o autenticador, entre com um código de recuperação e use outro para desativar ou gerar novos códigos. Não existe recuperação automática se perder todos os fatores.

A exportação JSON contém informações privadas e fica fora do banco cifrado. A exclusão exige nova confirmação de identidade e a palavra EXCLUIR. Ela apaga os dados vinculados no banco ativo, incluindo registros de atividade e sessões, e não afeta preferências locais, arquivos exportados, serviços externos ou cópias de segurança. A contratação permanece no site principal. Não restaure versões sem suporte ao segundo fator sobre contas protegidas.

O banco cifrado compartilha os limites entre processos que usam o mesmo arquivo. A tabela request_window contém resumos dos identificadores e horários. Registros com 60 segundos ou mais são removidos na próxima verificação. Há oito tentativas de cadastro ou login por e-mail, dez operações de segurança por conta e seis perguntas por organização em uma janela móvel de um minuto. Bancos independentes exigem um mecanismo de coordenação externo. Para verificar o fluxo com dados sintéticos, após o build use o comando npm run test:security. A suíte usa um banco temporário isolado.

## Docker

O Compose usa HTTPS em 127.0.0.1:3130. Aponte ATLAS_TLS_DIR no ambiente do Compose para uma pasta contendo somente cert.pem e key.pem, legível pelo usuário node do contêiner. Os volumes astra e keys guardam dados e chaves separadamente. Para banco legado, use `docker compose stop web`, `docker compose build web`, `docker compose run --rm --no-deps web node migrate-vault.mjs` e depois `docker compose up -d web`. Não remova os volumes. Os dados do Docker são independentes do banco local.

## Limites antes de publicar

O servidor precisa ler os dados para processá-los. Quem obtiver o banco e a chave privada pode decifrá-los. Um servidor comprometido, arquivos exportados, preferências no navegador, links externos e a infraestrutura de terceiros ficam fora da proteção do banco. O servidor configura padrões TLS híbridos no Node. Valide separadamente o provedor de IA, proxy, CDN e demais saltos. Antes de publicar, use um certificado confiável, gestão externa de chaves com rotação, backups periódicos testados, revisão independente de segurança e verificação do grupo negociado na borda pública. Nenhum domínio público é modificado pelos comandos locais.
