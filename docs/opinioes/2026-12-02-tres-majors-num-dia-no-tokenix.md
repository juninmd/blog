---
title: "Três versões major num dia: o tokenix ficou menor e melhor"
description: "Em 1º de dezembro o tokenix foi da v1.3.8 à v3.0.0 em menos de 24 horas, e quase tudo que mudou foi remoção. A minha posição: ferramenta que promete economizar token precisa provar, e o que não prova sai."
date: 2026-12-02
categoria: opinioes
formato: bastidores
tags: [tokenix, egrix, rust, agentes-de-ia, tokens, benchmark]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/tokenix
  - https://github.com/juninmd/tokenix/blob/main/bench/README.md
  - https://github.com/juninmd/tokenix/commit/02975d3
  - https://github.com/juninmd/tokenix/commit/d9ee874
  - https://github.com/juninmd/tokenix/commit/30d6754
  - https://github.com/juninmd/tokenix/commit/b83478f
  - https://github.com/juninmd/egrix
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-02-tres-majors-num-dia-no-tokenix/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-02-tres-majors-num-dia-no-tokenix/roteiro.md
---

O [tokenix](https://github.com/juninmd/tokenix) é uma CLI em Rust que fica entre o agente de código e o repositório. A ideia sempre foi uma só: o agente gasta token demais lendo coisa que não precisa, e eu queria entregar a fatia certa do repo em vez do arquivo inteiro. Índice local, grafo de símbolos com Tree-sitter, filtros que enxugam saída de build e teste, hooks nativos para o Claude Code e o Copilot. O primeiro commit é de 4 de maio de 2026. Em sete meses o projeto passou de 470 commits.

E no dia 1º de dezembro ele lançou três versões major. A v2.0.0 saiu logo depois da meia-noite, a v2.1.0 menos de uma hora depois e a v3.0.0 às oito da noite (horário de Brasília). Quem olha só a lista de tags pode achar que foi um dia de muita coisa nova. Foi o contrário: quase tudo que mudou foi remoção. E eu acho que foi o melhor dia do projeto.

## A v2: tirar o que não era token

O tokenix tinha crescido para os lados. Além de economizar token, ele escaneava o histórico dos agentes atrás de credenciais vazadas (`scan-secrets`) e listava os hosts para onde os agentes mandavam dados (`egress-audit`). As duas coisas são úteis. Nenhuma das duas é reduzir token.

O commit [02975d3](https://github.com/juninmd/tokenix/commit/02975d3) começa exatamente com essa frase: escanear transcrições de agente atrás de credenciais e hosts de saída "não é redução de token", e agora isso mora em outra ferramenta, o [egrix](https://github.com/juninmd/egrix). Saíram os dois comandos, as abas Secrets e Egress do dashboard, os arquivos `secrets_scan.rs` (1.566 linhas) e `egress_scan.rs` (1.050 linhas) e os arquivos de regras. O saldo do commit: 79 linhas adicionadas, 4.599 removidas.

![Commit 02975d3 do tokenix, de 01/12/2026: "feat!: move scan-secrets and egress-audit out to egrix (#181)", com 79 linhas adicionadas e 4.599 removidas](/imagens/2026-12-02-tres-majors-num-dia-no-tokenix/02975d3.png)

O detalhe que mais me interessa está no meio da lista: o hook que roda depois de cada ferramenta deixou de mascarar credenciais no resultado. Isso é uma mudança de comportamento que alguém poderia estar usando sem saber, e por isso o commit tem `BREAKING CHANGE` escrito e a versão pulou para 2. Quarenta minutos depois, o [d9ee874](https://github.com/juninmd/tokenix/commit/d9ee874) terminou o serviço: tirou o `[index] redact_secrets`, que trocava strings com cara de segredo por `[REDACTED]` no índice. Arquivos que costumam guardar credencial (`.env`, `.pem`, keystores) continuam fora do índice. E um `.tokenix.toml` que ainda tenha a chave antiga agora recebe aviso de chave desconhecida, como qualquer erro de digitação, em vez de ser ignorado em silêncio.

## O benchmark: provar ou calar

De madrugada, entre a v2.1 e a v3, entrou o commit que eu considero o mais importante do dia, e ele não muda nada no binário. O [30d6754](https://github.com/juninmd/tokenix/commit/30d6754) cria a pasta `bench/`: o mesmo agente, as mesmas tarefas, dois braços (sem tokenix e com tokenix), cada um num repositório novo, e testes escondidos que o agente nunca viu decidindo se a tarefa foi resolvida.

![Commit 30d6754 do tokenix, de 01/12/2026: "test(bench): add an agent benchmark that compares runs with and without tokenix (#183)", que cria bench/run.py e cinco tarefas](/imagens/2026-12-02-tres-majors-num-dia-no-tokenix/30d6754.png)

O [README do benchmark](https://github.com/juninmd/tokenix/blob/main/bench/README.md) tem uma seção chamada "Regras que mantêm isso honesto", e eu gosto de cada linha dela. Tarefas se adicionam ou mudam antes de olhar resultado, nunca depois. Mesmo modelo, mesmo prompt, mesmas flags nos dois braços. E a minha favorita: a taxa de acerto vai ao lado de toda economia, porque um braço mais barato que resolve menos não é mais barato.

O commit também conta um tropeço que eu acho muito revelador. O hook do tokenix era passado pelo `.claude/settings.json` do projeto, e uma execução headless não carrega hooks dali. Resultado: o braço "com tokenix" estava medindo nada, em silêncio, até isso mudar para `--settings`. Por isso o README manda conferir `hook_intercepts`: um braço com tokenix em que o hook não interceptou nenhuma chamada não mediu coisa alguma.

E o próprio README é honesto sobre os limites. O piloto tem cinco tarefas pequenas e sintéticas, que o Haiku resolve todas as vezes. Um intervalo pareado sobre cinco tarefas é largo, então o que ele mostrar é uma direção para conferir, não um resultado. Eu não tenho número de economia para contar aqui, e não vou inventar um.

## A v3: o grafo que errava com confiança

À noite veio a terceira. O [b83478f](https://github.com/juninmd/tokenix/commit/b83478f) remove os comandos `impact` e `graph`. A justificativa está na primeira linha do commit: medido no próprio repositório, o `impact` devolvia de 2,8 a 31 vezes os tokens do grep equivalente, e o `graph` colocava arestas falsas como os símbolos mais importantes.

![Commit b83478f do tokenix, de 01/12/2026: "feat!: remove the impact and graph commands (#185)", com 39 linhas adicionadas e 671 removidas](/imagens/2026-12-02-tres-majors-num-dia-no-tokenix/b83478f.png)

Dá para ver o problema no print que o próprio repositório guardava da aba Graph, apagado nesse mesmo commit. Os "God nodes", os símbolos mais conectados do projeto, eram `path`, `lines`, `trim` e `Cmd`. Ninguém que conhece o código acha que o coração do tokenix é uma função chamada `path` num arquivo de teste. O grafo juntava tudo que tinha o mesmo nome e chamava isso de importância.

![Print da aba Graph do dashboard do tokenix, guardado em .github/prints/graph.png antes do commit b83478f: "Repo graph — 2407 symbols, 13287 edges", com path, lines, trim e filter no topo da lista de God nodes](/imagens/2026-12-02-tres-majors-num-dia-no-tokenix/graph-antes-b83478f.png)

Um comando de economia de token que gasta 31 vezes mais que o grep está fazendo o contrário do que promete. E um grafo que erra com cara de certeza é pior do que não ter grafo, porque o agente confia nele. O que ficou foi o que se sustenta: `callers`, `blast` e `flow` continuam, e o MCP passou a usar `callers` como direção padrão.

## A minha posição

Eu acho que ferramenta para agente de IA tem uma tentação específica: tudo parece útil. Mais um comando, mais uma aba no dashboard, mais um jeito de olhar o código. O agente pode chamar quando quiser, então que mal faz? Faz mal de dois jeitos. Primeiro, cada recurso a mais é mais texto na descrição das ferramentas, mais opção para o agente escolher errado. Segundo, um recurso que ninguém mede vira crença. Eu acreditava que o grafo de impacto economizava token porque parecia economizar.

O dia 1º de dezembro foi o dia em que o tokenix parou de crescer para os lados e começou a responder uma pergunta só: isso deixa o agente mais barato sem deixar ele pior? O que não é sobre token foi morar no egrix, que tem um nome e um propósito próprios. O que é sobre token e não passou na medição saiu. E a medição em si ganhou regras escritas antes do resultado.

Três versões major num dia assustam quem usa, eu sei. Mas eu prefiro que o número de versão diga a verdade. Tirar comando é quebrar contrato, e quebrar contrato é major. Esconder isso numa minor para parecer estável seria mentir no lugar onde a pessoa mais confia: o changelog.

O tokenix de hoje faz menos coisas do que o de ontem. Eu nunca gostei tanto dele.
