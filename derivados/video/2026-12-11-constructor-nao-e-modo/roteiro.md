# Vídeo: constructor não é um modo

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 3 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** O digest-kit: RSS entra, IA resume, Telegram recebe. Cada bot é só um arquivo de tópico.

**[Cena 2]** 29 de outubro: a regra. Argumento desconhecido vira erro, não um digest enviado por engano.

**[Cena 3]** Um objeto com sete chaves. "--digets" não está lá: erro. Teste verde.

**[Cena 4]** Mas o objeto tem mais chaves do que eu escrevi: constructor, toString, __proto__.

**[Cena 5]** constructor vira um "modo". O despacho não reconhece e cai no else: coleta, IA, Telegram.

**[Cena 6]** 20 de novembro: Object.hasOwn. Uma linha. Os quatro casos viram erro.

**[Cena 7]** Três jeitos honestos: Map, Object.hasOwn, Object.create(null). E um falso: in.

**[Cena 8]** Chave que vem de fora não se procura em objeto literal.

## Storyboard

| Cena | Visual | Texto na tela | Assets |
|---|---|---|---|
| 1 | Ícones de RSS caindo num banco, passando por um cérebro e saindo como balão do Telegram | "RSS → SQLite → IA → Telegram" | — |
| 2 | Porta com placa "argumento desconhecido = exit 2" | "não envia por engano" | cartão 4ecd0c6 |
| 3 | Chaveiro com sete chaves; "--digets" bate na porta e volta | "teste verde" | trecho de MODES |
| 4 | Chaveiro gira e revela chaves fantasmas atrás: constructor, toString, __proto__ | "chaves herdadas" | term-4f40db0 |
| 5 | Ficha "constructor" passa pela porta, desce numa rampa marcada "else" até o Telegram | "else = runOnce()" | trecho do runAgent |
| 6 | Cadeado "hasOwn" fecha a porta; quatro fichas voltam com X vermelho | "1 linha" | cartão 3dd0578, term-3dd0578 |
| 7 | Três cartas verdes (Map, hasOwn, create(null)) e uma vermelha (in) | "escolha uma" | — |
| 8 | Frase final centralizada | "objeto não é dicionário" | — |
