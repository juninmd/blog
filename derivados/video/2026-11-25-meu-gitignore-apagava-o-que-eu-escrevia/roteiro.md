# Vídeo: Meu gerador de .gitignore apagava o que eu escrevia à mão

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Uma linha no `.gitignore`. Rodo o gerador de novo. A linha sumiu.

**[Cena 2]** 2018: o gign baixava do gitignore.io e gravava por cima. Sem ler nada.

**[Cena 3]** 2026: templates offline e um agente de IA adicionando detecção toda semana. 939 entradas.

**[Cena 4]** E o comportamento de 2018 continuava lá. `grep` conta: zero regras sobreviveram.

**[Cena 5]** 19/11, #277: as regras manuais ganham uma seção própria.

**[Cena 6]** Mas `### Node ###` do gitignore.io parecia saída do gign. Regra perdida de novo.

**[Cena 7]** 20/11, #280: só é gerado o título que o gign escreve. E o Flatpak para de aparecer em todo projeto.

**[Cena 8]** O buraco mais comum: `echo regra >> .gitignore`. Sumia.

**[Cena 9]** 22/11, #282: "eu geraria essa linha agora?" Se não, é sua.

**[Cena 10]** Arquivo gerado que gente edita é arquivo compartilhado. Leia antes de escrever.

## Storyboard

| Cena | Visual | Texto na tela | Motion |
| --- | --- | --- | --- |
| 1 | Terminal com um `.gitignore` aberto | `notas-pessoais/` | A linha se desfaz em pixels |
| 2 | Linha do tempo começando em 2018 | `writeFileSync` | Arquivo novo cai em cima do antigo |
| 3 | Lista de ferramentas crescendo | `939 entradas` | Contador subindo rápido |
| 4 | Print real `term-33ea8aa.png` | `0` | Zoom no resultado do grep |
| 5 | Cartão do commit bade232 | `#277 · Custom rules (preserved)` | Seção nova desliza para o fim do arquivo |
| 6 | Cabeçalho `### Node ###` | `formato ≠ autoria` | Cabeçalho pisca em vermelho |
| 7 | Cartão do commit 128103b | `#280` · `flatpak` riscado | Tag riscada some da lista |
| 8 | Terminal com `echo >> .gitignore` | `0` | Linha anexada evapora |
| 9 | Cartão do commit 04d89a2 e print `term-04d89a2.png` | `eu geraria essa linha?` | Grep muda de 0 para 1 |
| 10 | Arquivo dividido em duas cores (gerado e manual) | `leia antes de escrever` | Corte seco para logo |

Assets: prints e cartões gerados para o post em docs/public/imagens/2026-11-25-meu-gitignore-apagava-o-que-eu-escrevia/.
