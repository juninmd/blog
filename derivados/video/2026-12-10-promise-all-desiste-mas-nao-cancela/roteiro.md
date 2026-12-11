# Vídeo: O Promise.all desiste, mas não cancela

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** O nerd-watch passa o dia pedindo coisa para servidor dos outros. E servidor dos outros tem cota.

**[Cena 2]** 20 de novembro: o addon de torrent responde 429. Nasce o mapLimit, quatro em voo por vez.

**[Cena 3]** Um cursor, três workers, cada um num laço pegando o próximo item.

**[Cena 4]** 21 de novembro: limite NaN vira zero workers. Nenhuma chamada, nenhum erro, array cheio de buracos.

**[Cena 5]** Agora o bug: 20 temporadas, a primeira falha. O Promise.all rejeita com 3 chamadas iniciadas.

**[Cena 6]** Mas os workers não sabem. Continuam. 20 de 20 chamadas disparadas para ninguém.

**[Cena 7]** 5 de dezembro: uma flag de falha. Mesmo cenário, 3 de 20.

**[Cena 8]** Três respostas honestas: parar de iniciar, abortar quem está em voo, ou nunca falhar.

**[Cena 9]** Rejeitar não é parar. Depois do erro também é comportamento, e precisa de teste.

## Storyboard

| Cena | Visual | Texto na tela | Assets |
|---|---|---|---|
| 1 | Pôsteres de séries flutuando, setas saindo para nuvens "TMDB", "addons", "Trakt" | "servidor dos outros" | — |
| 2 | Rajada de setas batendo num muro "429", depois só quatro passando por um funil | "no máximo 4 em voo" | cartão 6fc95f0 |
| 3 | Três bonequinhos-worker puxando fichas de uma esteira numerada | "cursor++" | trecho do worker |
| 4 | Esteira vazia, nenhum worker, caixa de resultado com três buracos | "NaN → 0 workers" | cartão 4a1d67d |
| 5 | Ficha 1 explode em vermelho, sino "rejeitou" toca | "3 iniciadas" | term-6fc95f0 |
| 6 | Workers seguem puxando fichas até a 20, resultados caindo numa lixeira | "20 de 20" | term-6fc95f0 |
| 7 | Placa "failed" acende, workers param na esteira | "3 de 20" | cartão 0da99e2, term-0da99e2 |
| 8 | Três cartas: "parar de iniciar", "AbortController", "try/catch por item" | "escolha uma" | — |
| 9 | Frase final centralizada | "rejeitar não é parar" | — |
