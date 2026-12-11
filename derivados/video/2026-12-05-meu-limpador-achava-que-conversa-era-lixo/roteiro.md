# Vídeo: Meu limpador de disco achava que conversa era lixo

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Eu fiz um limpador de disco. O trabalho dele é apagar coisas dos outros.

**[Cena 2]** 10 de novembro: entra na lista de caches uma pasta do Gemini CLI. Nome: tmp.

**[Cena 3]** Só que é ali que o Gemini CLI guarda as conversas salvas. Por 25 dias, o Faxina oferecia apagar.

**[Cena 4]** A regra que proibia isso já estava escrita desde 20 de outubro.

**[Cena 5]** O teste procurava palavras: cookie, session, password. "tmp" passou limpo.

**[Cena 6]** Mesma semana: pesos de IA marcados por padrão. Cache do llama.cpp também.

**[Cena 7]** E o `~/.config` podia sair inteiro, levando os logins do gh e do gcloud.

**[Cena 8]** As correções: tirar a pasta, opt-in nos pesos, proteger os ancestrais. E asserts no lugar de prosa.

**[Cena 9]** Lixo é o que dá para recriar sem você. O resto não é do limpador decidir.

## Storyboard

| Cena | Visual | Texto na tela | Assets |
|---|---|---|---|
| 1 | Mapa do disco em blocos coloridos sendo sugado por um buraco negro | "o produto é apagar" | estética do README do faxina |
| 2 | Linha `.gemini/tmp` entrando numa lista de caminhos | "tmp = temporário?" | cartão 19a33e2 |
| 3 | A pasta abre e mostra `chats/` | "conversas, não cache" | caminho da doc do Gemini CLI |
| 4 | Linha do AGENTS.md destacada | "Chat transcripts stay out" | trecho real do AGENTS.md |
| 5 | Lista FORBIDDEN passando por `.gemini/tmp` sem acender | "o nome mentia" | trecho do teste |
| 6 | Caixas de seleção marcadas sozinhas, depois desmarcadas | "pesos = opt-in" | cartão 5c72be8 |
| 7 | Árvore `~/.config` com `gh` e `gcloud` dentro, cadeado aparecendo na raiz | "protege a mãe também" | cartão 11a45de |
| 8 | Diff removendo a linha, `CHAT_STORES` aparecendo no teste | "prosa → assert" | cartão 9647060 |
| 9 | Frase final centralizada | "lixo é o que dá para recriar" | — |
