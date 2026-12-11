# O sorteio viciado do meu app de loteria (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 3 a 4 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "Meu app de loteria compara tudo com o acaso. O acaso era viciado." | Globo de bolinhas girando; uma bolinha "2" saindo mais que as outras. |
| 0:15 | "O Lotofácil Facilitador diz que nenhuma estratégia prevê o sorteio." | Print do repositório (gerador.png), zoom no README "A verdade matemática". |
| 0:35 | "Três lugares embaralhavam com sort e Math.random menos meio." | Linha `sort(() => Math.random() - 0.5)` digitada na tela, três vezes. |
| 0:55 | "Na Random Forest, desde janeiro." | Cartão do commit a59afd2; árvores com features caindo do topo. |
| 1:15 | "Na aposta aleatória do backtest, desde julho." | Cartão do commit 298e492; três linhas de gráfico, uma marcada "aleatória". |
| 1:35 | "O sort espera um comparador consistente. Uma moeda não é." | Comparador `a < b?` virando cara ou coroa a cada chamada. |
| 2:00 | "Nunca dá exatamente um sobre 5.040." | Frações 1/2, 1/4, 1/8 somando e nunca encaixando em 1/5040. |
| 2:20 | "A feature 4 saía 21% menos. A dezena 2, 22% mais." | Print real term-4d389fd.png, destaque nas linhas "antes". |
| 2:45 | "O conserto: Fisher-Yates parcial, e um teste que conta." | Cartão do commit 4d389fd; animação das k trocas do sampleK. |
| 3:10 | "Parecer aleatório não é teste." | Três lições na tela; barras de frequência ficando todas iguais. |

## Storyboard

1. **Gancho:** globo de bingo com uma bolinha saindo mais que as outras.
2. **Contexto:** gerador.png (docs/screenshots/depois-gerador.png do lotofacil-facilitador) e a seção "A verdade matemática" do README.
3. **O truque:** a linha do sort com comparador aleatório, nos três lugares.
4. **A história:** cartões dos commits a59afd2 (Random Forest) e 298e492 (backtest walk-forward).
5. **Por que mente:** comparador virando moeda; frações com denominador potência de 2 que não fecham 1/5040.
6. **A medição:** print real term-4d389fd.png, antes e depois.
7. **Conserto:** cartão do commit 4d389fd; animação do Fisher-Yates parcial com k = 3.
8. **Fechamento:** três lições em texto na tela.

Assets: imagens em docs/public/imagens/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/.
