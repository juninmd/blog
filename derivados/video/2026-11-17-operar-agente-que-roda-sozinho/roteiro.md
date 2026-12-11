# Roteiro do vídeo: Cinco lições de operação que meu agente de notícias me ensinou

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Duração estimada: 4 minutos. Narração em off sobre motion. Números entre colchetes remetem às cenas do storyboard.

[1] Meu agente de notícias publica sozinho, de hora em hora. Escrever é a parte fácil. Hoje é sobre o que acontece quando algo quebra às três da manhã.

[2] Lição um. Cada edição vai para dois lugares: GitHub e banco. Sem transação entre eles. Eu commito primeiro. Se o processo morre no meio, sobra uma página órfã, e a próxima publicação adota essa página sem mandar notificação de novo.

[3] Lição dois. Notificação é fila. Tenta de novo de cinco minutos até seis horas. Cinco falhas, vai para a fila de mortos.

[4] Lição três. O agente melhora o próprio prompt, mas só com nota. Candidata que regride é rejeitada, tudo fica salvo, e tem rollback.

[5] Lição quatro. O crawl do Reddit levava mais que o job de uma hora. Nunca terminava, e recomeçava do zero. Agora tem teto de 20 minutos e um cursor que faz a fila girar.

[6] Lição cinco. Corrigir e retratar também são publicação. Toda versão fica guardada. A retratação tira do ar, mas preserva o que estava escrito.

[7] E um comando de saúde que diz, em JSON, se está tudo bem.

[8] O difícil não era o prompt. Era operação, como sempre. O texto completo está no blog.

## Storyboard

Paleta do blog ("Sódio"): fundo asfalto escuro, destaque em âmbar quente. Tipografia sem serifa, grande. Mesmo estilo visual do vídeo sobre o slop, como episódio 2 da série.

1. **Gancho.** Relógio digital marcando 03:00 em âmbar; um alerta pisca. Texto: "Ninguém está olhando."
2. **Commit antes do banco.** Duas caixas, "GitHub" e "Banco". Uma seta entra no GitHub, raio corta a seta para o banco. Uma página órfã fica flutuando; na cena seguinte, uma mão "reconcile" a encaixa de volta. Ícone de sino riscado (sem notificação).
3. **Outbox.** Envelopes numa esteira; um bate e volta, com timer crescendo 5 min → 6 h. No quinto retorno, cai numa caixa "dead-letter".
4. **Prompt com nota.** Cards de prompt candidatos passando por um portão com placar; um com nota baixa é carimbado "rejeitado" e vai para um arquivo. Botão "rollback" acende no canto.
5. **Crawl sem fim.** Barra de progresso do Reddit passando do fim da linha de "1 h" e voltando a 0%, em loop (3 vezes). Depois a linha "20 min" corta a barra e um marcador de cursor avança na lista de comunidades.
6. **Retratação.** Página publicada vira um aviso cinza; ao lado, uma pilha de revisões mostra a versão antiga intacta. Selos "fora do feed", "fora do sitemap".
7. **Saúde.** Terminal com `npm run health` e um JSON pequeno com "ok" em âmbar.
8. **Fecho.** Frase em tela cheia: "O difícil é operação." Depois logo do blog e URL.

Assets: ícones genéricos (sem marcas), trilha lo-fi, nenhum print de dados reais.
