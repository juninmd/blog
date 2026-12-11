# O rastro que esquecia o fim (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 3 a 4 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "O rastro mostrava o começo do caminho e esquecia o fim." | Linha de trajeto num mapa estilizado sendo desenhada e parando antes do pin final. |
| 0:15 | "O Perto é o app de localização da minha família. Sem login, só um código." | Código de pareamento `K7M4-QX2P` digitado; dois avatares se conectam. |
| 0:35 | "O rastro tinha um teto: 5000 pontos." | Consulta SQL na tela, destaque em `ORDER BY ts ASC LIMIT 5000`. |
| 0:55 | "Ordem crescente mais limite: os 5000 mais antigos." | Fila de 6000 pontos; os últimos 1000 caem para fora da tela. |
| 1:20 | "No teste, o rastro acabava 2 horas e 13 minutos atrás." | Print term-rastro-2b63788.png, zoom em "2h13min28s atrás". |
| 1:40 | "A correção: pega os mais novos e reordena por fora." | Cartão do commit 28f0a5c; subconsulta montada em duas camadas. |
| 2:00 | "Agora termina 8 segundos atrás." | Print term-rastro-28f0a5c.png. |
| 2:15 | "No mesmo dia: 47 graus, 59 minutos e 60 segundos." | Print term-dms-28f0a5c.png; o "60.0" pisca em vermelho. |
| 2:35 | "Arredondar uma vez, no começo, deixa o 'vai um' passar." | Cartão do commit 481a69e; contador tipo odômetro virando 59→00 e 47→48. |
| 2:55 | "E um 429 virava 'sem endereço' guardado no cache." | Cartão do commit 80e5936; comentário `// não guarda falhas em cache` riscado e reescrito. |
| 3:15 | "Todo limite escolhe quem fica de fora." | Três lições finais em texto na tela. |

## Storyboard

1. **Gancho:** trajeto num mapa estilizado que para antes do pin "agora".
2. **Contexto:** pareamento por código, dois avatares no mapa (ilustração, sem dados reais).
3. **O teto:** SQL com `ORDER BY ts ASC LIMIT 5000`, as duas cláusulas acendendo separadas e depois juntas.
4. **O corte:** 6000 pontos em fila; os 1000 mais recentes saem da tela.
5. **Antes e depois:** prints reais term-rastro-2b63788.png e term-rastro-28f0a5c.png + cartão do commit 28f0a5c.
6. **Sessenta segundos:** prints term-dms-28f0a5c.png e term-dms-481a69e.png + cartão do commit 481a69e; odômetro mostrando o "vai um".
7. **Cache da falha:** cartão do commit 80e5936; resposta 429 entrando no cache e sendo barrada depois da correção.
8. **Fechamento:** três lições em texto na tela.

Assets: imagens em docs/public/imagens/2026-12-08-o-rastro-que-esquecia-o-fim/.
