# Atlas na Hostinger

O destino é https://atlas.rede.wine. O site utiliza a aplicação Node.js gerenciada da Hostinger. O certificado e a negociação com o navegador ficam na borda da Hostinger. O servidor local secure-server.mjs continua independente dessa configuração.

## Preparar a publicação

Execute na raiz com Node.js 26 e tar com suporte a ZIP.

```sh
node hostinger-package.mjs
```

O script cria uma pasta de preparação e um ZIP datado em test-results. Ele usa as fontes atuais do disco, inclusive edições sem commit, e coloca o projeto Next.js na raiz. Não envie o ZIP antigo da raiz do repositório. O pacote da hospedagem exclui o banco de desenvolvimento, as chaves, arquivos de ambiente, testes e builds locais. Revise o conteúdo antes do envio.

Na Hostinger, use o tipo Next.js, Node.js 24, npm, script build e saída .next. O pacote usa Webpack para evitar o bloqueio de sockets entre processos de compilação na hospedagem. O script de build prepara o worker de PDF. O script start usa next start atrás do proxy da plataforma.

## Persistência

Mantenha ATLAS_PUBLIC_ORIGIN igual a https://atlas.rede.wine. ATLAS_DB e ATLAS_KEY_DIR devem apontar para caminhos persistentes separados fora da árvore da aplicação e de public_html. Preserve o banco, o arquivo .kem.json e as chaves em backups protegidos separados. A troca do conjunto de variáveis na Hostinger substitui o conjunto inteiro. Confira antes de editar.

Não configure um provedor de IA com documentos reais sem revisar a política de tratamento de dados. Na ausência das três variáveis do provedor, o chat abre em prévia.

## Verificar

Confira o estado final da compilação no painel. Verifique o conteúdo da página inicial e de /chat, o tipo de resposta de /api e /api/chat, o HTTPS e o destino do redirecionamento. Ao atualizar, preserve os registros de e-mail de rede.wine, os outros subdomínios e o registro SRV. Não use o procedimento de migração do SQLite local no banco hospedado.
