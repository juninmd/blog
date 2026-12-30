---
title: "Ana leu uma receita de bolo e tirou 99"
description: "Coloquei seis dublagens da mesma cena no placar do dublagame: texto certo, receita, murmúrio, atraso, tagarelice e silêncio. A nota mede o relógio, não a fala."
date: 2026-12-30
categoria: artigos
formato: comparacao
repo: dublagame
tags: [dublagem, karaoke, audio, javascript, jogos]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/dublagame
  - https://github.com/juninmd/dublagame/commit/de599c3
  - https://github.com/juninmd/dublagame/commit/2f670dd
  - https://github.com/juninmd/dublagame/blob/2f670dd/public/game.js
  - https://github.com/juninmd/dublagame/blob/2f670dd/README.md
capa: /imagens/2026-12-30-receita-de-bolo-nota-99/sala-2f670dd.png
---

Na cena, Ana encara Beto e diz: "Então foi você. Confessa, olhando para a câmera." O assunto é um pão de queijo desaparecido. Na minha dublagem, com a boca dela mexendo, a voz diz para bater tudo no liquidificador e juntar o fermento no final.

O jogo deu 99 de 100.

![Sala de dublagem do dublagame no commit 2f670dd: a legenda pede a fala de Ana sobre o pão de queijo, o jogador se chama Receita de bolo e o placar ao vivo já marca 214 com combo de 2](/imagens/2026-12-30-receita-de-bolo-nota-99/sala-2f670dd.png)

O [dublagame](https://github.com/juninmd/dublagame) é um karaokê de dublagem. Você cola um link do YouTube, escolhe um personagem, a legenda acende palavra por palavra e o navegador grava a sua voz. No fim sai um placar e um MP4 com a dublagem no lugar da fala original. Ele nasceu em 11 de agosto, e a conta da nota é a mesma desde aquele primeiro commit.

![Cartão do commit de599c3, de 11/08/2026, que criou o dublagame com a sala de karaokê, a gravação, a pontuação por fala e o render com ffmpeg](/imagens/2026-12-30-receita-de-bolo-nota-99/de599c3.png)

Eu queria saber o que essa nota premia. Então montei uma competição.

## Seis candidatas ao papel de Ana

Desenhei uma cena de 29 segundos com oito falas, quatro de cada personagem, e pausas de 0,9 segundo entre elas. O app rodou de verdade, no commit `2f670dd`, com três trocas: um script no lugar do `yt-dlp` entregava o meu vídeo, a voz era sintética e o áudio entrava direto no lugar do microfone. Assim, todas as candidatas tinham o mesmo volume médio e a mesma pontualidade, exceto quando a graça era justamente errar.

| Dublagem | O que ela faz | Nota |
| --- | --- | --- |
| Hum hum | um zumbido grave, sem uma palavra | 100 |
| Texto certo | lê a legenda na hora certa | 99 |
| Receita de bolo | lê a receita na hora certa | 99 |
| Sem respirar | lê a receita do começo ao fim, por cima de tudo | 92 |
| 1 s atrasado | lê a legenda certa, um segundo depois | 62 |
| Calado | só o chiado do ambiente | 0 |

O zumbido ganhou. Quem decorou o texto e perdeu a deixa por um segundo ficou 37 pontos atrás de quem falou de ovos e farinha durante a cena inteira.

Repeti boa parte das partidas. As notas oscilaram um ou dois pontos, o que basta para embaralhar os três primeiros lugares entre si. O abismo até o atrasado não mudou.

## O ouvido do jogo só conhece volume

Não há reconhecimento de voz aqui, e o README não promete nenhum. A cada 40 milissegundos o app mede o volume do microfone. Depois, para cada fala, faz duas perguntas:

- **Teve som?** Vale 65% da nota. Se 60% do trecho passou do limite de ruído, a pontuação dessa parte já é máxima.
- **Começou na hora?** Vale 35%. Cada décimo de segundo de atraso ou adiantamento custa perto de 3 pontos, e com 1,2 segundo de erro essa parte zera.

O murmúrio leva vantagem porque não tem consoante. Gente falando fecha a boca, sopra um "s", para entre duas palavras. O zumbido preenche tudo.

Já o atrasado paga duas vezes. Perde quase todos os pontos do início e ainda perde parte da cobertura, porque o fim da fala escapa da janela medida.

Para um jogo de sala, não acho que isso seja um defeito grave. Dublar no susto, inventando outro texto, é metade da diversão, e um corretor de palavras puniria a melhor piada da noite. A minha escolha seria só trocar o rótulo: o app grita "PERFEITO" quando deveria dizer "NO TEMPO". Quem julga se a Ana ficou boa são as pessoas em volta do sofá.

Também gerei o MP4 usando a receita, para ter certeza de que o resto fazia sentido. Comparei o volume do vídeo final com o das gravações: nas falas da Ana está a receita, sem deslocamento perceptível, e na fala do Beto que conferi está a voz original dele. A montagem funciona. Ela só não opina sobre o roteiro.

## O campeão muda de cena e tira zero

A segunda prova foi um narrador de futebol. São oito falas coladas uma na outra, sem pausa, 34 segundos. Levei três das candidatas.

![Dois placares do app no commit 2f670dd: na cena com pausas, Hum hum lidera com 100; na narração sem pausas, Receita de bolo tem 93, Texto certo 91 e Hum hum 0](/imagens/2026-12-30-receita-de-bolo-nota-99/placares-2f670dd.png)

O zumbido caiu de 100 para **0**. Mesmo som, mesmo volume.

O motivo está na régua. Antes de dar nota, o app precisa decidir o que é silêncio. Ele ordena todas as medidas da gravação, pega a que fica nos 20% mais baixos, chama aquilo de ruído de fundo e exige que a voz passe do triplo.

Na cena do pão de queijo sobra silêncio, então a régua fica no mínimo, 0,012. Na narração, o zumbido ocupa mais de 80% da gravação. O "ruído de fundo" passa a ser o próprio zumbido, e o limite sobe para 0,289. O jogador precisaria soar três vezes mais alto do que ele mesmo.

A voz lendo texto escapou disso, porque mesmo falando sem parar ela tem frestas entre as sílabas. Quem corre risco é quem sustenta nota longa em música, e isso eu não testei com canto de verdade. O microfone real também passa por redução de ruído e ganho automático do navegador, dois filtros que ficaram fora do meu teste.

Há um segundo efeito nessa cena. O texto certo, lido na hora exata, parou em 91. A janela de cada fala começa 0,35 segundo antes dela, e ali ainda está soando o fim da fala anterior. O app conclui que você se adiantou e desconta uns 10 pontos por fala. Só a primeira, que não tem ninguém antes, chegou a 99.

Os dois casos têm conserto pequeno. O app já grava quase três segundos de contagem regressiva antes do vídeo. Medir o ruído ali, com o jogador ainda quieto, evitaria confundir voz com fundo. E, quando duas falas são vizinhas, a janela pode começar onde a anterior termina.

## O treino que não escuta

Faltava uma candidata: o modo treino. O README diz que ele "pontua a leitura sem pedir microfone e sem gravar nada". Marquei a caixinha e joguei a cena inteira.

![Fim de uma partida em modo treino no commit 2f670dd, com a mensagem "treino: 0 pontos (nada foi gravado)"](/imagens/2026-12-30-receita-de-bolo-nota-99/treino-2f670dd.png)

Zero. E seria zero para qualquer pessoa, porque sem microfone não chega nenhuma medida de volume, e sem medida toda fala vale nada. Durante a partida ainda aparece "FRACO +0" a cada fala sua. O navegador nem chega a pedir permissão para ouvir.

É assim desde agosto. Entre a promessa de pontuar e a de não pedir microfone, uma precisa sair. Eu ficaria com o microfone ligado e nada salvo, que é o que alguém espera de um treino. Até a publicação deste texto, nem isso nem as duas correções da régua estavam no repositório.

Por enquanto, se você quiser ensaiar, grave valendo e apague no `✕` do placar. Se quiser ganhar, escolha uma cena com pausas, feche a boca e faça "hummm" quando a legenda acender. Beto já confessou mesmo, e o bolo fica pronto em quarenta minutos.
