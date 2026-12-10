# As tags de uma letra (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 3 a 4 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "Meu gerador de Shorts quase mandou pro YouTube as tags 's', 'e' e 'm'." | Campo de tags do YouTube recebendo letras soltas, uma a uma. |
| 0:15 | "No fim do pipeline, uma IA escreve título, descrição e tags." | Fluxo animado: vídeo → whisper → LLM → corte → JSON de metadados. |
| 0:35 | "O prompt pede uma lista. Às vezes vem uma string." | JSON com `"tags": ["tag1"]` se transformando em `"tags": "seminario fe"`. |
| 0:55 | "E três pontinhos espalham string letra por letra." | `[..."seminario fe"]` explodindo em caixinhas de letras. |
| 1:20 | "Em novembro eu criei um filtro para as tags." | Cartão do commit 38a2722; régua de 30 caracteres e de 500. |
| 1:40 | "Ele confere uma tag por vez. Cada letra passa." | Checklist ao lado de cada letra: texto ✓, curta ✓, única ✓. |
| 2:05 | "O conserto: perguntar se é lista antes de espalhar." | Cartão do commit dc3ebad e o print term-dc3ebad.png (antes falha, depois passa). |
| 2:30 | "Na mesma noite, o quiz em russo virava texto vazio." | Cartão 3e4584a e print term-3e4584a.png: "Москва" → "" → "москва". |
| 2:55 | "E uma URL com 4030 parecia um erro 403." | `.../video/4030.mp4` com "403" destacado, depois `\b403\b`. |
| 3:15 | "Resposta de IA é entrada de usuário. O código confere." | Frase final na tela sobre fundo do repositório. |
