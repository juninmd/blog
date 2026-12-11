# A miniatura atrasada que liberava a vaga da pasta nova (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 4 a 5 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "Uma fila que prometia no máximo 8. E deixava passar 9." | Contador "8/8" com uma nona barra entrando por baixo. |
| 0:15 | "O Vislo é o meu visualizador de imagens. Em novembro ganhou uma galeria." | Print real da galeria (assets/screenshots/gallery.png). |
| 0:40 | "As células na tela eram as primeiras a ser descartadas pelo backend." | Pilha de 256 pedidos; os de baixo (na tela) caindo com 503. |
| 1:10 | "A fila de 8 resolveu: de 293 células vazias para zero." | Cartão do commit 4cf58c9; tabela do BENCHMARK.md animando "293 de 312" → "0". |
| 1:40 | "Mas cada pedido era só um número. E toda pasta começa no zero." | Duas grades, pasta A e pasta B, com a célula 0 destacada nas duas. |
| 2:10 | "A resposta atrasada da pasta A liberava a vaga da pasta B." | Seta do "done(0)" da pasta A apagando a célula 0 da pasta B; nona barra entra. |
| 2:40 | "E o contador continuava dizendo que estava tudo certo." | Print do terminal: "expected [ 2, [ 0, 1, 2 ] ]" com o 2 e o 3 destacados. |
| 3:10 | "O teste antigo usava 7 e 9. Nunca reusava a chave." | Trecho do teste antigo com 7 e 9 circulados. |
| 3:30 | "O conserto: cada pedido lembra de que geração ele é." | Cartão do commit 3299409; trecho do `release(key, gen)`. |
| 4:00 | "Chave não é identidade. Limpar não é cancelar." | Frase final na tela; ícone do Vislo. |

## Storyboard

1. **Gancho:** contador de vagas 8/8, nona barra entra. Texto: "no máximo 8?".
2. **Contexto:** print real da galeria do Vislo, zoom lento.
3. **Problema original:** animação da fila do backend (mais novo primeiro, limite 256) descartando as células visíveis.
4. **Conserto 1:** cartão do commit 4cf58c9 + números do BENCHMARK.md.
5. **O furo:** pastas A e B lado a lado, ambas com índice 0; "done(0)" atrasado atravessa de A para B.
6. **Evidência:** print real do vitest falhando contra 4cf58c9 (term-4cf58c9.png).
7. **Conserto 2:** cartão do commit 3299409, código do `release`, print do vitest passando (term-3299409.png).
8. **Fechamento:** três lições em texto na tela.

Assets: imagens em docs/public/imagens/2026-12-03-a-miniatura-atrasada-da-pasta-anterior/.
