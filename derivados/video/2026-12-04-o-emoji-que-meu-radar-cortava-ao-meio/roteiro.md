# O emoji que meu radar cortava ao meio (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 3 a 4 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "Meu radar cortava emoji ao meio. Com uma linha de código." | 🎸 partindo em dois, metade vira losango com interrogação. |
| 0:15 | "O Rolê Radar junta shows e eventos de Franca e Ribeirão Preto." | Hero do README do role-radar (docs/screenshots/hero.webp). |
| 0:35 | "O corpo das matérias tinha teto de 2000. E o corte era com slice." | Trecho `text.slice(0, MAX_BODY)` com o 2000 destacado. |
| 0:55 | "Slice conta unidades UTF-16. Emoji ocupa duas." | Régua de caixinhas: letras uma caixa, 🎸 duas caixas; tesoura no meio. |
| 1:20 | "O conserto: Array.from, que anda por code point." | Cartão do commit 45add8d; print do terminal (term-45add8d.png) linhas "antes" e "depois". |
| 1:50 | "Mas a família com ZWJ ainda quebra. Só o Segmenter segura." | Mesmo print, zoom nas duas últimas linhas. |
| 2:15 | "E o decode de HTML desfazia escape duas vezes." | Setas: `&amp;quot;` → `&quot;` → `"`, a segunda seta em vermelho. |
| 2:40 | "Bastou mover o &amp; para o fim." | Cartão do commit 738722f; print do terminal (term-738722f.png). |
| 3:05 | "Cortar texto é escolher uma unidade. Escape tem ordem." | Frases finais na tela; ícone 📡 do Rolê Radar. |

## Storyboard

1. **Gancho:** emoji de violão partido ao meio; metade vira o caractere de substituição.
2. **Contexto:** hero do README do role-radar, zoom lento no painel Explorar.
3. **O corte:** régua de unidades UTF-16 com a tesoura caindo entre os dois surrogates.
4. **Conserto 1:** cartão do commit 45add8d + print real term-45add8d.png.
5. **A borda seguinte:** emoji de família se desmontando em 5 peças com `Array.from`, inteiro com `Intl.Segmenter`.
6. **O decode:** cadeia de replaces animada, mostrando a dupla decodificação.
7. **Conserto 2:** cartão do commit 738722f + print real term-738722f.png.
8. **Fechamento:** três lições em texto na tela.

Assets: imagens em docs/public/imagens/2026-12-04-o-emoji-que-meu-radar-cortava-ao-meio/.
