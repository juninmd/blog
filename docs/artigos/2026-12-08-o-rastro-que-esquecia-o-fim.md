---
title: "O rastro que esquecia o fim"
description: "No Perto, o app de localização da família, o rastro tinha um teto de 5000 pontos. Só que a consulta guardava os 5000 mais antigos, e quem abria o rastro de um dia longo via o começo do caminho e perdia as últimas horas. No mesmo dia, outro erro de borda: coordenadas com 60 segundos de arco."
date: 2026-12-08
categoria: artigos
formato: bug
tags: [family-location, perto, sqlite, limites, arredondamento, casos-de-borda]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/family-location
  - https://github.com/juninmd/family-location/commit/28f0a5c
  - https://github.com/juninmd/family-location/commit/481a69e
  - https://github.com/juninmd/family-location/commit/80e5936
  - https://github.com/juninmd/family-location/commit/2b63788
  - https://github.com/juninmd/family-location/blob/main/server/src/service.js
  - https://github.com/juninmd/family-location/blob/main/server/src/geocode.js
  - https://github.com/juninmd/family-location/blob/main/app/src/lib/tracker.ts
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-08-o-rastro-que-esquecia-o-fim/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-08-o-rastro-que-esquecia-o-fim/roteiro.md
---

O [Perto](https://github.com/juninmd/family-location) é o app que eu fiz para a família compartilhar a localização em tempo real, no Android e no iOS. Não tem login: cada aparelho tem um código de pareamento de 8 caracteres, e quem digita o código vê a pessoa no mapa, ao vivo, com velocidade, bateria e endereço. Por baixo é Capacitor com React no app, e Node 22 com WebSocket e SQLite (`node:sqlite`) no servidor.

Uma das telas é a do rastro. Você toca numa pessoa e pede o caminho das últimas 1, 6 ou 24 horas. Tem também um resumo de 24 horas: distância, velocidade máxima, paradas. É a tela que responde "por onde ela passou?" e "já chegou?".

No dia 20 de novembro, descobri que essa tela, em dias longos, respondia a pergunta errada.

## O teto que cortava do lado errado

Rastro de GPS cresce rápido. No modo em movimento, o app manda um ponto a cada 15 metros (`distanceFilter: 15` no `tracker.ts`), e o servidor guarda 72 horas de histórico. Para o rastro não virar uma resposta gigante, a consulta tinha um teto de 5000 pontos. Faz sentido. O problema é como o teto estava escrito:

```sql
SELECT ts, lat, lng, acc, speed FROM positions
WHERE device_id = ? AND ts >= ?
ORDER BY ts ASC LIMIT 5000
```

`ORDER BY ts ASC` porque o mapa desenha a linha do ponto mais velho para o mais novo. `LIMIT 5000` porque é o teto. Cada pedaço está certo. Juntos, eles dizem: "me dê os 5000 pontos mais antigos da janela". Quando a janela tem mais que 5000, quem fica de fora é o final, ou seja, justamente a parte recente, a que a pessoa abriu o rastro para ver.

E isso não acontecia só no desenho. O resumo de 24 horas usa a mesma consulta (`this.q.history.all`) para calcular distância, velocidade e paradas. Num dia cheio, o resumo também parava antes da hora.

A correção, no commit [28f0a5c](https://github.com/juninmd/family-location/commit/28f0a5c), é uma subconsulta: pega os 5000 mais novos em ordem decrescente e, por fora, reordena em ordem crescente para o mapa continuar desenhando do começo para o fim.

```sql
SELECT * FROM (
  SELECT ts, lat, lng, acc, speed FROM positions
  WHERE device_id = ? AND ts >= ?
  ORDER BY ts DESC LIMIT 5000
) ORDER BY ts ASC
```

![Cartão do commit 28f0a5c, de 20 de novembro de 2026, no family-location: "fix(server): keep the newest points when the trail hits the 5000 cap (#17)", que troca o ORDER BY ts ASC LIMIT 5000 por uma subconsulta que guarda os pontos mais novos, com um teste novo](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/28f0a5c.png)

O commit veio com um teste que grava 6000 pontos, um a cada 8 segundos (umas 13 horas), e confere que o último ponto do rastro é o ponto mais recente. Para ver a diferença com os próprios olhos, rodei o mesmo cenário com o código do servidor nos dois commits: o [2b63788](https://github.com/juninmd/family-location/commit/2b63788), logo antes, e o 28f0a5c. O script usa o `Service` real do repositório com um banco SQLite em memória, grava os 6000 pontos e pede o rastro de 24 horas.

![Saída real do script no commit 2b63788, antes da correção: dos 6000 pontos gravados, o rastro de 24 horas devolve 5000, começando 13h20min atrás e terminando 2h13min28s atrás](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/term-rastro-2b63788.png)

Antes: o rastro termina 2 horas e 13 minutos atrás. Quem olhasse o mapa veria a pessoa parada no meio do caminho, sem nenhum erro, sem nenhum aviso. Os 5000 pontos estão ali, o número bate, a linha é bonita. Só que acaba cedo.

![Saída real do script no commit 28f0a5c, depois da correção: o rastro de 24 horas devolve os mesmos 5000 pontos, mas agora começando 11h06min40s atrás e terminando 8 segundos atrás](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/term-rastro-28f0a5c.png)

Depois: os mesmos 5000 pontos, mas o corte vai para o começo do dia, e o rastro termina 8 segundos atrás. Perder o início de uma caminhada de 13 horas é aceitável. Perder o fim, num app cujo propósito é saber onde a pessoa está, não é.

O que mais me incomoda nesse bug é que ele não aparece em teste rápido. Com o filtro de 15 metros, 5000 pontos são, na conta grosseira, uns 75 km de caminho em movimento. Num dia de casa, trabalho e mercado, não chega lá. Numa viagem de estrada, chega. E é justamente na viagem que alguém abre o rastro para ver se a pessoa já está perto.

## Sessenta segundos

Menos de uma hora depois, no mesmo dia, veio o commit [481a69e](https://github.com/juninmd/family-location/commit/481a69e), com um bug do mesmo tipo em outro lugar: um limite que funciona no meio e quebra na borda.

A ficha da pessoa mostra as coordenadas também em graus, minutos e segundos. A função `dms()` fazia assim: pega a parte inteira para os graus, arredonda para baixo os minutos, e o que sobra vira segundos, formatados com `toFixed(1)`. O problema é a ordem. Os minutos são truncados antes, e os segundos são arredondados depois. Se sobram 59,96 segundos, o `toFixed(1)` mostra `60.0`, e não há mais como "subir um" para os minutos, porque eles já foram decididos.

O conserto arredonda uma vez só, no começo, para décimos de segundo de arco (`Math.round(Math.abs(v) * 36000)`), e depois só divide inteiros. Assim o "vai um" passa naturalmente dos segundos para os minutos e dos minutos para os graus.

![Cartão do commit 481a69e, de 20 de novembro de 2026, no family-location: "fix(app): carry rounded arc-seconds into the minute in DMS coords (#18)", que faz a função dms() arredondar uma vez só para que 59,96 segundos virem o minuto seguinte em vez de 60,0](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/481a69e.png)

Rodei a função real do `app/src/lib/format.ts` nos dois commits, com a coordenada que está na mensagem do commit (20,5333328) e uma longitude escolhida para cair na borda do grau:

![Saída real da função dms() no commit 28f0a5c, antes da correção: -20.5333328 vira 20°31′60.0″ S e -47.9999999 vira 47°59′60.0″ O](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/term-dms-28f0a5c.png)

![Saída real da função dms() no commit 481a69e, depois da correção: as mesmas coordenadas viram 20°32′00.0″ S e 48°00′00.0″ O](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/term-dms-481a69e.png)

`47°59′60.0″` não é uma coordenada errada, no sentido de apontar para outro lugar. É o mesmo ponto. Mas é um jeito que nenhum relógio e nenhum mapa escreve, e que faz quem lê desconfiar de todo o resto da tela. Num app em que a família confia no número para achar alguém, desconfiança custa caro.

## A falha que virava memória

Dois dias depois, no commit [80e5936](https://github.com/juninmd/family-location/commit/80e5936), mais um da mesma família. O servidor traduz coordenadas em endereço usando o Nominatim, e guarda o resultado num cache em memória (chave com 4 casas decimais, até 2000 entradas), para respeitar a política de uso de 1 requisição por segundo.

O código já tinha a intenção certa escrita num comentário: `// não guarda falhas em cache`. Só que essa regra só valia para exceção de rede. Quando o Nominatim respondia 429 ou 5xx, o `if (res.ok)` simplesmente era pulado, o endereço ficava `null`, e o fluxo seguia até o `cache.set`. Aquele trecho de rua ficava sem endereço até o servidor reiniciar.

![Cartão do commit 80e5936, de 22 de novembro de 2026, no family-location: "fix(server): do not cache reverse geocode results from http errors (#20)", que faz respostas 429 e 5xx do Nominatim retornarem sem passar pelo cache](/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/80e5936.png)

A correção troca o `if (res.ok) { ... }` por `if (!res.ok) return null;`, e um teste novo confere que, depois de um 429, a segunda chamada vai de novo ao serviço e recebe o endereço.

## O que eu levo

**Um limite sempre escolhe quem fica de fora.** `LIMIT 5000` parece neutro, mas junto com a ordenação ele decide qual parte dos dados some. Toda vez que eu escrevo um teto, agora pergunto: se cortar, qual lado eu prefiro perder? Num rastro de localização, a resposta é óbvia. No código, não estava escrita.

**Arredonde uma vez, no começo.** Truncar uma parte e arredondar outra é pedir para o "vai um" se perder no meio. Converter tudo para a menor unidade inteira e depois só dividir resolve de uma vez, e vale para horas e minutos, reais e centavos, graus e segundos.

**Comentário não é comportamento.** O `// não guarda falhas em cache` estava lá, mas só cobria um dos dois jeitos de falhar. A intenção certa ao lado do código errado engana mais do que ajuda, porque quem lê confia no comentário.

**Os três bugs eram invisíveis no uso normal.** Precisa de um dia longo, uma coordenada na borda do minuto ou um 429 do Nominatim. Nenhum deles quebra a tela. Todos fazem a tela mentir um pouco. Dois deles ganharam teste que força a borda, e o terceiro eu forcei aqui com a função real. É o único jeito que eu conheço de ver esse tipo de coisa antes da família ver.
