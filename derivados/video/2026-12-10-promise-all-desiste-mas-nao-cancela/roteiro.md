# Vídeo: O Promise.all desiste, mas não cancela

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** O nerd-watch passa o dia pedindo coisa para servidor dos outros. E servidor dos outros tem cota.

**[Cena 2]** 20 de novembro: o addon de torrent responde 429. Nasce o mapLimit, quatro em voo por vez.

**[Cena 3]** Um cursor, três workers, cada um num laço pegando o próximo item.

**[Cena 4]** 21 de novembro: limite NaN vira zero workers. Nenhuma chamada, nenhum erro, array cheio de buracos.

**[Cena 5]** Agora o bug: 20 temporadas, a primeira falha. O Promise.all rejeita com 3 chamadas iniciadas.

**[Cena 6]** Mas os workers não sabem. Continuam. 20 de 20 chamadas disparadas para ninguém.

**[Cena 7]** 5 de dezembro: uma flag de falha. Mesmo cenário, 3 de 20.

**[Cena 8]** Três respostas honestas: parar de iniciar, abortar quem está em voo, ou nunca falhar.

**[Cena 9]** Rejeitar não é parar. Depois do erro também é comportamento, e precisa de teste.
