# Três versões major num dia: o tokenix ficou menor e melhor (vídeo)

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

**Formato:** YouTube, motion graphics, 5 a 6 minutos.

| Tempo | Narração | Tela / motion |
| --- | --- | --- |
| 0:00 | "Três versões major em um dia. E quase tudo foi apagar código." | Tags v1.3.8 → v2.0.0 → v2.1.0 → v3.0.0 caindo numa linha do tempo de 1º/12. |
| 0:20 | "O tokenix fica entre o agente de código e o repositório, para o agente ler só o que precisa." | Diagrama agente → tokenix → repo. |
| 0:45 | "Ele também caçava segredos vazados. Útil, mas não é economizar token." | Cartão do commit 02975d3; contador -4.599 linhas. |
| 1:30 | "Isso virou outra ferramenta, o egrix." | Seta de `scan-secrets` e `egress-audit` saindo para um bloco "egrix". |
| 2:00 | "Aí veio o benchmark: mesmo agente, com e sem tokenix, testes escondidos." | Cartão do commit 30d6754; dois braços lado a lado. |
| 2:40 | "E o braço com tokenix estava medindo nada, porque o hook não carregava." | Contador `hook_intercepts: 0` piscando em vermelho. |
| 3:10 | "O piloto é pequeno: cinco tarefas que o Haiku acerta sempre. É direção, não resultado." | Texto na tela com o limite do README. |
| 3:40 | "O impact gastava até 31 vezes os tokens do grep." | Barra "grep" pequena vs barra "impact" 2,8x a 31x. |
| 4:10 | "E o grafo achava que o centro do projeto era uma função chamada path." | Print real da aba Graph com `path`, `lines`, `trim` destacados. |
| 4:40 | "Saíram. Ficou o que se sustenta: callers, blast e flow." | Cartão do commit b83478f. |
| 5:00 | "Tirar comando é quebrar contrato. Quebrar contrato é major." | Frase final na tela; logo do tokenix. |

## Storyboard

1. Linha do tempo de 1º/12 com quatro tags (assets: lista de tags do repo).
2. Diagrama agente → tokenix → repositório.
3. Cartão `02975d3.png` + contador animado de linhas removidas.
4. Bloco "egrix" recebendo os dois comandos.
5. Cartão `30d6754.png` + dois braços (baseline / tokenix).
6. Destaque `hook_intercepts: 0`.
7. Barras comparando grep e impact (2,8x a 31x, do commit b83478f).
8. Print `graph-antes-b83478f.png` com zoom em path/lines/trim.
9. Cartão `b83478f.png` e frase de fechamento.

Assets em `docs/public/imagens/2026-12-02-tres-majors-num-dia-no-tokenix/`.
