# Vídeo: Trocar a senha mestra apagava todos os meus códigos 2FA

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Um gerenciador de 2FA local. Sem nuvem. Os segredos só na minha máquina.

**[Cena 2]** Setembro: o cofre passa a ser cifrado. Chave derivada da senha mestra.

**[Cena 3]** Troquei a senha. "Senha alterada com sucesso!"

**[Cena 4]** Por baixo: sal novo, chave nova, cofre ainda trancado com a velha.

**[Cena 5]** A decifração falha. Vira lista vazia. E a próxima conta sobrescreve tudo.

**[Cena 6]** 20 de novembro: rekeyVault. Lê com a velha, cifra com a nova.

**[Cena 7]** 22 de novembro: o conserto trocava a chave antes de gravar.

**[Cena 8]** O teste sabota a escrita. Antes, falha. Depois, passa.

**[Cena 9]** Lê com a velha. Grava com a nova. Só então troca.

**[Cena 10]** Sucesso na tela não é sucesso no disco.

## Storyboard

| Cena | Visual | Texto na tela | Assets |
| --- | --- | --- | --- |
| 1 | Cadeado com chave, zoom lento | 2fac | motion |
| 2 | Cartão do commit do cofre cifrado | AES-256-GCM + Argon2id | docs/public/imagens/2026-11-28-trocar-a-senha-apagava-meus-codigos/b8672a8.png |
| 3 | Toast verde aparecendo | Senha alterada com sucesso! | motion |
| 4 | Duas chaves, a velha some | Sal novo, chave nova | motion |
| 5 | Lista esvaziando, item novo por cima | Cofre sobrescrito | motion |
| 6 | Cartão do primeiro conserto | rekeyVault | docs/public/imagens/2026-11-28-trocar-a-senha-apagava-meus-codigos/070c5d1.png |
| 7 | Duas linhas de código trocando de lugar | setSessionKey / setTwoFAItems | docs/public/imagens/2026-11-28-trocar-a-senha-apagava-meus-codigos/5a8361a.png |
| 8 | Terminal: FAIL e depois PASS | disk full | docs/public/imagens/2026-11-28-trocar-a-senha-apagava-meus-codigos/term-5a8361a.png |
| 9 | Três passos numerados | Lê, grava, troca | motion |
| 10 | Toast verde com rachadura | Sucesso na tela ≠ sucesso no disco | motion |
