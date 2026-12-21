---
title: "Os números do arbor, rodados de novo"
description: "O arbor cresceu de 5 mil para 37 mil linhas de Rust em um mês. Compilei o benchmark da v0.2.0 e o da main, rodei os dois na mesma pasta de 100 mil arquivos e conferi a promessa de cópia que eu mesmo já tinha marcado como não reproduzida."
date: 2026-12-21
categoria: artigos
formato: analise
repo: arbor
tags: [arbor, rust, benchmark, desempenho, explorer, analise]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/arbor
  - https://github.com/juninmd/arbor/blob/main/docs/desempenho.md
  - https://github.com/juninmd/arbor/blob/main/crates/arbor-bench/src/main.rs
  - https://github.com/juninmd/arbor/commit/3fde1c0
  - https://github.com/juninmd/arbor/commit/7d67ac4
  - https://github.com/juninmd/arbor/commit/1207b16
  - https://github.com/juninmd/arbor/commit/544856a
  - https://github.com/juninmd/arbor/commit/f70733a
capa: /imagens/2026-12-21-os-numeros-do-arbor-rodados-de-novo/term-7d67ac4.png
---

O README do [arbor](https://github.com/juninmd/arbor) abre com quatro números grandes: **0,3 ms** até o primeiro quadro numa pasta de 100 mil itens, **~120 ms** para listar, ler tamanho e data e ordenar tudo, **~1,5 ms** por tecla no filtro fuzzy e **0** de telemetria. Embaixo vem a frase que eu escolhi como regra do projeto desde o primeiro dia: o explorer nunca espera pelo disco.

Número em README envelhece mal. Ele é medido uma vez, numa máquina, num dia bom, e depois o código cresce em volta. E o arbor cresceu rápido: o primeiro commit é de 18 de novembro, e hoje, 21 de dezembro, a `main` tem 423 commits e 94 tags de versão. Só no dia 19 de novembro foram 158 commits, quase todos de sessões do Claude Code que eu ia abrindo em paralelo, cada uma com uma feature: abas, renomear em lote, arquivos compactados como pasta, miniaturas de vídeo e PDF, painel de detalhes, fila de cópia com pausa.

Contei as linhas de Rust em `src/` e `crates/`: eram 5.031 na v0.2.0 e são 36.948 agora. Sete vezes mais código em pouco mais de um mês. A pergunta que me fiz hoje foi direta: os números do topo do README ainda valem, ou só sobreviveram porque ninguém rodou de novo?

## Duas versões, a mesma pasta

O repositório tem um crate só para isso, o `arbor-bench`. O comando `gen` cria uma pasta com 100 mil arquivos e o `suite` mede o que o README promete: primeiro quadro (os primeiros 256 itens já ordenados), a pasta completa com metadados e ordem natural, reordenar por tamanho, o filtro fuzzy por tecla e a memória da lista. Ele também roda "o jeito comum", que é `read_dir` mais `metadata` numa thread só e `sort_by` com comparação natural, para ter um ponto de referência.

Compilei o `arbor-bench` em dois pontos: a tag v0.2.0 (commit `3fde1c0`, de 19 de novembro, o segundo dia do projeto) e a `main` de hoje (commit `7d67ac4`). Gerei uma única pasta em `/tmp/bench-100k`, num ext4 de uma VM de nuvem com 4 núcleos e sem GPU, e rodei cada binário cinco vezes nela.

![Saída real do arbor-bench suite compilado da tag v0.2.0, commit 3fde1c0 de 19/11/2026: primeiro quadro 0,29 ms, pasta completa 103 ms, reordenar 18 ms, filtro 1,13 ms, 18,9 MB](/imagens/2026-12-21-os-numeros-do-arbor-rodados-de-novo/term-3fde1c0.png)

![Saída real do arbor-bench suite compilado da main, commit 7d67ac4 de 21/12/2026: primeiro quadro 0,28 ms, pasta completa 99 ms, reordenar 16 ms, filtro 1,24 ms, 18,9 MB](/imagens/2026-12-21-os-numeros-do-arbor-rodados-de-novo/term-7d67ac4.png)

Juntando as cinco rodadas de cada lado:

| Medida | v0.2.0 (19/11) | main (21/12) | README |
|---|---:|---:|---:|
| Primeiro quadro | 0,29–0,51 ms | 0,28–0,31 ms | 0,3 ms |
| Pasta completa | 96–116 ms | 86–104 ms | ~120 ms |
| Reordenar por tamanho | 12–18 ms | 13–17 ms | |
| Filtro fuzzy por tecla | 1,01–1,33 ms | 1,07–1,24 ms | ~1,5 ms |
| Memória da lista | 18,9 MB | 18,9 MB | |

As faixas se sobrepõem em tudo. A `main` ficou um pouco mais estável no primeiro quadro e um pouco mais rápida na pasta completa, mas com cinco rodadas e essa variância eu não chamaria isso de ganho. O que dá para dizer é o contrário do que eu temia: sete vezes mais código e o caminho quente não piorou. A memória da lista, 18,9 MB, é idêntica até a casa decimal.

Isso tem explicação no histórico. O `arbor-core`, onde moram listagem, ordenação e filtro, mudou bem menos que o resto: desde a v0.2.0 foram 4.573 linhas adicionadas e 132 removidas ali, a maioria em arquivos novos (compactados, duplicados, operações). Os arquivos de listagem, ordenação e filtro tiveram poucos commits desde então. O mais recente é o [`f70733a`](https://github.com/juninmd/arbor/commit/f70733a), de 18 de dezembro, que tirou uma alocação de `String` por arquivo ao calcular a extensão. Pelos meus números, esse corte não aparece acima do ruído numa pasta de 100 mil itens, o que não quer dizer que ele seja inútil, só que essa medida não enxerga.

## Contra o ls e o find

O README também diz que o arbor é "3× o jeito comum". Nas dez rodadas, o `suite` mediu o jeito comum entre 328 e 372 ms, e o arbor entre 3,2× e 4,0× mais rápido. Bate.

Fiz ainda uma comparação mais grosseira, sem `hyperfine` (o `scripts/bench-compare.sh` do repositório usa, mas não estava instalado aqui): sete execuções de cada comando, medindo o tempo de parede. Mediana do `arbor-bench list` (listar, ler metadados e ordenar em ordem natural): 111 ms. `find -maxdepth 1 -printf` com tamanho e data, sem ordenar: 175 ms. `ls -l --sort=version`: 456 ms. A reexecução que está no `docs/desempenho.md`, de 6 de dezembro, deu 113–140 ms para o arbor, 227–232 ms para o `find` e 547–556 ms para o `ls`, numa máquina parecida. A ordem é a mesma; os absolutos aqui saíram menores para todo mundo.

## A promessa que eu já tinha retirado

Tem um número que não está mais no topo do README, e a história dele é a parte que eu mais queria conferir.

Em 28 de novembro entrou o [`1207b16`](https://github.com/juninmd/arbor/commit/1207b16), "copiar e apagar árvores em paralelo". A ideia do commit é que copiar muitos arquivos pequenos é limitado pela latência por arquivo, não pela banda: planeja a árvore uma vez e copia em paralelo, alternando pastas. Junto veio uma tabela no `docs/desempenho.md`: 10 mil arquivos de 4 KB, `cp -r` em 1.866 ms contra 668 ms do arbor. Quase três vezes. Medido em overlayfs, com uma ressalva de que dependia do sistema de arquivos.

Oito dias depois rodei de novo, num ext4, e o resultado virou: `cp -r` copiou em 109 ms, o arbor em 138 ms. Em vez de apagar a tabela velha ou de procurar uma máquina em que ela voltasse a ser verdade, o [`544856a`](https://github.com/juninmd/arbor/commit/544856a) colocou um aviso em cima dela: "Não reproduzido em 6/12/2026", e escreveu que o ganho de cópia paralela não deve ser citado sem medir no disco de destino.

![Cartão do commit 544856a, de 06/12/2026: docs marca o benchmark antigo de cópia como não reproduzido e rotula as faixas de medida, mudando README.md e docs/desempenho.md](/imagens/2026-12-21-os-numeros-do-arbor-rodados-de-novo/544856a.png)

Rodei hoje o mesmo `arbor-bench copy` com 10 mil arquivos, três vezes, e uma quarta para o print, cada uma já sendo a mediana de cinco:

![Saída real do arbor-bench copy na main 7d67ac4, em ext4: arbor copia 10 mil arquivos em 109 ms e apaga em 32 ms; cp -r copia em 110 ms e rm -rf apaga em 63 ms](/imagens/2026-12-21-os-numeros-do-arbor-rodados-de-novo/term-copy-7d67ac4.png)

| Rodada | arbor copiar | `cp -r` | arbor apagar | `rm -rf` |
|---|---:|---:|---:|---:|
| 1 | 108 ms | 104 ms | 30 ms | 67 ms |
| 2 | 111 ms | 107 ms | 34 ms | 72 ms |
| 3 | 86 ms | 97 ms | 30 ms | 61 ms |
| 4 (a do print) | 109 ms | 110 ms | 32 ms | 63 ms |

Na cópia, empate: às vezes o `cp -r` na frente, às vezes o arbor, sempre dentro de 10%. O "quase três vezes" de novembro continua não aparecendo em ext4. Na exclusão, o arbor apagou em metade do tempo do `rm -rf` nas quatro rodadas, e isso confirma a única parte que a reexecução de dezembro também tinha mantido.

Comparado com o dia 6, o arbor ficou mais perto do `cp -r` na cópia (138 contra 109 lá, empate aqui). Não tenho como atribuir isso a um commit: a máquina não é a mesma, e eu não rodei a versão de 6 de dezembro hoje. Fica registrado como observação, não como melhoria.

## Por que isso importa para mim

Um explorer de arquivos vende uma sensação, e a sensação é feita de números pequenos: a pasta aparece antes de você pensar nela, o filtro responde enquanto você digita. Se eu coloco 0,3 ms no topo do README, estou dizendo para quem baixa o `.zip` que isso vale hoje, não que valeu num dia de novembro.

O jeito como o arbor foi feito torna essa conferência mais necessária. Muitas das features chegaram em PRs de agentes rodando em paralelo, e um agente que adiciona um painel de detalhes não tem motivo para olhar o custo da listagem. O que segurou foi a arquitetura do primeiro dia: o núcleo de listagem num crate separado, um benchmark reproduzível desde a v0.2.0 e um workflow de `bench` no CI. Hoje esses três juntos me deram uma resposta em poucos minutos de compilação.

E a tabela de cópia com o aviso por cima me parece a linha mais honesta do `docs/desempenho.md`. Ela mostra que o número foi medido, não se repetiu, e ficou lá com a data de quando deixou de valer. A rodada de hoje vai para a mesma lista: 21 de dezembro, ext4, 4 núcleos, cópia empatada, exclusão duas vezes mais rápida, listagem igual à do segundo dia de projeto.
