---
title: "O Promise.all desiste, mas não cancela"
description: "No nerd-watch, quando a temporada 1 de uma série falhava na TMDB, o erro chegava na hora, mas as outras 19 temporadas continuavam sendo buscadas para ninguém. Rejeitar não é parar: quem escreve o limitador de concorrência tem que decidir o que acontece depois do primeiro erro."
date: 2026-12-10
categoria: opinioes
formato: bug
tags: [nerd-watch, typescript, bun, concorrencia, promises, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/nerd-watch
  - https://github.com/juninmd/nerd-watch/blob/main/src/server/lib/map-limit.ts
  - https://github.com/juninmd/nerd-watch/blob/main/src/server/metadata/refresher.ts
  - https://github.com/juninmd/nerd-watch/blob/main/tests/server/map-limit.test.ts
  - https://github.com/juninmd/nerd-watch/commit/6fc95f0
  - https://github.com/juninmd/nerd-watch/commit/4a1d67d
  - https://github.com/juninmd/nerd-watch/commit/0da99e2
  - https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
  - https://developer.mozilla.org/en-US/docs/Web/API/AbortController
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-10-promise-all-desiste-mas-nao-cancela/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-10-promise-all-desiste-mas-nao-cancela/roteiro.md
---

O [nerd-watch](https://github.com/juninmd/nerd-watch) é o meu app para acompanhar o que eu vi, estou vendo e quero ver: filmes, séries, novela. Ele roda local, com servidor em Bun e Hono, puxa metadados da TMDB e conversa com addons no formato do Stremio para achar onde assistir. Ou seja: é um app que passa boa parte do tempo pedindo coisas para servidores dos outros.

E servidor dos outros tem humor. Tem cota, tem limite por minuto, tem dia que responde 503. Nesta semana eu fechei um bug que me ensinou uma coisa que eu achava que já sabia: quando o `Promise.all` rejeita, ele desiste de você. Mas não avisa ninguém que é para parar.

## Vinte e três linhas para não virar rajada

A história começa em 20 de novembro. A página de um título consultava todos os addons instalados ao mesmo tempo, e alguns addons tratam isso como abuso. O comentário que eu deixei no arquivo novo é direto: o addon de torrent responde 429. A solução foi um `mapLimit` de 23 linhas, o clássico "map com no máximo N em voo, ordem preservada".

![Commit 6fc95f0 do nerd-watch, de 20/11/2026: "perf(addons): teto de concorrencia no fan-out e cache curto do status", que criou src/server/lib/map-limit.ts com no máximo 4 addons em voo](/imagens/2026-12-10-promise-all-desiste-mas-nao-cancela/6fc95f0.png)

O desenho é o que todo mundo já escreveu alguma vez: um cursor compartilhado, N workers, e cada worker num laço pegando o próximo índice até a lista acabar. No fim, `Promise.all` nos workers.

```ts
const worker = async (): Promise<void> => {
  for (;;) {
    const index = cursor++;
    if (index >= items.length) return;
    out[index] = await fn(items[index] as T, index);
  }
};

await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
```

Funciona. Tem teste de ordem, teste de teto de concorrência e um teste de que o erro propaga, com um parêntese no nome que hoje eu leio diferente: "quem chama já trata por addon". Depois ele se espalhou: busca de addons, streams da página do título, importação do Trakt e o refresher de metadados, que re-busca uma série inteira na TMDB com três temporadas em voo para uma série de 20 temporadas não virar 20 chamadas em fila.

## O primeiro tropeço: NaN

No dia seguinte, num commit de faxina que mexia em três arquivos, entrou uma linha só no `mapLimit`: proteger o limite contra `NaN`.

![Commit 4a1d67d do nerd-watch, de 21/11/2026: "fix(lib): maintain LRU and prune expired in withCache, guard NaN in mapLimit, hoist ASS columns (#217)", que troca o cálculo do tamanho por um Number.isFinite](/imagens/2026-12-10-promise-all-desiste-mas-nao-cancela/4a1d67d.png)

Parece paranoia, mas olha a conta: `Math.floor(NaN)` é `NaN`, `Math.max(1, NaN)` é `NaN`, e `Array.from({ length: NaN })` é uma lista vazia. Zero workers. O `Promise.all([])` resolve na hora e a função devolve um array do tamanho certo, só que cheio de buracos, sem ter chamado nada. Sem erro, sem log. Um limite vindo de configuração mal lida virava "nenhum addon respondeu". E o teste original tinha um caso chamado "limite inválido não quebra". Só que o inválido testado era `0`, que o `Math.max` conserta. O `NaN` passava por fora.

Vale guardar esse padrão, porque ele volta já já: o código não quebrou, ele só fez menos do que parecia.

## O tropeço de verdade: rejeitar não é parar

O bug desta semana, corrigido em 5 de dezembro, é mais sutil. A mensagem do commit explica melhor do que eu: quando uma chamada falhava, o `Promise.all` rejeitava, mas os outros workers seguiam consumindo a lista e disparando requisições cujo resultado era descartado.

Pensa no refresher. Uma série com 20 temporadas, três em voo, e a TMDB responde erro na temporada 1. O worker da temporada 1 lança, o `Promise.all` rejeita, o `refreshTitle` sobe o erro (e não grava nada, de propósito: ele busca tudo antes de escrever). Até aí, perfeito. Só que os outros dois workers não sabem de nada disso. Estão dentro do próprio `for (;;)`, e quando a requisição deles volta, eles pegam a próxima temporada. E a próxima. Até a 20.

Eu reproduzi isso rodando o próprio `map-limit.ts` de cada commit num script de teste: 20 itens, limite 3, o item 1 falha, os outros demoram 10 ms. No commit original:

![Saída de terminal do mapLimit no commit 6fc95f0: rejeitou com 3 chamadas iniciadas, mas no total 20 de 20 foram disparadas; com limite NaN, 0 chamadas e resultado vazio](/imagens/2026-12-10-promise-all-desiste-mas-nao-cancela/term-6fc95f0.png)

O erro chega para quem chamou quando só 3 chamadas tinham começado. Trezentos milissegundos depois, as 20 tinham sido disparadas. Dezessete requisições para a TMDB cujo resultado ninguém ia ler, numa operação que já tinha falhado. (O `[null,null,null]` da última linha é como o `JSON.stringify` mostra os buracos do caso `NaN`.)

A correção é pequena: uma flag `failed`. O worker que falha marca a flag antes de relançar, e todo worker olha a flag antes de pegar o próximo item.

![Commit 0da99e2 do nerd-watch, de 05/12/2026: "fix(server): mapLimit para de iniciar itens após o primeiro erro (#317)", que adiciona a flag failed e um teste com no máximo 2 chamadas iniciadas](/imagens/2026-12-10-promise-all-desiste-mas-nao-cancela/0da99e2.png)

Mesmo script, os dois commits seguintes:

![Saída de terminal do mapLimit nos commits 4a1d67d e 0da99e2: em 4a1d67d o NaN já faz 3 chamadas, mas a falha ainda dispara 20 de 20; em 0da99e2 a falha para em 3 de 20](/imagens/2026-12-10-promise-all-desiste-mas-nao-cancela/term-0da99e2.png)

De 20 para 3. O teste novo trava isso: com limite 2 e o item 0 falhando, no máximo 2 chamadas podem ter começado.

## Minha posição

`Promise.all` cumpre exatamente o que promete: rejeita com o primeiro erro. A MDN descreve assim, e está certa. O que ele não faz, e nunca prometeu fazer, é parar o resto. Promise em JavaScript não tem cancelamento. Quem rejeitou foi o agregador; as promessas de dentro seguem vivas, e qualquer laço que elas estejam rodando também.

Então eu acho que todo limitador de concorrência escrito à mão precisa responder uma pergunta explícita, no código e no teste: **o que acontece com o resto da fila depois do primeiro erro?** Tem três respostas honestas:

1. **Para de iniciar** (o que o nerd-watch faz agora). Quem já está em voo termina, ninguém novo começa.
2. **Cancela quem está em voo**, com `AbortController` passado para cada chamada. É o passo seguinte, e o `mapLimit` de hoje não dá: as até três requisições que já saíram continuam até voltar.
3. **Não falha nunca**: o callback engole o erro e devolve um valor de "falhou". É o que a importação do Trakt e a busca de addons já faziam, com `try/catch` e `.catch(() => [])` por item. Nesses lugares a flag nem chega a disparar.

A resposta errada é a que eu tinha: nenhuma. O caso 3 eu escolhi conscientemente onde fazia sentido. O caso do refresher, em que um erro derruba a operação inteira, ficou no "continua gastando" por padrão, porque o laço do worker não tinha como saber que a festa tinha acabado.

E aqui tem uma coisa que eu quero ser justo comigo mesmo: o commit cita Trakt, refresher e busca de addons como quem gastava cota à toa. Olhando o código de hoje, o Trakt e a busca já protegiam cada item, então o desperdício real estava onde o erro conseguia escapar, principalmente no refresher. Isso não muda a correção. Um utilitário compartilhado não deveria depender de cada chamador lembrar de embrulhar o callback.

## O padrão das duas correções

O `NaN` e o "rejeitou mas continuou" são o mesmo tipo de bug: o código não grita. No primeiro, faz nada e diz que fez. No segundo, faz demais e ninguém vê, porque o resultado vai para um array que já foi abandonado. Nenhum dos dois aparece num teste que só olha o valor de retorno. Os dois só aparecem quando o teste conta efeitos: quantas chamadas, quantas vezes, em que momento.

Por isso eu gosto do teste novo do #317. Ele não pergunta "rejeitou?", isso já era testado desde o primeiro dia. Ele espera 60 ms depois da rejeição e conta quantas vezes o callback foi chamado. Para concorrência, o depois do erro também é comportamento.

O próximo passo, se a cota da TMDB voltar a apertar, é passar um `AbortSignal` para dentro do callback e matar as requisições em voo. Por enquanto, parar de começar já tirou 17 de 20 chamadas do pior caso. Para um app que vive pedindo favor para servidor dos outros, isso é educação.
