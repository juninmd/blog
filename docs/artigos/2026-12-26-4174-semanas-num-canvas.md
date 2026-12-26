---
title: "4.174 semanas num canvas só"
description: "Meu painel estoico desenhava uma vida de 80 anos com um elemento HTML por semana. Virou um canvas, ganhou 14 semanas que faltavam, e eu medi o que ficou mais leve e o que não ficou."
date: 2026-12-26
categoria: artigos
formato: decisao
repo: super-man
tags: [super-man, react, canvas, dom, performance, estoicismo]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/super-man
  - https://github.com/juninmd/super-man/commit/d3bcc9f
  - https://github.com/juninmd/super-man/commit/b54cee0
  - https://github.com/juninmd/super-man/blob/464d629/src/components/MementoMori.tsx
  - https://github.com/juninmd/super-man/blob/b54cee0/src/components/LifeGrid.tsx
  - https://github.com/juninmd/super-man/blob/b54cee0/src/lib/life.ts
capa: /imagens/2026-12-26-4174-semanas-num-canvas/grade-b54cee0.png
---

A última semana do ano é uma boa hora para olhar um calendário, e o mais incômodo que eu tenho fica no [super-man](https://github.com/juninmd/super-man), meu painel de estoicismo e disciplina. A seção se chama Memento Mori. Você informa a data de nascimento e ela desenha uma vida de 80 anos, um quadradinho por semana. As semanas vividas ficam num cinza um pouco mais claro, a atual pulsa em laranja e as que faltam quase somem no fundo.

![Memento Mori no commit b54cee0 para uma data de nascimento de exemplo, 1º de janeiro de 2000: 1.408 semanas vividas, 2.766 restantes e a grade com a semana atual em laranja](/imagens/2026-12-26-4174-semanas-num-canvas/grade-b54cee0.png)

Nesta madrugada essa grade foi refeita. Por fora, quase não dá para notar. Por dentro, ela deixou de ser milhares de elementos HTML e virou um único `<canvas>`. Compilei a versão de antes e a de depois para ver o que essa troca comprou.

## O comentário que dizia que estava tudo bem

A seção nasceu em 29 de janeiro, num commit do Jules, o agente de código do Google.

![Commit d3bcc9f do super-man, de janeiro de 2026: "feat: add Memento Mori life calendar component"](/imagens/2026-12-26-4174-semanas-num-canvas/d3bcc9f.png)

A descrição promete "optimized grid rendering for performance". O código fazia um laço de 4.160 voltas e criava uma `<div>` em cada uma, com dica de texto, transição e efeito ao passar o mouse. Logo abaixo, um comentário se defendia: 4.000 nós são aceitáveis para navegadores modernos.

O comentário não estava errado. A página abria e funcionava. Havia até um cuidado de verdade ali: a grade era protegida com `memo`, para o cronômetro ao lado não refazer todos os quadradinhos a cada segundo.

Só que "aceitável" foi decidido sem olhar para o resto da página. Contei os elementos com uma data já preenchida: eram 5.304 no total, e 4.199 estavam na seção Memento Mori. Quatro em cada cinco elementos do meu painel eram bolinhas de seis pixels.

## Uma pintura e um elemento

O [commit de hoje](https://github.com/juninmd/super-man/commit/b54cee0) pinta todas as semanas num canvas, menos uma.

![Commit b54cee0 do super-man, de 26 de dezembro de 2026: "perf(memento-mori): draw the life grid on one canvas (#94)"](/imagens/2026-12-26-4174-semanas-num-canvas/b54cee0.png)

A exceção é a semana atual, que continua sendo uma `<div>` posicionada por cima. Ela pulsa, e animar dentro do canvas exigiria redesenhar a cada quadro. Como elemento, a animação segue por conta do CSS e o canvas fica parado.

Em troca, o canvas não faz nada sozinho. Com `flex-wrap`, o navegador quebrava as linhas e centralizava a última. Agora existe uma função que calcula quantas colunas cabem e onde fica cada semana, um observador que percebe a mudança de largura e uma conta para a tela de alta densidade não sair borrada. O que era uma classe de CSS virou conta, com teste próprio.

## O que os números mostram

Rodei as duas versões sete vezes no Chromium, sem placa de vídeo, em duas larguras de tela. Os tempos são medianas do trabalho da thread principal nesta máquina, então servem para comparar uma versão com a outra, não para prever o seu celular.

| Medida | Antes | Depois |
| --- | --- | --- |
| Elementos na página | 5.304 | 1.147 |
| Elementos na seção | 4.199 | 42 |
| Estilo e layout ao abrir, tela de 390 px | 53 ms | 43 ms |
| Estilo e layout em 20 mudanças de largura, 390 px | 156 ms | 98 ms |
| Trabalho total nessas 20 mudanças, 1.280 px | 331 ms | 129 ms |
| Trabalho total nessas 20 mudanças, 390 px | 316 ms | 370 ms |
| Trabalho total em 5 s parado, 390 px | 72 ms | 81 ms |

A contagem de elementos despencou. O tempo, nem tanto. Abrir a página ficou 10 ms mais rápido, o que ninguém percebe. Parado na seção, deu praticamente empate, porque o `memo` antigo já fazia a parte dele.

A penúltima linha é a que eu não esperava. Na largura de celular, redimensionar custou um pouco mais com o canvas. O navegador trabalha menos com estilo e layout, mas o código repinta as 4.173 bolinhas uma por uma a cada largura nova. Na tela larga a troca compensou com folga; na estreita, não. Como um celular muda de largura basicamente quando é girado, eu aceito.

Se me perguntassem só pelo tempo de abertura, eu diria que não valia o trabalho. O ganho que justifica a troca é a página não carregar mais quatro mil elementos que nenhuma outra seção usa.

## Faltavam 14 semanas

O mesmo commit consertou algo que me interessa mais que os milissegundos. A versão antiga calculava a vida como 80 × 52, ou 4.160 semanas. Mas 52 semanas dão 364 dias. O ano tem um a mais, às vezes dois, e em 80 anos essa sobra vira 14 semanas. O número certo é 4.174, e conferi que ele vale para qualquer nascimento entre 1930 e hoje.

O cronômetro ao lado tinha o erro oposto. Ele usava a data certa do aniversário de 80 anos, só que dividia o tempo em anos de 365 dias, sem bissextos. Para quem nasceu em 1º de janeiro de 2000, sobravam 13 dias inventados: 53 anos e 18 dias, em vez de 53 anos e 5 dias.

Cada conta sozinha parecia razoável. Juntas, no mesmo cartão, elas se contradiziam. Testei com alguém que faz 80 anos em 15 de fevereiro:

![Versão antiga, commit 464d629, com nascimento em 15 de fevereiro de 1947: o cronômetro mostra 50 dias restantes, o contador mostra zero semanas e a grade não tem semana atual](/imagens/2026-12-26-4174-semanas-num-canvas/tela-464d629.png)

Restam 50 dias, e zero semanas. A grade está inteira apagada, sem nenhum ponto laranja. Por mais de três meses antes dos 80, o painel diria a essa pessoa que o tempo dela já tinha acabado, enquanto o cronômetro ao lado continuava correndo.

![Versão nova, commit b54cee0, com a mesma data: 50 dias, sete semanas restantes e o ponto laranja perto do fim da última linha](/imagens/2026-12-26-4174-semanas-num-canvas/tela-b54cee0.png)

Agora são sete semanas, e o ponto está lá, com mais alguns à frente.

## O que saiu da tela

A troca teve custo visível. Antes, passar o mouse sobre um quadradinho futuro o clareava, e cada um tinha uma dica: "Past", "This Week" ou "Future". No canvas só a semana atual manteve a dela. Pixel pintado não sabe que é uma semana.

Não sinto falta. Uma dica que diz "Future" 2.765 vezes não informa nada. No lugar dela entrou uma descrição única para leitor de tela, com as semanas vividas e o total, que é o que a grade inteira quer dizer.

Se um dia eu quiser clicar numa semana e anotar o que aconteceu nela, essa decisão vai cobrar: vou precisar traduzir a posição do clique em semana e resolver a navegação por teclado, coisas que um elemento por semana facilita. Por enquanto o Memento Mori é só para olhar.

Na grade de exemplo, a semana que vem é a de número 1.410. No canvas ela já está pintada, no mesmo cinza quase apagado de todas as outras que faltam.
