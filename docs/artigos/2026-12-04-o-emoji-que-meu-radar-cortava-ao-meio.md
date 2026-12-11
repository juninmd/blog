---
title: "O emoji que meu radar cortava ao meio"
description: "Numa madrugada, o Rolê Radar ganhou dois consertos de uma linha sobre texto: um corte de 2000 caracteres que partia emoji no meio e um decodificador de HTML que desfazia escape demais. Os dois nascem da mesma ideia errada: achar que string é uma fila simples de letras."
date: 2026-12-04
categoria: artigos
formato: bug
tags: [role-radar, typescript, bun, unicode, html, scraping]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/role-radar
  - https://github.com/juninmd/role-radar/commit/45add8d
  - https://github.com/juninmd/role-radar/commit/738722f
  - https://github.com/juninmd/role-radar/commit/cb3258f
  - https://github.com/juninmd/role-radar/commit/9d125f1
  - https://github.com/juninmd/role-radar/blob/main/src/sources/article.ts
  - https://github.com/juninmd/role-radar/blob/main/src/extract.ts
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#utf-16_characters_unicode_code_points_and_grapheme_clusters
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/roteiro.md
---

O [Rolê Radar](https://github.com/juninmd/role-radar) é o meu radar de entretenimento para Franca, Ribeirão Preto e região. Ele junta uns 30 raspadores de bilheterias e agendas, mais feeds RSS, joga tudo num SQLite, passa por uma curadoria com IA e entrega um resumo diário no Telegram e um painel web. É Bun com TypeScript, sem framework pesado.

Projeto que vive de raspar texto dos outros tem um inimigo que não aparece em nenhum diagrama: o próprio texto. Na madrugada de 4 de dezembro, entre 1h e 3h30, entraram quatro commits pequenos no repositório, todos saídos de uma sessão do Claude Code. Dois deles mexem em uma linha cada e contam a mesma história. É sobre esses dois que eu quero falar.

## O corte de 2000 caracteres

Quando uma notícia parece falar de um evento, o radar busca a matéria original e guarda o corpo dela para a curadoria ler. Esse corpo tem teto: `MAX_BODY = 2000`. O código cortava assim:

```ts
return text.slice(0, MAX_BODY);
```

Parece inofensivo. Só que, em JavaScript, `length` e `slice` não contam letras. Contam unidades de código UTF-16. A maioria dos caracteres que eu uso cabe em uma unidade, inclusive "ç" e "ã". Emoji não: 🎸 ocupa duas, um par de "surrogates". Se o corte de 2000 cai exatamente entre as duas metades, sobra meio emoji no fim da string. Meio emoji não é nada. Quando aquilo vira UTF-8 para ir para o banco ou para a rede, vira o caractere de substituição, aquele losango com interrogação.

E matéria de entretenimento tem emoji de sobra. Divulgação de show, de stand-up, de festa. O corte cego ia acertar o meio de um mais cedo ou mais tarde.

O commit [45add8d](https://github.com/juninmd/role-radar/commit/45add8d) trocou os três pontos de corte do `articleText` por:

```ts
return Array.from(text).slice(0, MAX_BODY).join("");
```

`Array.from` numa string percorre por *code point*, não por unidade UTF-16. O par de surrogates do 🎸 vira um item só, e o corte nunca mais separa as metades.

![Cartão do commit 45add8d, de 4 de dezembro de 2026, no role-radar: "Corta corpo de matéria sem quebrar emoji", trocando três slice por Array.from em src/sources/article.ts](/imagens/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/45add8d.png)

Para ver isso funcionando, rodei as duas expressões (a de antes e a de depois do commit) num texto curto, com o teto em 11 para o corte cair em cima do emoji:

![Saída real de "bun corte.ts": a frase "Show hoje 🎸 no Teatro" tem length 22 e 21 code points; slice(0, 11) devolve "Show hoje \ud83c", que vira 13 bytes em UTF-8; Array.from devolve "Show hoje 🎸"; num emoji de família com ZWJ, Array.from ainda corta e só o Intl.Segmenter mantém o emoji inteiro](/imagens/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/term-45add8d.png)

A linha do "antes" mostra o `\ud83c` sozinho, a metade de cima do 🎸. Os 13 bytes em UTF-8 são os 10 da parte "Show hoje " mais 3 do caractere de substituição. A linha do "depois" mostra o violão inteiro.

### O conserto ainda não é o fim

As duas últimas linhas daquela saída são o que eu mais gosto de olhar. Tem emoji que é feito de vários code points colados por um caractere invisível, o ZWJ. A família 👨‍👩‍👧 é um homem, uma mulher e uma menina juntos. `Array.from` separa isso em cinco pedaços. Se o corte cai no meio, sobra só o 👨. Não é lixo como o surrogate solto, mas também não é o que estava escrito.

Quem conta "o que uma pessoa enxerga como um caractere" é o `Intl.Segmenter` com `granularity: "grapheme"`. Na mesma saída ele mantém a família inteira.

Para o radar, isso é aceitável: o corpo serve de contexto para a curadoria, não é exibido para ninguém, e trocar um emoji de família por um homem sozinho não muda se o evento é em Franca ou em Curitiba. Mas é bom saber onde está a próxima borda.

E tem outra coisa que eu achei relendo o código: o mesmo corpo, quando entra no prompt da curadoria em `src/extract.ts`, ainda passa por um `it.body.slice(0, 900)`. Ou seja, o corte de 2000 agora é seguro, e logo depois o texto é cortado de novo em 900, do jeito antigo. Fica anotado.

## O `&amp;quot;` que virava aspas

O segundo commit é ainda menor. A fonte da Minha Entrada tem um `decode` caseiro para limpar título e local dos eventos que vêm em HTML:

```ts
.replace(/&amp;/g, "&")
.replace(/&quot;/g, '"')
.replace(/&#0?39;/g, "'")
```

O problema é a ordem. Pensa num título que, no HTML, está escrito como `&amp;quot;`. O que isso significa, em texto, é literalmente `&quot;`, porque `&amp;` é o escape do `&`. Uma camada de escape, uma camada de decodificação.

Mas o código decodificava `&amp;` primeiro. Aí `&amp;quot;` virava `&quot;`, e a linha seguinte, sem saber de nada, transformava esse `&quot;` recém-criado em aspas. Duas camadas desfeitas onde só existia uma.

O commit [738722f](https://github.com/juninmd/role-radar/commit/738722f) só move o `&amp;` para o fim da cadeia:

![Cartão do commit 738722f, de 4 de dezembro de 2026, no role-radar: correção da decodificação de aspas escapadas na Minha Entrada, movendo o replace do e-comercial para o fim da cadeia em src/sources/minhaentrada.ts](/imagens/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/738722f.png)

Copiei as duas versões da função direto dos commits e rodei com um título de teste:

![Saída real de "bun decode.ts": o mesmo título com aspas escapadas duas vezes sai com aspas de verdade na versão antiga, que decodificava duas camadas, e com a entidade de aspas visível na versão nova, que decodifica uma camada só](/imagens/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/term-738722f.png)

Na versão antiga, o resultado parece até mais bonito. Esse é o perigo: decodificar demais costuma produzir texto que *parece* certo. Só que ele não é o que a página dizia. A regra de bolso que eu tiro daqui é que `&amp;` sempre vai por último quando se decodifica na mão, e por primeiro quando se codifica. Melhor ainda seria não decodificar na mão, mas um `decode` de seis linhas numa fonte entre trinta é exatamente o tipo de coisa que nasce e fica.

## Os outros dois da mesma madrugada

Para registro, a mesma sessão fez mais dois consertos que não são sobre texto, mas têm a mesma cara de "uma linha que faltava":

- [cb3258f](https://github.com/juninmd/role-radar/commit/cb3258f): quando o `getUpdates` do Telegram respondia com erro (o comentário no código cita 409, de outra instância, e 429), o laço do bot tentava de novo sem pausa nenhuma. Agora ele espera 5 segundos.
- [9d125f1](https://github.com/juninmd/role-radar/commit/9d125f1): a fonte do Guichê Web buscava pelas cidades da região, mas confiava na cidade que vinha da API. Um evento de Curitiba (o exemplo está no próprio comentário) entrava no radar de Franca. Agora passa pelo `inRegion` como as outras.

Um detalhe que me fez rir: os quatro PRs têm um segundo commit igual, "remove node_modules symlink committed by mistake". A sessão comitou o mesmo link simbólico quatro vezes e apagou quatro vezes.

## O que fica

Os dois bugs de texto têm a mesma raiz. Eu tratei string como se fosse uma fila simples de letras, onde cortar em qualquer ponto é seguro e substituir em qualquer ordem dá no mesmo. Não é. Texto tem camadas: bytes, unidades UTF-16, code points, grafemas, e por cima ainda pode ter escape de HTML. Cada operação precisa saber em qual camada está.

Na prática, o que eu levo para os próximos raspadores:

**Cortar texto é escolher uma unidade.** `slice` corta unidade UTF-16. `Array.from` corta code point. `Intl.Segmenter` corta o que a pessoa vê. Escolher sem pensar é escolher a primeira.

**Escape tem ordem.** Uma camada codificada pede exatamente uma camada decodificada, com o `&` por último.

**Texto bonito não prova nada.** As duas versões antigas produziam saídas que pareciam razoáveis. Foi preciso olhar a borda, o emoji no ponto exato do corte e o `&amp;quot;` de propósito, para ver o erro.

Nenhum desses commits tem mais de seis linhas de diff. E eu desconfio que, num projeto com trinta fontes de HTML, ainda tem mais algum `slice` esperando o emoji certo.
