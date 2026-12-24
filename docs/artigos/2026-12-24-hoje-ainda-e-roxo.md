---
title: "Hoje ainda é roxo: 41 anos de calendário litúrgico em 239 linhas"
description: "O selo do meu app de Evangelho marcava a 22ª Semana do Tempo Comum todo dia, inclusive no Natal. Agora ele calcula a data, e eu comparei a conta com o romcal, dia a dia, de 2020 a 2060."
date: 2026-12-24
categoria: artigos
formato: comparacao
repo: evangelho-do-dia
tags: [evangelho-do-dia, calendario-liturgico, natal, romcal, typescript, expo]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/evangelho-do-dia
  - https://github.com/juninmd/evangelho-do-dia/commit/e49a544
  - https://github.com/juninmd/evangelho-do-dia/commit/7c390b8
  - https://github.com/juninmd/evangelho-do-dia/blob/7c390b8/services/liturgical-calendar.ts
  - https://github.com/juninmd/evangelho-do-dia/blob/7c390b8/tests/liturgical-calendar.test.mjs
  - https://github.com/romcal/romcal
  - https://gcatholic.org/calendar/2025/BR-pt
  - https://gcatholic.org/calendar/2026/BR-pt
  - https://gcatholic.org/calendar/2029/BR-pt
  - https://gcatholic.org/calendar/2030/BR-pt
  - https://diocese-sjc.org.br/wp-content/uploads/2025/11/24-de-dezembro-de-2025-Natal-de-Nosso-Senhor-Missa-da-Noite.pdf
capa: /imagens/2026-12-24-hoje-ainda-e-roxo/7c390b8.png
---

Hoje é 24 de dezembro, quinta-feira, 4ª Semana do Advento, cor roxa. Amanhã é Natal do Senhor, cor branca. Até a noite de ontem, o meu app [Evangelho do Dia](https://github.com/juninmd/evangelho-do-dia) diria a mesma coisa para os dois dias: 22ª Semana do Tempo Comum, verde.

![Tela do Evangelho do Dia no commit ddd05e7, aberta em 24 de dezembro de 2026: o selo verde diz "22ª Semana do Tempo Comum, Ano B / Par"](/imagens/2026-12-24-hoje-ainda-e-roxo/ui-ddd05e7.png)

O print é do app como estava antes do conserto, compilado e aberto hoje. A data no topo está certa. O selo logo abaixo está em setembro.

## O selo parado em setembro

O selo nasceu em [3 de setembro](https://github.com/juninmd/evangelho-do-dia/commit/e49a544), junto com a reforma visual do app. E naquele dia a semana estava certa: 3 de setembro de 2026 caiu mesmo na 22ª Semana do Tempo Comum, com o verde correto. Só que o texto foi escrito dentro de cada uma das três leituras do app, como se fosse parte do Evangelho. No domingo seguinte já tinha vencido.

O ciclo nem chegou a valer. O selo dizia "Ano B / Par", e setembro de 2026 era Ano A. Fiz a conta para saber quando o selo inteiro bate com o calendário: na primeira semana de setembro de 2024, antes de ele existir, e de novo de 2 a 7 de setembro de 2030.

O [commit de ontem à noite](https://github.com/juninmd/evangelho-do-dia/commit/7c390b8) tirou esses campos das leituras e passou a calcular tudo pela data, num arquivo só, `liturgical-calendar.ts`, de 239 linhas e sem dependência nova.

![Cartão do commit 7c390b8, de 23 de dezembro de 2026: tempo litúrgico, cor e ciclo passam a ser calculados pela data](/imagens/2026-12-24-hoje-ainda-e-roxo/7c390b8.png)

## Duas âncoras e muita exceção

A base é pequena. O Natal é fixo, e o Advento começa no quarto domingo antes dele. A Páscoa sai de um algoritmo conhecido, só com divisão inteira e resto. Dela se conta para trás até as Cinzas (46 dias) e para a frente até Pentecostes (49 dias).

O Tempo Comum ocupa o que sobra, em dois pedaços. O primeiro conta para a frente, a partir do Batismo do Senhor. O segundo conta de trás para a frente: a última semana antes do Advento é sempre a 34ª, e a numeração recua daí até Pentecostes.

O resto do arquivo é briga de precedência: a festa que cede ao domingo, a solenidade que foge da Semana Santa, a que o Brasil transfere para o domingo. É a parte em que é fácil errar sem perceber, porque o erro só aparece num dia específico de um ano específico.

![Tela do Evangelho do Dia no commit 7c390b8, aberta em 24 de dezembro de 2026: o selo roxo diz "4ª Semana do Advento, Ano B / Ímpar"](/imagens/2026-12-24-hoje-ainda-e-roxo/ui-7c390b8.png)

## Uma segunda opinião

Os testes do repositório cobrem datas escolhidas e uma regra geral: o Tempo Comum nunca volta uma semana e sempre termina na 34ª, de 2020 a 2060. É bom, mas teste escrito junto com o código tende a repetir o que o código já pensa.

Então a conta foi confrontada com o [romcal](https://github.com/romcal/romcal), uma biblioteca JavaScript que gera o calendário romano e tem um pacote para o Brasil. Configurei Epifania e Ascensão no domingo, como aqui, porque no romcal isso é opção e vem desligado. Depois comparei os mesmos 41 anos, dia por dia.

![Saída do terminal comparando o calendário do app com o romcal de 2020 a 2060: 14.976 dias com o ciclo igual, cor igual em 12.292 de 12.427 dias comparados e a lista das 135 diferenças](/imagens/2026-12-24-hoje-ainda-e-roxo/term-7c390b8.png)

O ciclo bateu em todos os 14.976 dias. Na cor, deixei de fora 2.549 dias de memória de santo, que o app não mostra de propósito. Nos 12.427 que sobraram, a cor foi a mesma em 12.292, ou 98,9%.

As 135 diferenças cabem em poucas linhas. A maior parte, 82, é o mesmo par de dias repetido a cada ano: Quinta-feira Santa e Sábado Santo. O romcal dá roxo para a quinta e nenhuma cor para o sábado, e o app dá branco para os dois. Uma cor por dia é pouco para uma quinta que muda de cara entre a manhã e a missa da noite. Isso é limite do selo, e não conta errada de um dos lados.

## Os 53 dias em que alguém errou

Sobram 53 dias em que os dois discordam sobre qual celebração cai na data. Para desempatar, abri uma terceira fonte, o calendário do Brasil no GCatholic:

| Caso | App | romcal | GCatholic |
| --- | --- | --- | --- |
| São Pedro e São Paulo, 2026 | 28 de junho | 5 de julho | [28 de junho](https://gcatholic.org/calendar/2026/BR-pt) |
| Todos os Santos, 2025 | sábado, 1º de novembro | domingo, 2 de novembro | [1º de novembro](https://gcatholic.org/calendar/2025/BR-pt) |
| Imaculada Conceição, 2030 | domingo, 8 de dezembro | segunda, 9 de dezembro | [8 de dezembro](https://gcatholic.org/calendar/2030/BR-pt) |

Nos três, o desempate ficou com o app. Cada linha é uma amostra de um tipo de diferença, e os três tipos somam 48 dos 53 dias. Os outros cinco são transferências raras de São João Batista e da Anunciação, e esses eu não conferi no GCatholic.

Também não dá para sair dizendo que 239 linhas ganharam de uma biblioteca. O romcal cobre calendários de vários países e as memórias de santos, e a versão que usei é de desenvolvimento, a 3.0.0-dev.150. O meu arquivo só precisa saber o Brasil, e só precisa preencher um selo. O que a comparação me deu foi uma lista curta de datas para olhar com calma, em vez de 41 anos.

Uma das minhas próprias rodadas errou antes disso. Na primeira, esqueci de ligar a Epifania e a Ascensão no domingo, e apareceram diferenças que eram só da minha configuração, como São Matias em 14 de maio de 2026 contra a Ascensão. Se eu tivesse parado ali, teria acusado a biblioteca de um erro meu.

## Hoje à noite

Tem uma diferença que nenhuma das duas contas mostra, e ela acontece daqui a algumas horas. A missa desta noite já é a do Natal: o folheto da [Missa da Noite](https://diocese-sjc.org.br/wp-content/uploads/2025/11/24-de-dezembro-de-2025-Natal-de-Nosso-Senhor-Missa-da-Noite.pdf) do ano passado, da diocese de São José dos Campos, é datado de 24 de dezembro e traz a solenidade no título. O app vira o dia à meia-noite do celular. Quem abrir às oito da noite, voltando da igreja, ainda vai ver roxo.

E amanhã o selo vai estar certo em cima do texto errado:

![Tela do Evangelho do Dia no commit 7c390b8, na aba Amanhã: o selo dourado diz "Natal do Senhor, Ano B / Ímpar", acima da leitura de São Mateus 11, 28-30](/imagens/2026-12-24-hoje-ainda-e-roxo/ui-7c390b8-amanha.png)

O app tem três leituras fixas e gira entre elas pelo dia do ano. No Natal calhou "Vinde a mim, todos vós que estais cansados". O README avisa que não é o Evangelho oficial do dia, mas um selo que agora acerta a data deixa essa falta mais visível do que o verde de setembro deixava. A leitura da Missa da Noite é Lucas 2, 1-14, a do menino na manjedoura. Se for para o app ganhar uma quarta leitura, já sei qual é e em que dia ela entra.

Feliz Natal.
