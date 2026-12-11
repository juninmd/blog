# Vídeo: No meu código, o dia acabava às 21h

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 3 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Esta linha parece dizer que dia é hoje. Ela diz que dia é hoje em Greenwich.

**[Cena 2]** Em Franca, UTC menos 3. Para o meu código, o dia acabava às 21h.

**[Cena 3]** vagas-franca: a página de vagas mostra "encerra hoje".

**[Cena 4]** 23h30 do dia 20. Antes do conserto: dia 21, e o selo vira null. Depois: "encerra hoje".

**[Cena 5]** O servidor tinha o fuso escrito. A página web, não.

**[Cena 6]** Pobre Lingo: a palavra do dia vinha de Date.now dividido por um dia. Dia UTC.

**[Cena 7]** 20h59: mesmo índice. 21h01: a conta antiga já pulou.

**[Cena 8]** O helper de dia local já existia no repositório desde outubro.

**[Cena 9]** Quatro regras: instante não é dia; escreve o fuso; usa o helper em todo lugar; testa depois das 21h.

**[Cena 10]** Isso é um instante ou um dia? E se for um dia, de quem?

## Storyboard

| Cena | Visual | Texto na tela | Assets |
| --- | --- | --- | --- |
| 1 | Código `toISOString().slice(0, 10)` digitado; a palavra "Greenwich" surge por cima | "que dia é hoje?" | tipografia animada |
| 2 | Relógio analógico de Franca girando até 21h; calendário vira a folha | "UTC−3" | relógio, calendário |
| 3 | Print da lista do vagas-franca (README do repo) | "vagas-franca" | `.github/assets/screenshots/web-lista-claro.png` |
| 4 | Print de terminal antes e depois | "null → encerra hoje" | `term-9ac9de3.png` |
| 5 | Split: `digest.ts` com `America/Sao_Paulo` × `formata.ts` sem fuso | "servidor ✔ / web ✘" | trechos de código |
| 6 | Fórmula `Date.now() / DAY_MS` animada | "Pobre Lingo" | tipografia |
| 7 | Print de terminal com os três horários; destaque na linha das 21h01 | "20778 → 20779" | `term-04d4a9b.png` |
| 8 | Cartão do commit b766f2f e do 04d4a9b | "o helper já existia" | cartões de commit |
| 9 | Lista de quatro regras aparecendo uma a uma | regras | ícones simples |
| 10 | Volta à linha de código, cursor piscando | "instante ou dia?" | tipografia |

Aviso de IA na abertura (cena 1) e na descrição do vídeo, conforme roteiro.md.
