---
title: "No meu código, o dia acabava às 21h"
description: "Em dois projetos diferentes, o vagas-franca e o Pobre Lingo, o mesmo bug: o 'hoje' era calculado em UTC. Em Franca, isso faz o dia virar às 21h. Uma vaga que encerrava hoje sumia três horas antes e a palavra do dia trocava antes da novela acabar."
date: 2026-11-30
categoria: artigos
formato: bug
tags: [vagas-franca, pobre-lingo, fuso-horario, utc, javascript, datas, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/vagas-franca
  - https://github.com/juninmd/vagas-franca/commit/9ac9de3
  - https://github.com/juninmd/vagas-franca/blob/main/src/digest.ts
  - https://github.com/juninmd/pobre-lingo
  - https://github.com/juninmd/pobre-lingo/commit/04d4a9b
  - https://github.com/juninmd/pobre-lingo/commit/b766f2f
  - https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-11-30-meu-dia-acabava-as-21h/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-11-30-meu-dia-acabava-as-21h/roteiro.md
---

Tem uma linha de JavaScript que eu já escrevi mais vezes do que gostaria de admitir:

```ts
new Date().toISOString().slice(0, 10)
```

Ela devolve `2026-11-30`, bonitinho, no formato que o banco gosta e que ordena sozinho. Parece a forma mais curta de perguntar "que dia é hoje?". Só que ela não responde isso. Ela responde "que dia é hoje **em Greenwich**". E Franca fica em UTC-3.

Na prática, isso quer dizer que, para o meu código, o dia acabava às 21h.

Em novembro esse bug apareceu duas vezes, em dois projetos que não têm nada a ver um com o outro. Num deles com um efeito sério, no outro com um efeito quase cômico. Vale contar os dois juntos, porque o padrão é o mesmo.

## Vagas que encerravam três horas antes

O [vagas-franca](https://github.com/juninmd/vagas-franca) é um bot que coleta as vagas de emprego abertas em Franca e região, de várias fontes, e publica um resumo diário no Telegram. Desde o fim de outubro ele também tem uma página web para consultar tudo: busca, filtros por área e contrato, ordenação por salário. Cada cartão mostra há quanto tempo a vaga foi publicada ("hoje", "ontem", "há 3 dias") e, quando o anúncio tem prazo, um selo de "encerra hoje" ou "encerra amanhã", marcado como urgente.

Esses rótulos dependiam de uma função chamada `hojeIso`, e ela era exatamente aquela linha:

```ts
export const hojeIso = (agora = new Date()) => agora.toISOString().slice(0, 10);
```

O curioso é que o lado do servidor estava certo. O `src/digest.ts`, que monta o post do Telegram, sempre calculou o dia com `toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" })`. O fuso estava escrito ali, explícito. Mas a página web nasceu depois, com a própria função de formatação, e ninguém levou o fuso junto.

O resultado ficou descrito no commit [9ac9de3](https://github.com/juninmd/vagas-franca/commit/9ac9de3), de 20 de novembro: a partir das 21h em Franca, a página já achava que era amanhã. Uma vaga publicada hoje aparecia como "ontem". E uma vaga com prazo terminando hoje simplesmente perdia o selo de "encerra hoje", três horas antes da hora.

![Cartão do commit 9ac9de3 do vagas-franca, de 20/11/2026: hojeIso passa a usar o calendário local em vez de UTC, porque às 21h em Franca a página já achava que era o dia seguinte](/imagens/2026-11-30-meu-dia-acabava-as-21h/9ac9de3.png)

Esse é o efeito sério. Quem procura emprego à noite, depois do trabalho ou depois de deixar os filhos dormindo, é justamente quem mais precisa de um "encerra hoje" piscando na tela. E era exatamente nesse horário que ele sumia.

Para ver com os próprios olhos, eu rodei a função de antes e a de depois do commit, com o relógio em 20 de novembro às 23h30 no horário de Franca, e pedi o rótulo de uma vaga com prazo no próprio dia 20:

![Saída real no terminal: com o código de antes do commit 9ac9de3, às 23h30 de 20/11 o hojeIso devolve 2026-11-21 e o rótulo do prazo vira null; com o código depois do commit, devolve 2026-11-20 e o rótulo é "encerra hoje", urgente](/imagens/2026-11-30-meu-dia-acabava-as-21h/term-9ac9de3.png)

O `null` ali é o selo desaparecendo. Para a função antiga, o prazo era "ontem", e prazo vencido não ganha rótulo.

O conserto é pequeno: montar a data com `getFullYear()`, `getMonth()` e `getDate()`, que leem o calendário de quem está olhando a página, em vez de pedir a string ISO, que é sempre UTC. Veio junto um teste que fixa `TZ=America/Sao_Paulo` e confere justamente o caso das 23h30.

## A palavra do dia que trocava antes da novela acabar

O [Pobre Lingo](https://github.com/juninmd/pobre-lingo) é meu app gratuito de inglês para quem fala português. No painel tem uma "palavra do dia" e uma dica diária do nível do usuário. A escolha é determinística: pega o número do dia e usa como índice na lista.

O número do dia era assim:

```ts
words[Math.floor(Date.now() / DAY_MS) % words.length]
```

`Date.now()` conta milissegundos desde a meia-noite de 1º de janeiro de 1970, **em UTC**. Dividir por 86.400.000 dá o dia em UTC. De novo: no Brasil, ele vira às 21h. A pessoa estudava à noite, via uma palavra, voltava meia hora depois e a palavra do dia já era outra. A dica diária, em `getDailyTip`, fazia a mesma conta.

O que me incomoda nesse caso é que o próprio repositório já tinha a resposta. Em outubro, no commit [b766f2f](https://github.com/juninmd/pobre-lingo/commit/b766f2f), uma revisão geral do app criou o `localDay`, um helper que monta a data a partir do calendário local, e passou a usá-lo nas chaves de sequência de estudo e de recompensa diária. Ou seja: a ofensiva de dias seguidos virava à meia-noite certa. A palavra do dia, não.

O conserto, no commit [04d4a9b](https://github.com/juninmd/pobre-lingo/commit/04d4a9b), de 22 de novembro, criou um `localDayNumber` em cima do `localDay` que já existia e trocou as duas contas para usá-lo.

![Cartão do commit 04d4a9b do Pobre Lingo, de 22/11/2026: a palavra do dia e a dica diária passam a virar à meia-noite local, usando localDayNumber em vez do dia UTC](/imagens/2026-11-30-meu-dia-acabava-as-21h/04d4a9b.png)

Rodando a conta antiga e a nova em três momentos, no horário de Brasília, dá para ver exatamente onde a virada acontecia:

![Saída real no terminal: às 20h59 de 21/11 a conta antiga e a nova dão o mesmo índice, 20778; às 21h01 a antiga já pula para 20779 e a nova continua em 20778; à meia-noite e um de 22/11 as duas dão 20779](/imagens/2026-11-30-meu-dia-acabava-as-21h/term-04d4a9b.png)

Às 20h59, as duas concordam. Às 21h01, a antiga já foi para o dia seguinte. A nova só vai à meia-noite.

## Por que esse bug não aparece

O que os dois casos têm em comum é que o bug é invisível durante o dia. Quem desenvolve testa de tarde, o CI roda em UTC, onde a conta antiga está sempre "certa", e a tela mostra exatamente o que se espera. Só quem usa o app entre 21h e meia-noite vê o problema, e quem vê raramente reporta: a palavra mudou, e daí?

Algumas coisas que eu tirei disso:

**Data de calendário e instante são tipos diferentes.** `toISOString()` é ótimo para registrar *quando* algo aconteceu: o `ingest.ts` do vagas-franca grava `new Date().toISOString()` e está certo em fazer isso. Mas "que dia é hoje" depende de *onde* você está. Misturar os dois só porque ambos começam com `2026-11-30` é o erro.

**Quando o fuso importa, escreve o fuso.** O `digest.ts` do vagas-franca diz `America/Sao_Paulo` com todas as letras e nunca teve esse problema. A página web, que confiava no padrão do `Date`, teve.

**O helper certo não adianta se só metade do código usa.** No Pobre Lingo o `localDay` existia havia mais de um mês. O que faltou foi procurar as outras contas de "dia" que não passavam por ele.

**O teste precisa morar no horário ruim.** Os dois consertos vieram com teste em horário de Brasília depois das 21h: 23h30 no vagas-franca, 22h30 no Pobre Lingo. Um teste às 15h passaria com o código quebrado.

Agora, sempre que eu vejo `toISOString().slice(0, 10)` num diff, eu paro e pergunto: isso é um instante ou um dia? Se for um dia, de quem?

## Fontes

- vagas-franca, commit [9ac9de3](https://github.com/juninmd/vagas-franca/commit/9ac9de3): "compute today from the local calendar, not UTC"
- vagas-franca, [`src/digest.ts`](https://github.com/juninmd/vagas-franca/blob/main/src/digest.ts), que já usava `America/Sao_Paulo`
- Pobre Lingo, commit [b766f2f](https://github.com/juninmd/pobre-lingo/commit/b766f2f): revisão geral que criou o `localDay` para sequência e recompensa diária
- Pobre Lingo, commit [04d4a9b](https://github.com/juninmd/pobre-lingo/commit/04d4a9b): "roll the word of the day over at local midnight"
- MDN, [`Date.prototype.toISOString()`](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString): a string é sempre em UTC
