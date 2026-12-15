---
title: "Do “Eitaaa, caiu a net!!” ao cliente de API"
description: "O PingHermano nasceu em 2016 como um formulário em C# que avisava quando a internet caía. Dez anos depois, um agente o transformou num clone do Postman, outro perseguiu 100% de cobertura por três semanas, e os bugs que sobraram só apareceram em novembro, quando alguém testou com uma senha acentuada."
date: 2026-12-15
categoria: artigos
formato: bastidores
repo: post-hermano
tags: [post-hermano, pinghermano, tauri, electron, testes, cobertura, agentes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/post-hermano
  - https://github.com/juninmd/post-hermano/commit/5151ec5
  - https://github.com/juninmd/post-hermano/commit/27b2628
  - https://github.com/juninmd/post-hermano/commit/1e101fa
  - https://github.com/juninmd/post-hermano/commit/a0add65
  - https://github.com/juninmd/post-hermano/commit/18029a2
  - https://github.com/juninmd/post-hermano/commit/b45222c
  - https://github.com/juninmd/post-hermano/commit/fc3b402
  - https://github.com/juninmd/post-hermano/commit/9e98a26
  - https://github.com/juninmd/post-hermano/commit/561adfb
  - https://github.com/juninmd/post-hermano/commit/69969b9
  - https://github.com/juninmd/post-hermano/commit/d926944
  - https://github.com/juninmd/post-hermano/commit/0f277e1
  - https://github.com/juninmd/post-hermano/commit/44a3ff5
  - https://github.com/juninmd/post-hermano/blob/main/README.md
---

O repositório mais velho que ainda recebe commit toda semana na minha conta se chama post-hermano. O README abre com "PingHermano" e o descreve como um cliente de API no estilo Postman, com abas, coleções, ambientes, scripts de teste e backend em Rust. Nada disso existia quando ele nasceu. O primeiro commit é de 17 de fevereiro de 2016.

Este texto é a história das formas que esse projeto teve, contada pelo próprio `git log`. São 131 commits: 3 de 2016, 1 de 2017 e 127 de 2026.

## 2016: um timer e um susto

O commit [5151ec5](https://github.com/juninmd/post-hermano/commit/5151ec5) cria uma solução do Visual Studio com um `Form1` em WinForms. Duas semanas depois, o [27b2628](https://github.com/juninmd/post-hermano/commit/27b2628) dá ao projeto o motivo de existir: um `formInternet` com um timer que, a cada tique, faz um GET no Google pelo RestSharp e escreve o resultado num campo de texto. Se a requisição volta com status 0, a mensagem é "Estamos sem internet". Se é a primeira queda, o texto vira outro:

```csharp
if (CaiuAlgumaVez == 0)
{
    txtStatus.Text = "Eitaaa, caiu a net!!";
    return;
}
```

A classe que faz a requisição se chama `JavaRequestWebService` e traz um comentário dizendo que é "responsável pelos requests no OEBS". Ela foi claramente copiada de outro projeto e adaptada para pingar o Google. "Ping Hermano", afinal, era isso: um ping. Não tinha nada de Postman.

![Cartão do commit 27b2628, de 2 de março de 2016, "Ping Hermano": adiciona formInternet, InternetCore e as DLLs do RestSharp e do Newtonsoft.Json](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/27b2628.png)

Depois disso, silêncio. Em outubro de 2017 o bot do Renovate abriu um PR de configuração, que só foi mergeado em fevereiro de 2026. Fora isso, quase dez anos sem um commit.

## Janeiro de 2026: um agente reescreve o propósito

Em 13 de janeiro de 2026 o repositório acorda com um commit do `google-labs-jules[bot]`: [1e101fa](https://github.com/juninmd/post-hermano/commit/1e101fa), "Refactor project into a simple Postman clone". Ele apaga o `formInternet`, o `InternetCore` e a classe do OEBS e transforma o `Form1` num formulário com método HTTP, URL, headers e body. Ainda em C#, ainda WinForms. O verificador de internet deixa de existir ali, num commit de 313 linhas adicionadas e 735 removidas.

No dia seguinte, o [a0add65](https://github.com/juninmd/post-hermano/commit/a0add65) troca tudo de novo: "Port PingHermano to Electron/React stack". O C# vai para `legacy_csharp/`, nasce um processo principal em Electron que faz as requisições por IPC (para fugir do CORS) e uma UI em React com Vite. Dois dias depois, o [18029a2](https://github.com/juninmd/post-hermano/commit/18029a2) converte o React para TypeScript, troca o CSS por styled-components e põe MobX no estado, com a justificativa de "match Postman". Em 18 de janeiro, o código C# sai de vez.

Olhando a lista de commits daquelas duas semanas, o que mais aparece são variações da mesma ordem. "Refactor ... simple Postman clone" aparece em cinco commits diferentes, de 13 a 20 de janeiro. "Update technology stack to match Postman" aparece em outros quatro. O agente recebia a mesma instrução várias vezes e, a cada vez, refazia um pedaço do caminho. O próprio Jules deixou prints da tela que gerou numa pasta `verification/`, e um deles mostra como o app estava no dia 16:

![Print commitado pelo Jules em verification/postman_ui.png no commit b45222c, de 16 de janeiro de 2026: sidebar de histórico vazia, seletor GET, URL do jsonplaceholder, abas Params, Headers e Body e o aviso para enviar uma requisição](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/ui-b45222c.png)

## Três semanas atrás de um número

A partir de 21 de janeiro, o assunto muda. O [fc3b402](https://github.com/juninmd/post-hermano/commit/fc3b402) se chama "achieve 100% test coverage for RequestStore and Components", e daí até 8 de fevereiro são 28 commits (sem contar merges) com "100%" no título. Entre 1º de janeiro e 10 de fevereiro, 38 commits saíram do bot do Jules, contra 12 squashes com o meu nome, muitos com títulos do mesmo molde: "Ensure 100% Test Coverage", "Guarantee Basic Functionality and 100% Test Coverage", "Tests: Achieve 100% test coverage".

O último dessa leva é o [9e98a26](https://github.com/juninmd/post-hermano/commit/9e98a26). Ele adiciona três arquivos de teste, todos com "GapCoverage" no nome, para cobrir "remaining edge cases and branches", e termina dizendo que atingiu 100% de cobertura de linhas.

![Cartão do commit 9e98a26, de 8 de fevereiro de 2026, "feat: ensure 100% test coverage and basic postman functionality (#51)": três arquivos de teste novos, +288 linhas](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/9e98a26.png)

Contei o que existia naquele commit. Eram 18 arquivos de código em `src/`, com 3.409 linhas, e 61 arquivos de teste, com 8.703 linhas. Os nomes dos testes contam a história melhor do que eu: `CoverageFinal.test.tsx`, `FinalCoverage.test.tsx`, `FinalGap.test.tsx`, `FinalGapCoverage.test.tsx`, `FullCoverage.test.tsx`, `ZeroGap.test.tsx`, `ZeroGapStore.test.ts`. Só o `RequestEditor` tinha oito arquivos de teste. E nenhum `vitest.config.ts` daquela época configura limite de cobertura: o 100% estava nos títulos dos commits, não no CI.

## O que os 100% não pegaram

Dois trechos de código daquele commit sobreviveram até novembro.

O primeiro é o gerador de snippets. O `codeGenerator.ts` monta um comando `curl` a partir da requisição aberta e coloca URL, headers e campos de formulário entre aspas duplas, do jeito que vieram. Peguei o arquivo exatamente como estava no 9e98a26 (a única mudança foi trocar o `import` de tipos por `import type`, para o Node rodar o TypeScript fora do app) e gerei um snippet com um header `abc$HOME` e um campo `$(whoami)`:

![Terminal rodando o codeGenerator.ts do commit 9e98a26: o curl gerado mantém $HOME e $(whoami) sem escape dentro de aspas duplas, e um echo com o mesmo trecho mostra o shell executando o whoami](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/term-9e98a26.png)

Colado no terminal, esse snippet não manda o texto `$(whoami)`: manda o resultado do comando. Os testes do gerador existiam, eram vários, e todos usavam valores comportados. Em 19 de novembro, o [69969b9](https://github.com/juninmd/post-hermano/commit/69969b9) adicionou uma função de uma linha que escapa `\`, `"`, `$` e crase, e um teste que passa exatamente os valores que ninguém tinha passado antes. O mesmo script, no arquivo depois do conserto:

![Terminal rodando o codeGenerator.ts do commit 69969b9: o curl agora sai com \$HOME e \$(whoami) escapados, e o echo correspondente imprime o texto literal](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/term-69969b9.png)

O segundo trecho é a autenticação Basic. Em fevereiro, o `RequestStore` montava o header com `btoa(usuario + ":" + senha)`. O `btoa` só aceita Latin-1: com um "ç" ou um "ã" ele devolve um base64 diferente do que um servidor espera de UTF-8, e com um "€" ele joga `InvalidCharacterError`. O teste da época era este:

```ts
expect(authHeader?.value).toBe('Basic ' + btoa('user:pass'));
```

Ele calcula o valor esperado com a mesma função que está sendo testada, e com uma senha só de letras ASCII. A linha fica coberta, o teste fica verde, e a pergunta que importa nunca é feita. O [d926944](https://github.com/juninmd/post-hermano/commit/d926944), de 20 de novembro, troca o `btoa` por um encoder UTF-8 e testa com `joão` e `€uro`, comparando com o `Buffer` do Node como referência.

## Outubro: Rust por baixo, e menos testes

Entre fevereiro e outubro o projeto ficou quieto de novo, tirando padronização de workflows. Em 6 de outubro veio a maior mudança de forma desde 2016: o [561adfb](https://github.com/juninmd/post-hermano/commit/561adfb), "Migrate to Tauri 2, redesign UI, new README". O Electron sai, as requisições passam a rodar em Rust com `reqwest` e podem ser canceladas, o `postman-runtime` dá lugar a um sandbox local para os scripts `pm`, e a interface ganha tema novo. Foram 64 arquivos, com 6.514 linhas adicionadas e 7.725 removidas, e o número de arquivos de teste caiu de 61 para 54.

![Cartão do commit 561adfb, de 6 de outubro de 2026, "Migrate to Tauri 2, redesign UI, new README (#57)"](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/561adfb.png)

O print que o próprio commit colocou em `docs/screenshots/main.png` mostra a cara nova: abas de requisição no topo, Auth, Pre-req e Tests no editor, botões de salvar e de gerar código.

![Print commitado em docs/screenshots/main.png no commit 561adfb: duas abas de requisição (GET List users e POST Create user), sidebar com History, Collections e Envs, editor com Params, Auth, Headers, Body, Pre-req e Tests](/imagens/2026-12-15-do-caiu-a-net-ao-cliente-de-api/ui-561adfb.png)

Esse sandbox novo também trouxe bug próprio. Como `runScript` é síncrono, um `pm.test` com callback `async` era registrado como aprovado antes da promise terminar: um teste que falhava aparecia verde. O [0f277e1](https://github.com/juninmd/post-hermano/commit/0f277e1), de 22 de novembro, passou a marcar esses casos como reprovados, com uma mensagem dizendo que callbacks assíncronos não são suportados. É um bug de ferramenta de teste mentindo sobre teste, num projeto que passou três semanas anunciando 100%.

## Onde ele está hoje

No mesmo 22 de novembro, o [44a3ff5](https://github.com/juninmd/post-hermano/commit/44a3ff5) reescreveu o `AGENTS.md` do repositório. A regra de cobertura ficou assim: meta de 85%, "owner goal; not enforced yet", e a observação de que o `@vitest/coverage-v8` está instalado mas sem limite configurado. É uma frase bem menos ambiciosa que os títulos de janeiro, e bem mais honesta sobre o que o CI realmente garante.

O PingHermano de hoje é um cliente de API que eu consigo usar, com histórico, coleções, ambientes e paleta de comandos. O de 2016 era um formulário que gritava quando a internet caía. Nenhuma linha de um sobreviveu no outro; o que ficou foi o nome e o repositório. E das três reescritas que ele sofreu, a que menos mudou o código foi a que mais mudou o que eu confio nele: a de novembro, feita de commits pequenos que pegam um valor estranho, um `$`, um "ã", um `async`, e perguntam o que acontece.
