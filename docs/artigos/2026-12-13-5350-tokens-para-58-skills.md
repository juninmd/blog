---
title: "5.350 tokens para 58 skills"
description: "Medi, commit a commit, quanto custa o índice do meu catálogo de skills para assistentes de código. O teto de 5.350 tokens nunca mudou; o catálogo foi de 32 para 59 skills e, quando duas descrições ganharam 19 tokens, a conta estourou e a skill de iOS saiu."
date: 2026-12-13
categoria: artigos
formato: analise
repo: skills
tags: [skills, claude-code, agentes, tokens, catalogo, orcamento]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/skills
  - https://github.com/juninmd/skills/blob/master/.agents/tools/tokens-report.mjs
  - https://github.com/juninmd/skills/commit/e9c19ee
  - https://github.com/juninmd/skills/commit/b88508a
  - https://github.com/juninmd/skills/commit/59cdaff
  - https://github.com/juninmd/skills/commit/7d1fe9c
  - https://github.com/juninmd/skills/commit/493249c
  - https://github.com/juninmd/skills/commit/4372002
---

O `juninmd/skills` é o catálogo de procedimentos que eu carrego nos assistentes de código: Claude Code, Codex, OpenCode, Cursor e companhia. Cada skill é uma pasta com um `SKILL.md` e uma pasta `references/` ao lado. O assistente não lê tudo. Ele lê só uma linha de cada skill, a `description`, e é por ela que decide qual domínio abrir. O resto só carrega quando a skill é escolhida.

Essa linha tem preço. O índice com todas as descrições entra em toda conversa, antes de qualquer pedido. Por isso o repositório tem um script, `tokens-report.mjs`, que estima o custo (caracteres divididos por quatro) e reprova o `pnpm validate` quando o índice passa de um teto. O teto chama tier 1 e vale 5.350 tokens. Cada descrição, sozinha, pode custar no máximo 100.

Eu queria saber como esse número se comportou ao longo dos dois meses do repositório. Então passei pelos commits do `master` e recalculei o tier 1 em cada ponto em que o catálogo mudou de tamanho, com a mesma fórmula do script.

## Dois meses em uma tabela

| Data | Commit | Skills | Tier 1 (tokens) | Média por skill |
|---|---|---:|---:|---:|
| 13/10 | `e9c19ee` (primeiro commit) | 32 | 2.950 | 92,2 |
| 04/11 | `46f5edd` | 37 | 3.420 | 92,4 |
| 23/11 | `02177a5` | 44 | 4.073 | 92,6 |
| 29/11 | `b88508a` | 50 | 4.588 | 91,8 |
| 01/12 | `85dfed2` | 56 | 5.078 | 90,7 |
| 05/12 | `73dee02` | 58 | 5.283 | 91,1 |
| 07/12 | `7d1fe9c` | 59 | 5.347 | 90,6 |
| 10/12 | `493249c` | 59 | 5.366 | 90,9 |
| 11/12 | `4372002` | 58 | 5.254 | 90,6 |

Duas coisas saltam. A primeira é que o teto não andou: 5.350 já estava no primeiro commit, quando o catálogo usava pouco mais da metade dele. A segunda é a coluna da direita. A média por descrição ficou entre 90 e 93 tokens o tempo todo, colada no limite individual de 100. O catálogo cresceu somando skills, nunca encolhendo as frases.

Hoje, das 58 descrições, 42 custam 90 tokens ou mais e 15 estão entre 95 e 100. A mais cara é `rust-engineering`, com 100 cravados. Com média de 91, a conta é curta: 5.350 dividido por 91 dá 58 e pouco. O teto, na prática, comporta 58 skills.

## A skill 59 comeu a folga

Em 7 de dezembro entrou a `design-focus`, um passe de redesenho por subtração: veredito franco, uma ideia por tela, menos caixas e selos, print de antes e depois. A descrição dela é a mais enxuta do catálogo, 64 tokens. Mesmo assim, o índice foi para 5.347. Sobraram 3 tokens.

![Commit 7d1fe9c do juninmd/skills, de 07/12/2026: "feat(skills): add design-focus, a subtractive UI redesign pass (#199)", a 59ª skill do catálogo](/imagens/2026-12-13-5350-tokens-para-58-skills/7d1fe9c.png)

Ninguém reparou, porque o check passava. Três tokens são uma palavra e meia.

## Dezenove tokens a mais

Em 10 de dezembro, a revisão semanal de roteamento achou três avisos nos evals: WidgetKit, "porta em uso" e uma margem apertada no roteamento de TypeScript. O conserto foi afiar duas descrições. A `ios-engineering` trocou "WidgetKit" por "WidgetKit timelines and Lock Screen widgets" e subiu de 91 para 99 tokens. A `tooling-dev` foi de 87 para 98. A mensagem do commit diz que as duas ficaram "dentro do orçamento de 100 tokens". E ficaram. Só que o orçamento que importava era o outro.

![Commit 493249c do juninmd/skills, de 10/12/2026: "fix(routing): route widget and busy-port prompts to ios-engineering and tooling-dev (#198)", que afiou duas descrições e somou 19 tokens ao índice](/imagens/2026-12-13-5350-tokens-para-58-skills/493249c.png)

5.347 mais 19 dá 5.366. Dezesseis acima do teto. Rodei o próprio script do repositório num worktree desse commit e ele reprova, com código de saída 1. O commit entrou no `master` mesmo assim; pelo histórico, não consigo dizer por que o CI deixou passar. O que eu sei é que o PR seguinte encontrou o problema já instalado: a descrição do #203 diz que encurtou três descrições "para voltar ao orçamento tier-1 (5366 -> 5350), que já falhava no master".

## O conserto que virou corte

O #203 nasceu para outra coisa: trazer três ideias de um digest do X de 11 de dezembro (contaminação de busca, um loop de análise de erros para evals e regras de quando delegar a subagentes). Para caber, a primeira versão aparou as descrições de `ci-healing`, `web-research` e `agent-orchestration`. Funcionava, mas cada skill ficava um pouco pior de achar, para pagar uma conta que não era dela.

O segundo commit do mesmo PR foi por outro caminho. A mensagem é curta: "Junin does not develop for iOS". A `ios-engineering` saiu inteira, com referências de SwiftUI, Swift, UIKit e Metal, o arquivo de evals, o espelho no plugin mobile e as menções nas listas de "Not this skill" das vizinhas. O cartão do commit mostra 6.829 linhas removidas.

![Commit 4372002 do juninmd/skills, de 11/12/2026: "feat(skills): search smuggling, loop de error analysis e delegação de subagentes (#203)", que remove a ios-engineering e devolve o índice para 5.254 tokens](/imagens/2026-12-13-5350-tokens-para-58-skills/4372002.png)

Com os 99 tokens dela fora, o índice caiu para 5.254 e sobrou espaço para devolver às três descrições o texto que tinham perdido. Rodando o `tokens:check` nos dois commits, a diferença aparece inteira:

![Saída real do tokens-report.mjs do juninmd/skills: no commit 493249c, ios-engineering custa 99, tooling-dev 98 e o total ~5366/5350 dá ERROR; no commit 4372002, a ios-engineering some, o total fica ~5254/5350 e o check passa](/imagens/2026-12-13-5350-tokens-para-58-skills/term-493249c.png)

## O que a tabela diz sobre o catálogo

Olhando a série inteira, o crescimento não foi uma linha reta de adições. Em 29 de novembro, o `b88508a` reorganizou o catálogo: entraram nove skills (evals de IA, autenticação, Electron, servidor MCP, custos de nuvem, entre outras) e saíram três. No dia seguinte, o `59cdaff` dividiu as skills de mobile e de backends compilados por stack (Android, Flutter, Go, .NET, React Native, Rust) e fundiu a `portkill` e a de identificação de mídia em vizinhas. Já havia gente saindo, mas em reorganizações: fusões, divisões por stack, nomes novos. A ios foi a primeira a sair por um motivo só, o de não servir para mim.

E é isso que eu gosto nessa história. Um teto fixo de tokens parecia uma regra de economia, e acabou sendo uma regra de escopo. Enquanto havia folga, o catálogo aceitava tudo que talvez fosse útil um dia, inclusive 22 mil tokens de referências de Swift para um dono que não abre o Xcode. Quando a folga acabou, a pergunta mudou de "isso ajuda?" para "isso ajuda mais do que as 58 outras linhas que entram em toda conversa?". A ios perdeu nessa pergunta, e perdeu com razão.

Tem uma lição técnica menor, também. O commit que estourou o teto respeitou a regra local (cada descrição abaixo de 100) e quebrou a global. Afiar uma descrição para melhorar o roteamento é exatamente o tipo de mudança que parece inofensiva, porque mexe em meia frase. Com o índice a 3 tokens do limite, meia frase de duas skills custou 19.

O comentário do `tokens-report.mjs` chama o teto de catraca: ele só pode subir de propósito, e o catálogo deve crescer "adicionando skills, nunca deixando as descrições engordarem". A tabela mostra que a segunda metade da frase foi cumprida à risca. A primeira tem um limite que eu não tinha calculado: com descrições de 91 tokens, a próxima skill que entrar vai precisar que outra saia, ou que alguém mexa no 5.350 sabendo o que está trocando.

Hoje o catálogo tem 58 skills e 96 tokens de folga. Dá para uma.
