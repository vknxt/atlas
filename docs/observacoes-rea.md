# Atlas • observações da interface pública

O REA 7.1.0 rodou pelo terminal em um Chromium temporário. O Playwright abriu páginas e selecionou perfis. O REA identificou as abas e leu a árvore de acessibilidade de cada tela. As observações abaixo têm confiança alta para a interface renderizada. Elas não demonstram o que acontece nos serviços do outro site.

## O que foi observado

| Tela | Evidência REA | Observação |
| --- | --- | --- |
| [Início](https://atlasbr.top/) | ev_1112f6e0fe85da63abe0323b28ab6f4f18f04db2d6894afc553a7e7cf268c4f0 | A navegação oferece três perfis, um campo de pergunta, demonstração de minuta e acesso a ferramentas. |
| Perfil de estudo | ev_4721299061b4edc0a738fc4d40474b548ffc0174123daec44d29a8a9aeb0725a | A apresentação muda para preparação de provas. |
| Perfil empresarial | ev_0193186dccd05ab2f04f5357a34bca0c511cb30b4b64507ed999638c37290d3c | A apresentação dá destaque a contratos e organização documental. |
| [Ferramentas públicas](https://atlasbr.top/ferramentas) | ev_83bed7b8ed0830fc9988d773b7dae9a0655beff398f29223ff38fac5e6e4edab | Há uma opção para substituir identificadores. A página informa processamento local, sem verificação independente dessa afirmação. |
| [Atlas local](http://127.0.0.1:3129/) | ev_82e8327629df8df735bb2a1d4620f33095e0a214d789e9bb29691d19d85fb82f | Página de pesquisa com seleção de perfil e acesso às ferramentas. |
| Painel local | ev_600cf33bf8d5d7c3101e338be4c77eb80b7b227892a564a7b39b7546524175b7 | O diálogo oferece minuta, cartões, comparação e ocultação de dados. |

Os identificadores registram a origem das observações. As execuções foram temporárias. Nenhuma sessão autenticada, formulário externo, pagamento ou serviço privado foi testado. Não foram importados scripts, textos ou ativos visuais da referência. A análise do produto completo permanece parcial.

## Decisões próprias implementadas

- A seleção de perfil muda título, orientação e atalho. Os quatro utilitários ficam acessíveis pelo menu e dentro de um projeto aberto.
- A minuta usa o conteúdo digitado. Os cartões dependem de perguntas e respostas do estudante, com autoavaliação por rodada. A comparação marca diferenças textuais e permite transferir a versão nova ao editor.
- A ocultação substitui formatos reconhecidos e termos literais. A ferramenta independente gera TXT. Ao aplicar na importação, o título é substituído por um nome genérico e o usuário precisa confirmar o envio. A leitura de PDF não elimina informações do arquivo original. Os marcadores ainda podem permitir identificação pelo contexto.
- Em projetos, inserir conteúdo acrescenta texto ao editor. A gravação no banco continua manual. Os cartões e as prévias não persistem ao fechar.
- Os testes de navegador e de unidade cobrem a jornada, os marcadores, a ausência de envio no teste sem cadastro e a carga enviada ao salvar texto revisado. Esses testes usam dados sintéticos e não certificam anonimização, interpretação jurídica ou proteção de dados em produção.
