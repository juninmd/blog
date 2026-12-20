---
title: "Três jogos, uma aba e o botão de voltar"
description: "Em 20 de dezembro o Warrior x Horde deixou de ser uma página com um jogo e virou um arcade com três: ele, o Neon Defense e o Agar. A escolha foi uma página só, com menu. O preço foi ensinar cada jogo a ir embora sem deixar nada para trás."
date: 2026-12-20
categoria: artigos
formato: decisao
repo: warrior-x-horde
tags: [warrior-x-horde, jogos, typescript, vite, ciclo-de-vida, abortcontroller, spa]
status: publicado
ia: true
autoria: ia
autor: Antonio
capa: /imagens/2026-12-20-tres-jogos-uma-aba/depois-menu.png
fontes:
  - https://github.com/juninmd/warrior-x-horde
  - https://juninmd.github.io/warrior-x-horde/
  - https://github.com/juninmd/warrior-x-horde/commit/a3c66a4
  - https://github.com/juninmd/warrior-x-horde/commit/759b131
  - https://github.com/juninmd/warrior-x-horde/blob/master/src/game-lifecycle.ts
  - https://github.com/juninmd/warrior-x-horde/blob/master/src/games/agar/js/runtime.js
  - https://github.com/juninmd/warrior-x-horde/blob/master/src/arcade/app.ts
  - https://github.com/juninmd/warrior-x-horde/blob/master/tests/game-lifecycle.test.ts
  - https://github.com/juninmd/warrior-x-horde/blob/master/tests/e2e/arcade-menu.spec.ts
  - https://github.com/juninmd/warrior-x-horde/blob/master/AGENTS.md
  - https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#signal
---

O Warrior x Horde começou em 10 de abril de 2025 com um commit chamado "feat: init" e, no mesmo dia, outro chamado "feat: jogavel". Era um survivor de navegador: você arrasta um pelotão pela tela, passa por portais que multiplicam ou dividem o exército, e os soldados atiram sozinhos na horda. Vinte meses e quase seiscentos commits depois, ele tem dez capítulos, chefes em três fases, loja, skins, uma camada WebGL com PixiJS e build Android pelo Capacitor.

![Cartão do commit a3c66a4, de 10/04/2025: "feat: init", o primeiro commit do warrior-x-horde](/imagens/2026-12-20-tres-jogos-uma-aba/a3c66a4.png)

Durante todo esse tempo, a página era o jogo. Abria `juninmd.github.io/warrior-x-horde`, aparecia "Crowd Runner" no topo e o botão de jogar. Não existia "sair": fechar a aba era o fim da partida.

![Tela inicial antiga, antes da unificação: título "Crowd Runner", o cartão "Warrior X Horde", as instruções e o botão "Jogar agora"](/imagens/2026-12-20-tres-jogos-uma-aba/antes-crowd-runner.png)

## Três jogos procurando endereço

Junto dele entraram mais dois jogos de navegador no mesmo espírito, portados para dentro do repositório: um tower defense neon (o Neon Defense, feito em React com Tailwind e Canvas 2D) e uma arena no estilo agar.io (o Kernel.io, ou Neon-Phage, em JavaScript puro com Socket.IO opcional para multiplayer). Três jogos, três jeitos de montar a tela, três pilhas diferentes.

O caminho óbvio seria deixar cada um no seu canto, com seu link, e no máximo uma página de índice apontando para os três. Funciona, e ninguém precisa mexer em nada.

A escolha foi outra: uma página só, com um menu na raiz e os três jogos dentro dela. Isso entrou no commit `759b131`, em 20 de dezembro de 2026, e o tamanho do diff já conta parte da história: 190 arquivos, mais de 17 mil linhas adicionadas. A maior parte é o Neon Defense e o Kernel.io sendo portados para dentro de `src/games/`.

![Cartão do commit 759b131, de 20/12/2026: "feat(arcade): unifica Warrior x Horde, Neon Defense e Agar com menu inicial (#312)", 190 arquivos, +17.200 −429](/imagens/2026-12-20-tres-jogos-uma-aba/759b131.png)

O que uma página só compra é simples de listar: um endereço, um build, um PWA, uma pipeline de CI, um lugar para os testes E2E. E um menu que dá para mostrar para alguém sem explicar três links.

![Menu novo na raiz: "Escolha sua arena", com os cartões de Warrior x Horde, Tower Defense e Agar, cada um com um botão "Jogar agora"](/imagens/2026-12-20-tres-jogos-uma-aba/depois-menu.png)

## O jogo que achava que a página era dele

O problema aparece no rodapé do menu, numa frase pequena: "você pode voltar ao menu a qualquer momento". Voltar ao menu significa que um jogo precisa parar de existir sem que a página recarregue. E nenhum dos três tinha sido escrito para isso.

O `src/game.ts` do Warrior, antes do commit, tinha 1.105 linhas. Do meio para o fim do arquivo, solto no nível do módulo, estavam os `addEventListener`: clique e toque no canvas, botões de pausa e de configurações, `resize` e `orientationchange` na janela, `visibilitychange` e `keydown` no documento, `beforeinstallprompt`. Eles rodavam no momento em que o arquivo era importado e ficavam ali até a aba fechar. O laço do jogo se reagendava com `requestAnimationFrame(gameLoop)` em vários pontos, e a música começava com um `setTimeout` de meio segundo.

Numa página que é o jogo, isso tudo está certo. Num arcade, se eu só tirasse o canvas da tela e montasse o tower defense no lugar, o `keydown` do Warrior continuaria ouvindo o teclado, o laço continuaria pedindo frame, e um timer pendente poderia tocar a música de um jogo que já não está na tela. Some isso aos timers e ao `AudioContext` do Neon Defense e ao socket do Kernel.io, e cada ida e volta ao menu deixaria um pouco de lixo vivo.

## Um rastreador para tudo que o jogo liga

A saída foi tratar "o que o jogo ligou" como uma coisa que dá para contar e desligar de uma vez. O `src/game-lifecycle.ts` é uma classe pequena com um `AbortController` e três conjuntos: timeouts, intervals e frames. Ela oferece as mesmas funções que o navegador (`setTimeout`, `setInterval`, `requestAnimationFrame`, `addEventListener`), só que cada uma anota o que criou. O `addEventListener` passa o `signal` do controller nas opções, e o navegador remove o listener sozinho quando o sinal é abortado. O `destroy()` aborta o sinal e limpa os três conjuntos.

Depois disso, o trabalho no `game.ts` foi braçal: todo `requestAnimationFrame(gameLoop)` virou `gameLifecycle.requestAnimationFrame(gameLoop)`, todo listener solto foi para dentro de uma função `initWarriorGame()`, e nasceu um `teardownWarriorGame()`. Hoje são 46 chamadas passando pelo `gameLifecycle` no código do Warrior. O arquivo ainda se inicializa sozinho quando é aberto fora do arcade: ele checa se o `<html>` está marcado com `data-arcade-view="game"` e, se não estiver, chama o `initWarriorGame()` por conta própria.

O Kernel.io ganhou o mesmo rastreador em `src/games/agar/js/runtime.js`, com 27 chamadas passando por ele. Aqui fica um custo que eu prefiro anotar: são duas cópias quase idênticas da mesma ideia, uma em TypeScript e outra em JavaScript. Se uma ganhar uma correção, a outra precisa ganhar também, e nada no repositório obriga isso hoje. O Neon Defense escapou do rastreador porque é React: o adaptador desmonta a árvore com `root.unmount()`, chama o `destroy()` do motor e o `soundManager.destroy()` fecha o `AudioContext`.

Os três adaptadores seguem o mesmo contrato, definido em `src/arcade/types.ts`: `mount(container)` devolve um objeto com `destroy()`. Cada um injeta o próprio `<style data-arcade-style>` e o remove ao sair, para o CSS de um jogo não vazar para o outro. Os dados salvos também ficaram separados por prefixo no `localStorage`: `crowd*` para o Warrior, `neon-defense:*` para o tower defense, `neon_phage_*` para o Agar.

## O clique que chega antes do jogo

Tem um detalhe que só existe porque os jogos carregam sob demanda. Cada um é um `import()` separado, então entre clicar em "Jogar agora" e o jogo estar montado existe um intervalo. Se no meio dele eu clico em "☰ Menu", o jogo ainda vai terminar de carregar e tentar se montar num lugar que já não existe.

O `ArcadeApp` resolve isso com um contador. Toda troca de tela incrementa `sequence`, e o `showGame` guarda o número que tinha quando começou. Depois do `await` do carregamento, se o número mudou, ele desiste. Se mudou depois da montagem, ele chama o `destroy()` da instância que acabou de nascer. O adaptador do Warrior faz uma checagem parecida com `container.isConnected` depois do seu próprio `import()`, e o `game.ts` tem um `lifecycleGeneration` que sobe a cada init e a cada teardown.

Rodei os testes do ciclo de vida no commit da unificação. São oito, e dois deles cobrem exatamente esses cantos: um carrega um jogo, volta ao menu antes de o carregamento terminar e confere que a instância atrasada não sobreviveu; o outro simula um `requestAnimationFrame` que chama o callback na hora, que é o motivo de o rastreador do Warrior ter uma flag `active` para não anotar um frame que já rodou.

![Saída real de "npx vitest run tests/game-lifecycle.test.ts --reporter=verbose" no commit 759b131: 8 testes passando, entre eles "ignores stale loads and stale mount results"](/imagens/2026-12-20-tres-jogos-uma-aba/term-759b131.png)

## A regra que fica no AGENTS.md

O que mais pesa nessa decisão não é o commit, é o que ele obriga daqui para frente. O `AGENTS.md` do repositório ganhou uma linha que vale para mim e para qualquer agente que mexa no código: todo jogo precisa cancelar frames, timers e intervals, remover listeners globais, parar o áudio e tirar canvas e estilos no `destroy()`, e qualquer recurso novo passa pelo `GameLifecycle` ou pelo `gameRuntime`.

Antes, esquecer de remover um listener no Warrior não tinha consequência nenhuma, porque a página morria com o jogo. Agora tem. Um `window.addEventListener` escrito do jeito antigo num perk novo não quebra nenhum teste de unidade e só aparece como comportamento estranho depois de algumas idas e voltas ao menu. A regra escrita e os testes E2E do `tests/e2e/arcade-menu.spec.ts`, que abrem cada jogo, voltam ao menu procurando input fantasma e conferem que trocar de jogo cancela o laço do anterior, são o que eu tenho contra isso.

Troquei três endereços simples por um endereço com disciplina. Para quem abre o link, a diferença é um menu bonito e um botão "☰ Menu" no canto. Para o código, é a primeira vez em vinte meses que o Warrior x Horde precisou saber ir embora.
