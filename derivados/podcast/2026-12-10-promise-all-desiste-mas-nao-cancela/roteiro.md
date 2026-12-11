# Podcast: O Promise.all desiste, mas não cancela

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 5 minutos.

## Abertura (0:00–0:40)

[Vinheta curta, som de controle remoto trocando de canal.]

O nerd-watch é o meu app de acompanhar filmes e séries. Ele vive pedindo coisa para servidor dos outros: TMDB, addons, Trakt. E nesta semana eu descobri que, quando uma dessas chamadas falhava, o app continuava fazendo as outras. Para ninguém.

## Vinte e três linhas (0:40–1:30)

Em 20 de novembro, o addon de torrent começou a responder 429 porque a página do título chamava todo mundo ao mesmo tempo. Eu escrevi um mapLimit: no máximo quatro em voo, ordem preservada. Um cursor, alguns workers, um Promise.all no fim.

## O NaN (1:30–2:20)

No dia seguinte, uma linha: proteger contra NaN. Porque Math.max de 1 com NaN dá NaN, e Array.from com tamanho NaN dá lista vazia. Zero workers, zero chamadas, e a função devolve um array cheio de buracos sem reclamar. O teste de "limite inválido" testava zero, não NaN.

## Rejeitar não é parar (2:20–3:40)

O bug de verdade: uma série com 20 temporadas, três em voo, a temporada 1 dá erro. O Promise.all rejeita na hora, com três chamadas iniciadas. Mas os outros workers seguem no laço deles. Eu rodei o código de cada commit: no original, 20 de 20 chamadas disparadas. Depois da correção, uma flag de falha, 3 de 20.

## Fechamento (3:40–5:00)

Promise em JavaScript não tem cancelamento. Quem desiste é o agregador, não as promessas de dentro. Então todo limitador de concorrência precisa responder: o que acontece com a fila depois do primeiro erro? Parar de iniciar, abortar quem está em voo, ou nunca falhar. A resposta errada é não ter resposta. E o teste certo não pergunta "rejeitou?", ele conta quantas chamadas aconteceram depois.

[Som de TV desligando, fim.]

## Notas de produção

- Trilha: lo-fi discreta; som de controle remoto na abertura e TV desligando no fim.
- Sem convidados.
- Cortes para redes: "rejeitar não é parar" (2:20) e "o teste certo conta quantas chamadas aconteceram depois" (4:30).
- Fontes no post: commits 6fc95f0, 4a1d67d e 0da99e2 do juninmd/nerd-watch; MDN de Promise.all e AbortController.
