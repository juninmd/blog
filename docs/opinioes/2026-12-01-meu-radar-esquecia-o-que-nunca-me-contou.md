---
title: "Meu radar esquecia o que nunca tinha me contado"
description: "O upstream-radar manda no Telegram só as releases que afetam meus repositórios. Em novembro descobri três jeitos de ele transformar uma falha passageira em memória permanente. A regra que tiro disso: estado só se grava depois do efeito."
date: 2026-12-01
categoria: opinioes
formato: bug
tags: [upstream-radar, bots, telegram, sqlite, idempotencia, agentes-de-ia]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/upstream-radar
  - https://github.com/juninmd/upstream-radar/blob/main/README.md
  - https://github.com/juninmd/upstream-radar/blob/main/src/digest.ts
  - https://github.com/juninmd/upstream-radar/blob/main/src/db.ts
  - https://github.com/juninmd/upstream-radar/commit/01aa4e0
  - https://github.com/juninmd/upstream-radar/commit/bc80c4f
  - https://github.com/juninmd/upstream-radar/commit/0c3437c
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-01-meu-radar-esquecia-o-que-nunca-me-contou/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-01-meu-radar-esquecia-o-que-nunca-me-contou/roteiro.md
---

O [upstream-radar](https://github.com/juninmd/upstream-radar) nasceu de uma implicância minha com newsletter de release notes. Ela fala de um monte de coisa que eu não uso. O radar faz o contrário: varre os repositórios clonados na minha máquina, conta em quantos deles cada dependência aparece (pacotes npm e GitHub Actions), acompanha o topo dessa lista e, quando sai versão nova, pede para uma IA do meu cluster ler as notas sabendo qual versão eu uso e em quantos repos. O que chega no Telegram já vem classificado: agir agora, agendar ou ignorar.

Para não me mandar a mesma release duas vezes, ele guarda estado num SQLite. Duas tabelas pequenas: `vistos`, com as releases que já passaram pelo radar, e `repo_cache`, que lembra qual repositório do GitHub corresponde a cada pacote npm. Em cima da tabela de cache tem um comentário meu que hoje eu leio com um sorriso amarelo: "o registry não muda de ideia".

Este post é sobre essas duas tabelas. Em novembro eu corrigi três bugs no radar, em quatro dias, e os três eram o mesmo bug com roupas diferentes: **uma falha que deveria ser passageira virava memória permanente.** E memória permanente, num bot que roda sozinho de madrugada, é o tipo de erro que ninguém vê.

## Primeiro: o digest que o Telegram recusava

O Telegram aceita mensagens de até 4096 caracteres. O radar quebra o digest em blocos de até 3800, preferindo cortar entre linhas. A função `split()` original só sabia cortar entre linhas. Se uma linha sozinha passasse do limite, ela ia inteira. E se a primeira linha já estourasse, a função empurrava um bloco vazio antes dela.

Linha gigante não é teoria nesse projeto: o resumo e o impacto de cada release vêm da IA, numa linha só. O Telegram respondia 400, o digest se perdia. O commit de 19 de novembro diz isso com todas as letras: "o Telegram rejeitava com 400 e o digest se perdia". A correção corta linhas maiores que o limite e nunca emite bloco vazio.

![Commit 01aa4e0 do upstream-radar, de 19/11/2026: "fix(telegram): corta linhas gigantes e evita bloco vazio no envio do digest (#5)"](/imagens/2026-12-01-meu-radar-esquecia-o-que-nunca-me-contou/01aa4e0.png)

Até aqui parece um bug de formatação. Guarde o "se perdia", porque ele vai voltar.

## Segundo: um 429 virava "pacote sem repositório"

No mesmo dia, horas depois, veio o segundo. Para descobrir o repositório de um pacote npm, o radar consulta `registry.npmjs.org/<pacote>/latest` e lê o campo `repository`. A função `repoDoNpm` tinha uma linha assim: `if (!res.ok) return "";`. Qualquer resposta que não fosse 2xx virava string vazia.

E string vazia tem significado no meu cache. Está documentado no `db.ts`: `""` em cache quer dizer "pacote sem repo GitHub", para não repetir a consulta. O `resolverRepo` salvava o resultado sem perguntar de onde ele veio. Então um único 429 de rate limit, ou um 503 do registry num dia ruim, gravava para sempre que aquele pacote não tinha repositório. A dependência sumia do radar. Sem log de erro na rodada seguinte, porque na rodada seguinte a resposta vinha do cache, e o cache dizia, com toda a calma, que estava tudo certo.

A correção separa os casos. 404 é resposta de verdade ("esse pacote não existe ou não tem manifest") e pode ir para o cache. 429 e 5xx jogam erro, e erro não é gravado.

![Commit bc80c4f do upstream-radar, de 19/11/2026: "fix(releases): do not cache transient npm registry failures as 'no repo' (#6)"](/imagens/2026-12-01-meu-radar-esquecia-o-que-nunca-me-contou/bc80c4f.png)

O registry não muda de ideia, de fato. Mas quem estava respondendo naquela hora não era o registry dizendo "não tem". Era a infraestrutura dizendo "agora não". Meu código tratava as duas frases como a mesma.

## Terceiro: marcado como visto antes de ser entregue

O terceiro foi o que juntou os outros dois. A função `radar()` pegava até 20 releases novas e, para cada uma, chamava a IA e logo em seguida `marcarVisto`. Só no final, depois do laço, montava o digest e chamava `sendTelegram`. E o `sendTelegram` não lançava erro quando o Telegram recusava: só escrevia no log.

Junte as peças. Uma queda do Telegram, ou um 400 como o do primeiro bug, na hora do envio: as releases já estavam em `vistos`, o digest não chegou, e a próxima rodada achava que não tinha nada novo. Até 20 releases sumiam de uma vez, inclusive uma que a IA tivesse classificado como "agir agora". O "se perdia" do primeiro commit não era "se perdia nessa rodada". Era para sempre.

A correção de 22 de novembro troca a ordem. O lote só é marcado depois de o envio dar certo, e o `sendTelegram` passou a tentar todos os destinos e lançar erro se algum bloco falhar. O comentário no código ficou assim: "Tenta todos os destinos, mas não finge sucesso: quem chama decide se reenvia."

Para ver a diferença, peguei o teste que veio junto com a correção e rodei contra o código de antes (o `src/` do commit pai, com o arquivo de teste novo). O teste simula o Telegram fora do ar e confere quais releases foram marcadas como vistas:

![Terminal rodando bun test tests/radar.test.ts contra o código anterior ao commit 0c3437c: o teste "não marca a release como vista se o digest não foi entregue" falha, porque npm:hono@v4.7.0 foi marcada como vista mesmo com o Telegram devolvendo 502](/imagens/2026-12-01-meu-radar-esquecia-o-que-nunca-me-contou/term-antes-0c3437c.png)

A release `npm:hono@v4.7.0` aparece como vista mesmo com o envio falhando. No commit da correção, os dois testes passam:

![Terminal rodando bun test tests/radar.test.ts no commit 0c3437c, de 22/11/2026: 2 pass, 0 fail](/imagens/2026-12-01-meu-radar-esquecia-o-que-nunca-me-contou/term-0c3437c.png)

## A minha posição

Eu sei que o argumento fácil aqui é "faltou teste". Faltou, e os três commits trouxeram testes. Mas não acho que teste seja a lição principal. A lição é de ordem e de vocabulário.

**Ordem:** num bot que roda sozinho, gravar estado é uma promessa. "Visto" promete que eu vi. "Sem repositório" promete que não existe. Se a promessa é gravada antes do efeito que ela descreve, qualquer falha no meio vira mentira persistida. A regra que eu adoto agora é simples: **o estado só se grava depois do efeito**. Entregou, marca. Recebeu um "não" de verdade, guarda. No meio do caminho, não grava nada.

O custo dessa regra é aceitar duplicata. Se o Telegram entregar o primeiro bloco e falhar no segundo, a próxima rodada reenvia o lote e eu leio algumas releases duas vezes. Eu prefiro mil vezes isso. Mensagem repetida eu vejo e ignoro. Mensagem que nunca chegou eu não tenho como sentir falta.

**Vocabulário:** `""` significava "não tem" e também "não consegui perguntar". `console.error` significava "falhou" para mim, olhando o log, e "deu certo" para quem chamou a função. Os três bugs moravam nesse espaço entre o que o valor dizia e o que tinha acontecido. Hoje, quando escrevo um cache ou uma tabela de "já processado", eu me faço uma pergunta antes: qual valor aqui quer dizer "não sei"? Se a resposta for "nenhum", o "não sei" vai acabar sendo gravado como alguma outra coisa.

Tem um detalhe que eu acho bonito nessa história. O radar existe porque eu não confio em newsletter: ela fala demais. E o defeito dele era o oposto, ficar calado na hora errada, achando que já tinha falado. Bot quieto não prova nada. Às vezes é só um `marcarVisto` na linha errada.
