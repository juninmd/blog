# O laço que não sabia parar (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 3 a 4 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "Esse laço só parava se alguma coisa encolhesse." | Código do `loop` com uma seta circular girando em volta. |
| 0:15 | "O AI Session Monitor mostra quanto sobra das minhas sessões de IA." | Print do repositório (painel-mock.png), zoom nos cartões. |
| 0:35 | "Ele guarda 35 dias de histórico, com teto de 1 mega." | Cartão do commit fee301b; barra de 1 MiB enchendo. |
| 0:55 | "Passou do limite? Corta 10% e tenta de novo." | Pilha de pontos perdendo a base a cada volta: 100, 90, 81... |
| 1:20 | "Até chegar em zero. Aí cortar 10% é cortar nada." | Pilha vazia; contador travado em 0; seta continua girando. |
| 1:45 | "Só não trava porque o vazio tem 25 bytes." | `{"version":1,"series":[]}` ao lado de uma régua de 1 MiB. |
| 2:05 | "E isso roda segurando a trava que a tela usa." | Cartão do commit b5d1d1e; cadeado fechado, consulta da UI na fila. |
| 2:30 | "O conserto: se não sobrou nada, desiste." | Cartão do commit 41e7d50, destaque no `if points == 0`. |
| 2:50 | "Antes: mais de um minuto até o timeout. Depois: na hora." | Prints term-886f472.png e term-41e7d50.png lado a lado. |
| 3:15 | "Todo laço precisa provar que anda." | Frases finais na tela; ícone de bandeja do Windows. |

## Storyboard

1. **Gancho:** seta circular girando em volta de um `loop` sem condição no topo.
2. **Contexto:** painel do README (docs/screenshot.png do ai-session-monitor), dados do mock.
3. **O teto:** cartão do commit fee301b + barra de 1 MiB.
4. **O corte:** pilha de pontos diminuindo 10% por volta até zerar e travar.
5. **A prova escondida:** 25 bytes contra 1 MiB, duas constantes em arquivos diferentes ligadas por uma linha pontilhada.
6. **O agravante:** cartão do commit b5d1d1e; cadeado do estado e a consulta da UI esperando.
7. **Conserto:** cartão do commit 41e7d50 + prints reais term-886f472.png e term-41e7d50.png.
8. **Fechamento:** quatro lições em texto na tela; menção ao `Number("")` do radar-ofertas.

Assets: imagens em docs/public/imagens/2026-12-06-o-laco-que-nao-sabia-parar/.
