---
title: "Noventa corvos para sair da reunião"
description: "Um app de brincadeira que dissolve você em corvos na webcam. Rodei com uma câmera falsa e descobri que o truque está numa foto da cadeira vazia, e que sem ela você continua ao vivo."
date: 2026-12-28
categoria: artigos
formato: bastidores
repo: webcam-meeting-effects
tags: [webcam, canvas, javascript, obs, reunioes, naruto]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/webcam-meeting-effects
  - https://github.com/juninmd/webcam-meeting-effects/commit/5fdebe5
  - https://github.com/juninmd/webcam-meeting-effects/blob/5fdebe5/app.js
  - https://github.com/juninmd/webcam-meeting-effects/blob/5fdebe5/README.md
capa: /imagens/2026-12-28-noventa-corvos-para-sair-da-reuniao/corvos-5fdebe5.png
---

Tem um reel em que um homem de fone, sentado diante da webcam, junta as mãos no peito como quem faz um selo de Naruto. O corpo dele vira uma nuvem de corvos, os corvos saem do quadro e sobra a cadeira. A legenda é "Itachi Karasu Bunshin no Meeting", e o texto na tela fala em achar um jeito melhor de sair de reuniões.

Eu queria isso. Ontem nasceu o [webcam-meeting-effects](https://github.com/juninmd/webcam-meeting-effects).

![Tela do webcam-meeting-effects no modo demonstração, commit 5fdebe5: uma silhueta roxa se dissolvendo em corvos pretos, com a legenda "Karasu Bunshin no Meeting"](/imagens/2026-12-28-noventa-corvos-para-sair-da-reuniao/corvos-5fdebe5.png)

## Três links, dois efeitos

O projeto inteiro é um commit só, de 27 de dezembro.

![Commit 5fdebe5 do webcam-meeting-effects, de 27 de dezembro de 2026: "feat: webcam meeting effects (crow clone and teleport)"](/imagens/2026-12-28-noventa-corvos-para-sair-da-reuniao/5fdebe5.png)

O ponto de partida foram links de reels. Um era o dos corvos. Outro era o "Meetingport", em que a pessoa toca a testa com dois dedos, na pose de teletransporte do Goku, e some. O terceiro explicava como tirar a Alexa de um Echo Dot e não tinha nada a ver com reunião.

Gosto de como o README lidou com esse link errado. Ele descreve o vídeo, avisa que nenhum efeito saiu dali e segue em frente. Seria fácil inventar uma relação para agradar quem mandou o link.

O resto são três arquivos, `index.html`, `style.css` e `app.js`, sem dependência e sem build. A tecla `C` solta os corvos, a `T` teleporta, e a mesma tecla traz você de volta. Para entrar numa chamada, o OBS captura a janela e se apresenta ao Meet ou ao Zoom como câmera virtual.

## O segredo é uma foto da cadeira

Minha primeira suposição, vendo o reel, seria um modelo de IA recortando a pessoa. Aqui não há nenhum. Você sai do quadro, aperta `B` e o app guarda uma foto da sala vazia. Depois ele compara cada quadro da câmera com essa foto, numa versão reduzida de 320 por 180. Onde a cor mudou o bastante, é você.

O "bastante" é o controle de sensibilidade. Ele começa em 26, e o código soma a diferença dos três canais de cor e exige que passe de 78, o triplo.

Com essa máscara na mão, o app sorteia 90 pontos do seu corpo, e de cada um nasce um corvo desenhado em canvas: duas curvas para as asas, uma elipse, um círculo e um triângulo de bico. Em 1,9 segundo a sua imagem vai ficando transparente enquanto eles voam. O teleporte é mais curto, 0,65 segundo de clarão e anéis.

## Acendi a luz no meio do truque

O README avisa que luz estável é essencial. Quis ver o que acontece quando ela não é. Como o ambiente em que rodei não tem webcam, troquei a câmera por um vídeo falso feito com a sala desenhada do próprio app. Capturei o fundo vazio, coloquei a silhueta e aumentei o brilho da cena.

| Brilho em relação à foto | Fundo confundido com pessoa |
| --- | --- |
| igual | 0% |
| 1,25 vez | 0% |
| 1,5 vez | 27,7% |
| 2 vezes | 96,1% |
| 2,5 vezes | 100% |

É uma sala desenhada, escura e sem o ruído de uma câmera de verdade, então esses limites não valem para a sua mesa. Numa parede clara, a mesma variação de brilho mexe mais nos números e a máscara deve ceder antes.

O interessante é a cara do erro:

![Dois quadros do efeito no commit 5fdebe5: à esquerda, com a luz igual à da foto, os corvos nascem da silhueta; à direita, com a cena 2,5 vezes mais clara, nascem da tela inteira, inclusive da parede](/imagens/2026-12-28-noventa-corvos-para-sair-da-reuniao/luz-5fdebe5.png)

À direita, a parede também virou eu. Os corvos nascem do quadro todo, como se a sala inteira tivesse pedido licença para sair da chamada.

E, mesmo assim, o truque termina bem. Quando a animação acaba, o app para de usar a máscara e mostra só a foto guardada. Comparei a tela final com ela em todos os níveis de brilho e não havia um único byte diferente. A máscara só importa durante a saída. A cadeira vazia é uma fotografia.

Isso contraria uma dica do meu próprio README, que manda aumentar a sensibilidade se sobrar um fantasma seu na cadeira. Depois da transição, nenhum ajuste muda o que aparece. Se há um pedaço seu ali, ele estava na foto, e o remédio é apertar `B` de novo, dessa vez longe do quadro.

## Pular a foto é o único erro que importa

Aí testei o que eu faria na pressa: ligar a câmera e apertar `C` direto, sem capturar fundo nenhum.

![Tela do app no commit 5fdebe5, sem fundo capturado: o aviso diz "Você saiu. A cadeira está vazia", mas a silhueta continua inteira no quadro](/imagens/2026-12-28-noventa-corvos-para-sair-da-reuniao/sem-fundo-5fdebe5.png)

Os corvos voam, o som toca e o status anuncia: "Você saiu. A cadeira está vazia". A silhueta continua sentada lá.

O README e o rodapé da página preveem parte disso e dizem que a cadeira pode mostrar você congelado. Não é o que acontece. Sem foto, o código copia o quadro atual para o lugar do fundo, e faz isso de novo a cada quadro. Comparei a saída com a câmera e as duas eram iguais. Tirei a silhueta de cena e a saída acompanhou. Você não fica congelado, fica **ao vivo**, com um texto na sua tela garantindo que não está.

Num brinquedo, é a melhor piada do projeto. Numa reunião, é alguém levantando para buscar café convencido de que virou pássaro.

O conserto cabe em pouca coisa: travar os efeitos, no botão e na tecla, até existir um fundo, como já ocorre antes de ligar a câmera. Até a publicação deste texto isso não estava no repositório.

## Antes de tentar com plateia

Mais duas coisas que apareceram rodando o app.

Depois de mexer na sensibilidade ou na caixa de som, `C` e `T` param de responder. As teclas são ignoradas enquanto o foco está em qualquer `input`, regra pensada para campos de texto que também pega o controle deslizante e a caixinha. Clicar num dos botões de efeito funciona normalmente.

A imagem também sai espelhada, de propósito, como nos reels. Só que quem captura essa janela no OBS manda o espelho para os outros. Repare no pôster da imagem acima: ele diz "OÃINUER". Uma camiseta com texto vai pelo mesmo caminho, a menos que você inverta a fonte no OBS.

O ensaio fica assim:

1. Ligue a webcam, saia do quadro e peça para alguém apertar `B`, ou se abaixe bem.
2. Volte, ajuste a sensibilidade e solte os corvos uma vez pelo botão.
3. Levante a mão com a cadeira supostamente vazia. Se a mão aparecer, falta a foto.
4. Só então ligue a câmera virtual.

A pose continua por sua conta. O app não reconhece gesto: você junta as mãos no peito, com toda a solenidade de um Uchiha, e depois solta uma delas para apertar `C`.
