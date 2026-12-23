---
title: "Copa de 2026, 104 jogos depois: a nota do meu palpiteiro"
description: "Fiz um bot de Telegram para a Copa com a Copa já rolando. Cinco meses depois da final, rodei o modelo do primeiro dia e o de hoje nos 104 jogos, e descobri que Irã, Cabo Verde e Costa do Marfim entraram na conta como times desconhecidos."
date: 2026-12-23
categoria: artigos
formato: retrospectiva
repo: worldcup-tracker
tags: [worldcup-tracker, copa-2026, elo, poisson, telegram, retrospectiva]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/worldcup-tracker
  - https://github.com/juninmd/worldcup-tracker/commit/d152a47
  - https://github.com/juninmd/worldcup-tracker/commit/720380d
  - https://github.com/juninmd/worldcup-tracker/commit/fa5a110
  - https://github.com/juninmd/worldcup-tracker/commit/e12d4a5
  - https://github.com/juninmd/worldcup-tracker/commit/4ad36ab
  - https://github.com/juninmd/worldcup-tracker/commit/581c219
  - https://github.com/juninmd/worldcup-tracker/commit/add6cb6
  - https://github.com/juninmd/worldcup-tracker/blob/a5dbcec/src/elo.ts
  - https://www.dailymirror.lk/breaking-news/FIFA-World-Cup-2026-Results-Every-Match-from-Group-Stage-to-Final/108-342700
  - https://www.11v11.com/competitions/fifa-world-cup/2026/finals/
  - https://www.livescore.com/en/news/football/world-cup/world-cup-2026-through-the-numbers/
capa: /imagens/2026-12-23-copa-104-jogos-depois/term-a5dbcec.png
---

A Copa começou em 11 de junho. O meu bot da Copa começou no dia 15, às 17h18, com o torneio rodando há quatro dias. O [primeiro commit](https://github.com/juninmd/worldcup-tracker/commit/d152a47) do [worldcup-tracker](https://github.com/juninmd/worldcup-tracker) já trazia o pacote inteiro: palpite de placar antes do jogo, alerta de gol no Telegram com foto do jogador e um ranking de favoritos ao título.

![Cartão do commit d152a47, de 15 de junho de 2026: primeira versão do tracker da Copa, com alertas ao vivo no Telegram e palpites por Elo e Poisson](/imagens/2026-12-23-copa-104-jogos-depois/d152a47.png)

Dali até a noite da final, em 19 de julho, foram 54 commits. Agora que ninguém mais está olhando a tabela, dá para fazer a pergunta que não cabia no meio da correria: tudo aquilo que eu mexi no modelo durante a Copa deixou o palpite melhor?

## Programar com a bola rolando

O histórico daquelas cinco semanas segue o calendário dos jogos. Em 22 de junho, com a fase de grupos em andamento, o modelo [perdeu a vantagem de mandante](https://github.com/juninmd/worldcup-tracker/commit/720380d), porque "time da casa" numa Copa quase sempre é só quem aparece primeiro na súmula. Em 30 de junho, já no mata-mata, a fonte dos dados mudou: saiu o TheSportsDB, [entrou a API da FIFA](https://github.com/juninmd/worldcup-tracker/commit/fa5a110). Guarde essa troca, ela volta daqui a pouco.

Em 5 de julho, à 0h49, a mensagem de commit conta que o pod caía a cada 15 a 35 minutos e que essa era a causa mais provável dos [alertas repetidos no canal](https://github.com/juninmd/worldcup-tracker/commit/e12d4a5): o bot só anotava o que já tinha enviado no fim de cada volta. Naquele mesmo dia o Brasil perdeu de 2 a 1 para a Noruega nas oitavas. O meu modelo, na versão de hoje, dava 65% para o Brasil.

Na madrugada do dia da final entrou o [modo fim de Copa](https://github.com/juninmd/worldcup-tracker/commit/581c219), com disputa de terceiro lugar, contagem regressiva para 2030 e um post-mortem da Seleção escrito por IA. Três dias depois precisei de [outro commit](https://github.com/juninmd/worldcup-tracker/commit/add6cb6) para o menu diário parar de mandar chance de título de um torneio que já tinha campeão.

![Cartão do commit 581c219, de 19 de julho de 2026: modo fim de Copa com terceiro lugar, contagem para 2030 e post-mortem do Brasil](/imagens/2026-12-23-copa-104-jogos-depois/581c219.png)

## Junho contra dezembro, nos mesmos jogos

O repositório tem um backtest que percorre a Copa em ordem e deixa cada palpite enxergar só os jogos anteriores. A API da FIFA não estava acessível de onde rodei isto, então montei a lista com os 104 placares publicados pelo Daily Mirror do Sri Lanka e pelo 11v11. O primeiro não trazia Curaçao 0 x 2 Costa do Marfim, que veio do segundo. A soma dá 308 gols, o mesmo total que o LiveScore publicou.

Passei essa lista pelo código do primeiro dia e pelo de hoje. A medida principal é o Brier, que compara as probabilidades com o que aconteceu: zero é perfeito, dois é o pior possível, e chutar um terço para cada resultado dá 0,667.

- **Modelo de 15 de junho:** Brier 0,4684, com 69 resultados certos em 104.
- **Modelo de hoje:** Brier 0,4626, com 70 resultados certos em 104.

Cinco semanas de ajuste renderam um jogo. Entraram índice de qualidade de elenco, correção de placares baixos, média de gols calibrada durante o torneio e campo neutro, e a diferença cabe folgada no acaso de uma amostra de 104 partidas. Sempre apostar no melhor colocado do ranking FIFA que está no código acertaria 67. E olha que a tabela de junho nem tinha força cadastrada para nove das 48 seleções, do Haiti à República Tcheca. A comparação ainda é generosa com o modelo atual, porque algumas notas de elenco foram mexidas em 22 de junho, com parte dos resultados já conhecida.

Tem outro número que eu não tinha reparado: a Copa teve 24 empates no placar final, contando os jogos decididos nos pênaltis. Em nenhum dos 104 jogos o modelo colocou o empate como resultado mais provável. Isso não chega a ser defeito, já que empate raramente é a opção mais provável, mas significa que quase um quarto da Copa estava perdido antes do apito quando a conta é só "acertou ou errou". Por isso o Brier é mais justo: ele dá crédito a quem disse 28% de empate em vez de 5%.

## A conta que não fechava

Em 14 de julho, com 101 jogos disputados, o [commit das métricas](https://github.com/juninmd/worldcup-tracker/commit/4ad36ab) gravou no `HOMOLOGATION.md` o resultado oficial do meu próprio backtest: Brier 0,4913. Repeti com os mesmos 101 jogos e o código daquele commit. Deu 0,4578.

O código era o mesmo e os placares também. Sobravam os nomes. O modelo guarda a força de cada seleção numa tabela em inglês, com `Iran`, `Cape Verde` e `Ivory Coast`, e uma função chamada `canonicalTeam` traduz as variações. Ela conhece `Türkiye`, `Curaçao` e `Congo DR`. Não conhece `IR Iran`, `Cabo Verde` nem `Côte d'Ivoire`, que são os nomes que a FIFA usa. E time que não está na tabela não gera erro: recebe 1500 pontos e nota de elenco zero. Para comparar, o pior time da tabela é o Haiti, com 1580, e o Irã deveria valer 1785.

Eu não conseguia ver a resposta da FIFA para confirmar, mas dava para testar pelo rastro. São três nomes suspeitos, portanto oito combinações de "traduzido" e "não traduzido". Rodei todas:

![Terminal com as métricas gravadas em 14 de julho (Brier 0,4913, log loss 0,8444) e oito combinações de nomes; só a que deixa Costa do Marfim, Cabo Verde e Irã sem apelido chega a 0,4913](/imagens/2026-12-23-copa-104-jogos-depois/term-4ad36ab.png)

Só uma bate com o Brier gravado, nas quatro casas: a que deixa as três seleções de fora. O log loss sai 0,8448 contra 0,8444, e atribuo essa sobra à ordem dos jogos dentro do mesmo dia, que a minha lista não tem. É uma prova indireta, mas eu não apostaria contra.

## O preço de três nomes

Com os nomes da FIFA, o modelo atual cai de 0,4626 para 0,4952 nos 104 jogos. Fica pior que o do primeiro dia.

![Terminal comparando o commit d152a47 e o a5dbcec nos 104 jogos: Brier 0,4684 no primeiro dia, 0,4626 hoje com os nomes do modelo e 0,4952 hoje com os nomes da FIFA](/imagens/2026-12-23-copa-104-jogos-depois/term-a5dbcec.png)

Os casos individuais são quase engraçados. Costa do Marfim x Equador: com a força certa, 31% para os marfinenses; como time de 1500 pontos, 4%. Eles ganharam de 1 a 0. Bélgica x Irã: 19% de empate viram 6%, e o jogo terminou 0 a 0. Cabo Verde, que empatou os três jogos do grupo e levou a Argentina para a prorrogação, entrou na conta abaixo do Haiti.

O estrago em mensagem enviada deve ter sido menor do que no relatório. A troca para a API da FIFA entrou na noite de 30 de junho, depois da fase de grupos, e daí em diante só Cabo Verde ainda tinha jogo: contra a Argentina, favorita com 92% ou com 95%. Quem saiu errada foi a retrospectiva, porque o backtest recalcula tudo com os nomes novos. Eu avaliei o meu modelo em julho e dei a ele uma nota pior do que ele merecia.

A `main` de hoje continua assim. O conserto que testei numa cópia são três linhas no `canonicalTeam`:

```ts
.replace(/^Cabo Verde$/i, "Cape Verde")
.replace(/^Côte d'Ivoire$/i, "Ivory Coast")
.replace(/^IR Iran$/i, "Iran")
```

Com elas, a lista com os nomes da FIFA volta a dar 0,4626, e os 150 testes continuam passando. Só que os 150 já passavam antes. O teste que falta é outro: pegar as 48 seleções do calendário e exigir que cada uma exista na tabela. O `homologate full` já confere que são 48 seleções, 104 jogos e 1.248 jogadores. Contou todo mundo e não perguntou se o modelo conhecia cada um.

A contagem regressiva do bot agora aponta para 2030, e o Elo segue treinando com amistosos e eliminatórias até lá. Tenho três anos e meio para melhorar o modelo. Pelo que vi hoje, começo pela lista de chamada.
