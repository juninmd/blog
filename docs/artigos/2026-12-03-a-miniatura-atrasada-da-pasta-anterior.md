---
title: "A miniatura atrasada que liberava a vaga da pasta nova"
description: "No Vislo, coloquei uma fila de no máximo 8 miniaturas em voo para a galeria parar de perder células. Três dias depois descobri que uma resposta atrasada da pasta anterior abria uma nona vaga. O conserto foi lembrar de que geração cada pedido era."
date: 2026-12-03
categoria: artigos
formato: bug
tags: [vislo, tauri, typescript, concorrencia, testes, galeria]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/vislo
  - https://github.com/juninmd/vislo/blob/main/BENCHMARK.md
  - https://github.com/juninmd/vislo/commit/4cf58c9
  - https://github.com/juninmd/vislo/commit/f4f27e3
  - https://github.com/juninmd/vislo/commit/3299409
  - https://github.com/juninmd/vislo/pull/104
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/roteiro.md
---

O [Vislo](https://github.com/juninmd/vislo) é o meu visualizador de imagens para Windows. Tauri 2, backend em Rust, interface em TypeScript sem framework. O escopo é pequeno de propósito: dois cliques numa foto e ela está na tela, as setas folheiam a pasta, a roda do mouse dá zoom. Em novembro ele ganhou uma galeria da pasta inteira, uma grade de miniaturas para pular direto para a foto que você quer.

![Print da galeria do Vislo guardado no repositório em assets/screenshots/gallery.png: uma grade de miniaturas da pasta aberta](/imagens/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/galeria.png)

Este texto é sobre um bug pequeno dessa galeria. Pequeno no tamanho do diff, umas 30 linhas. Mas é o tipo de bug que eu acho que todo mundo que mexe com coisa assíncrona já escreveu pelo menos uma vez, e que nenhum teste "normal" pega.

## Primeiro, o problema de verdade: células vazias

A galeria começou do jeito mais simples possível: cada célula era uma `<img loading="lazy">` apontando para o endpoint de miniatura do backend. O navegador decide quando carregar. Parecia ótimo.

Só que o `loading="lazy"` do WebView pede de uma vez toda célula *perto* da tela, não só as visíveis. E o pool de decodificação do backend tinha duas regras: atende o pedido mais novo primeiro e, passando de 256 na fila, descarta o mais antigo com 503. Junta as duas coisas e dá o pior resultado possível: as células que estavam na tela, pedidas primeiro, eram as descartadas. O `onerror` então tentava a foto inteira, que podia ser descartada de novo, e a célula ficava vazia.

O commit [4cf58c9](https://github.com/juninmd/vislo/commit/4cf58c9), de 19 de novembro, trocou isso por uma fila no frontend. A galeria passou a pedir só as células visíveis (com `IntersectionObserver`), por uma `ThumbQueue` com no máximo 8 pedidos em voo. Uma célula que sai da tela antes da vez dela é esquecida sem custar decodificação.

![Commit 4cf58c9 do Vislo, de 19/11/2026: "fix(gallery): request only visible thumbnails through a bounded queue", que cria src/thumb.ts com a ThumbQueue limitada a 8 pedidos](/imagens/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/4cf58c9.png)

E eu medi. O [f4f27e3](https://github.com/juninmd/vislo/commit/f4f27e3) registrou no `BENCHMARK.md` um teste com o frontend real no Chromium headless, uma pasta de 3000 fotos e um modelo do pool do backend. Com célula de 96 px numa tela de 2560 × 1440, a versão antiga deixava **293 de 312** células vazias depois de 20 segundos. A nova completava em cerca de 4,8 s, sem nenhuma vazia. Num salto de um terço da pasta com célula de 96 px, foi de cerca de 7000 ms, com 431 pedidos descartados, para cerca de 1520 ms e zero descartes.

Ou seja: a fila resolveu o problema que ela veio resolver. Era um conserto bom, com número.

## O furo da fila

Três dias depois, em 22 de novembro, entrou o [3299409](https://github.com/juninmd/vislo/commit/3299409) (PR [#104](https://github.com/juninmd/vislo/pull/104)). A mensagem do commit explica o bug em duas linhas: a `ThumbQueue` liberava vagas *pela chave*, então, depois de um `clear()`, um pedido da pasta antiga que terminava atrasado removia o pedido da pasta nova com o mesmo índice, e deixava rodar mais do que o limite.

Vale desenhar, porque é sutil.

A chave de cada pedido na fila é o índice da célula: 0, 1, 2... Quando você abre outra pasta, a galeria chama `queue.clear()`, que esquece tudo, inclusive o que está em voo. Só que "esquecer" na fila não cancela nada no WebView. As requisições da pasta antiga continuam lá, e cada uma, quando termina, chama `done(i)`.

Agora a pasta nova começa a pedir as células dela. Que também se chamam 0, 1, 2... A célula 0 da pasta nova entra na fila e começa a carregar. Aí chega, atrasado, o `done(0)` da pasta antiga. A fila olha para a chave 0, vê que ela está rodando, apaga e libera a vaga. Só que a vaga era da célula 0 nova, que continua carregando. A fila acha que tem 7 em voo e começa mais um. Na prática são 9.

O detalhe que mais me incomoda é o contador. O `inFlight` da fila continuava dizendo um número dentro do limite, porque ele conta o que a fila *acha* que está rodando. Quem olhasse só o contador não veria nada de errado.

## O teste que existia, e o que faltava

A `ThumbQueue` já nascia com teste. Um deles se chamava literalmente "ignores repeated wants, stray dones and dones after a clear". Ele fazia o seguinte: põe a chave 7 para rodar, chama `clear()`, chama `done(7)` e confere que nada quebrou. Depois põe a chave 9.

Repara no 9. O teste cobria um `done` depois do `clear`, mas com uma chave que a pasta nova não usava. E a galeria de verdade sempre reusa as chaves, porque toda pasta começa no índice 0. O caso perigoso era exatamente o que o teste evitava sem querer.

O teste novo do #104 faz o caminho da vida real: a pasta A pede 0 e 1, `clear()`, a pasta B pede 0, 1 e 2 (com limite 2, só 0 e 1 começam), e aí o pedido 0 da pasta A termina. O esperado é que nada mais comece, porque o 0 da pasta B ainda está carregando.

Eu rodei esse teste contra a `ThumbQueue` de 4cf58c9. A API mudou no conserto (o `start` passou a receber um `release`), então para isso troquei as duas primeiras chamadas do teste por `q.done(0)` e `q.done(1)`, que é como a versão antiga liberava vaga. O resto ficou igual:

![Saída real do vitest rodando o teste "a request from before clear() settling late does not free a new request's slot" contra o src/thumb.ts de 4cf58c9: falha com "expected [ 2, [ +0, 1, 2 ] ] to deeply equal [ 2, [ +0, 1 ] ]"](/imagens/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/term-4cf58c9.png)

A falha mostra os dois sintomas numa linha só. O `inFlight` diz 2, dentro do limite. A lista de iniciados diz `[0, 1, 2]`: começou um terceiro.

## O conserto: lembrar de que geração cada pedido é

A correção não cancela requisição nenhuma e não tenta adivinhar qual `done` é velho. Ela só faz a fila lembrar de quando cada pedido começou.

A fila ganhou um contador `generation`, que sobe a cada `clear()`. O conjunto de pedidos rodando virou um mapa de chave para a geração em que ele começou. E, em vez de esperar um `done(chave)` de qualquer um, a fila entrega para cada pedido a sua própria função `release`, que já carrega a chave *e* a geração. Quando ela é chamada, a fila confere se o que está rodando naquela chave ainda é daquela geração. Se não for, é resposta atrasada de uma pasta que já foi embora, e não libera nada.

```ts
// A request from before clear() settling late must not free the slot of a new request with the same key.
private release(key: K, gen: number): void {
  if (this.running.get(key) !== gen) return;
  this.running.delete(key);
  this.pump();
}
```

Na galeria, a mudança foi de duas linhas: o callback passou a usar o `release()` que recebe, em vez de chamar `this.queue.done(i)`.

![Commit 3299409 do Vislo, de 22/11/2026: "fix(gallery): ignore late thumbnail callbacks from a previous folder (#104)", que guarda a geração de cada pedido na ThumbQueue](/imagens/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/3299409.png)

E os seis testes do arquivo passam no commit do conserto, incluindo o novo:

![Saída real do vitest em 3299409: os seis testes de src/thumb.test.ts passam, incluindo "a request from before clear() settling late does not free a new request's slot"](/imagens/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/term-3299409.png)

## O que eu levo disso

Não tenho número de quanto isso atrapalhava na prática. O benchmark do `BENCHMARK.md` mede abrir, saltar e rolar dentro de uma pasta, não trocar de pasta com miniaturas ainda chegando. Então não vou dizer que a galeria ficava lenta por causa disso. O que dá para dizer é que a fila prometia "no máximo 8" e, num caso comum, não cumpria. E que uma fila que existe para proteger um pool com limite de 256 não pode ter vazamento.

Três coisas ficaram para mim:

**Chave não é identidade.** O índice 0 da pasta A e o índice 0 da pasta B têm o mesmo nome e não são a mesma coisa. Sempre que algo assíncrono termina e "devolve" um recurso por um identificador, vale perguntar: esse identificador pode ser reusado antes de a resposta chegar? Se pode, o identificador precisa carregar a época junto.

**`clear()` que não cancela é só esquecer.** Esquecer do lado de cá não faz o trabalho do lado de lá parar. Se o mundo lá fora ainda vai responder, alguém precisa estar pronto para ignorar essa resposta.

**Teste de borda que escolhe valores confortáveis não testa a borda.** O teste antigo usava 7 e depois 9 e, por isso, passava. O bug morava no caso em que o número se repete, que é justamente o caso normal da galeria. Quando eu escrevo teste para estado que é limpo e reusado, agora tento reusar as mesmas chaves de propósito.

O conserto inteiro cabe numa tela. O que levou tempo foi perceber que um contador dizendo "2" podia estar mentindo.
