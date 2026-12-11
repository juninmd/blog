# Vídeo: Meu radar esquecia o que nunca tinha me contado

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Um bot que lê meus repositórios e só me avisa do que me afeta.

**[Cena 2]** Para não repetir, ele lembra: "visto" e "sem repositório". Num SQLite.

**[Cena 3]** Bug 1: linha gigante da IA, Telegram responde 400. O digest se perdia.

**[Cena 4]** Bug 2: npm responde 429. Meu código grava "sem repositório". Para sempre.

**[Cena 5]** "O registry não muda de ideia." Mas quem respondeu foi o "agora não".

**[Cena 6]** Bug 3: marca como visto, depois tenta enviar. O envio falha. Ninguém fica sabendo.

**[Cena 7]** O teste novo contra o código antigo: hono v4.7.0 marcada como vista com o Telegram em 502.

**[Cena 8]** 22/11: marca só depois de entregar. Dois testes verdes.

**[Cena 9]** Estado só se grava depois do efeito. Duplicata eu vejo. Sumiço, não.

## Storyboard

| Cena | Visual | Texto na tela | Assets |
|---|---|---|---|
| 1 | Pastas de repos virando um ranking de dependências | "só o que me afeta" | ícones npm e Actions |
| 2 | Duas tabelas SQLite desenhadas: vistos, repo_cache | "a memória do bot" | diagrama simples |
| 3 | Bolha de mensagem gigante batendo num limite, "400" em vermelho | "o digest se perdia" | cartão 01aa4e0 |
| 4 | Resposta 429 entrando no cache como "" | "\"\" = sem repo" | cartão bc80c4f |
| 5 | Citação do comentário do db.ts | "o registry não muda de ideia" | código real |
| 6 | Linha do tempo: marcarVisto → sendTelegram ✗ | "visto ≠ entregue" | trecho do diff |
| 7 | Print do teste falhando | "1 fail" | term-antes-0c3437c.png |
| 8 | Ordem invertida, print verde | "2 pass" | term-0c3437c.png |
| 9 | Frase final centralizada | "estado depois do efeito" | — |
