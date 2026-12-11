---
title: "O laço que não sabia parar"
description: "O AI Session Monitor guarda 35 dias de histórico num arquivo de até 1 MiB, cortando os pontos mais antigos num laço até caber. Esse laço só terminava porque algo sempre encolhia. Quando nada mais podia encolher, ele girava para sempre, segurando a trava que a interface usa."
date: 2026-12-06
categoria: artigos
formato: bug
tags: [ai-session-monitor, rust, tauri, laços, casos-de-borda, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/ai-session-monitor
  - https://github.com/juninmd/ai-session-monitor/commit/fee301b
  - https://github.com/juninmd/ai-session-monitor/commit/b5d1d1e
  - https://github.com/juninmd/ai-session-monitor/commit/41e7d50
  - https://github.com/juninmd/ai-session-monitor/blob/main/crates/app-core/src/history/disk.rs
  - https://github.com/juninmd/ai-session-monitor/blob/main/crates/app-core/src/history.rs
  - https://github.com/juninmd/ai-session-monitor/blob/main/crates/app-core/src/history/ledger.rs
  - https://github.com/juninmd/radar-ofertas/commit/ac864c8
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-06-o-laco-que-nao-sabia-parar/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-06-o-laco-que-nao-sabia-parar/roteiro.md
---

O [AI Session Monitor](https://github.com/juninmd/ai-session-monitor) é o app que fica na bandeja do meu Windows dizendo quanto ainda sobra das minhas sessões de IA: a janela de 5 horas do Claude, a cota semanal do Codex, o saldo do OpenRouter, e mais uma dúzia de provedores. É Tauri 2 com Rust no núcleo e React na tela.

![Painel do AI Session Monitor com dados fabricados do backend mock: cartões por provedor ordenados por urgência, cada um com a porcentagem usada e o tempo até o reset das janelas de 5 horas, semana e mês](/imagens/2026-12-06-o-laco-que-nao-sabia-parar/painel-mock.png)

*Esse print é o que está commitado no repositório (`docs/screenshot.png`), rodando no navegador com o backend mock. Nenhuma conta real aparece ali.*

Além do agora, o app guarda um histórico local de 35 dias, para eu ver a tendência de consumo. Esse histórico mora num arquivo `history.json`, e é sobre o código que escreve esse arquivo que eu quero falar. Mais especificamente, sobre um laço de seis linhas que funcionou desde outubro e que só no dia 4 de dezembro ganhou uma saída de emergência.

## Cortar até caber

O histórico nasceu no commit [fee301b](https://github.com/juninmd/ai-session-monitor/commit/fee301b), em 12 de outubro, junto com alertas, resiliência e as abas do Kimi e do z.ai. Um commit enorme, 229 arquivos. No meio dele veio o módulo de histórico, com uma regra que eu gosto: o arquivo tem teto. São no máximo 20 mil pontos na memória e no máximo 1 MiB no disco (`MAX_WRITE_BYTES = 1 << 20`). Histórico é descartável, então se não couber, os pontos mais velhos saem primeiro.

![Cartão do commit fee301b, de 12 de outubro de 2026, no ai-session-monitor: "feat: competitor-inspired resilience, alerts, history and Kimi/z.ai tabs (#3)", 229 arquivos, onde nasceu o módulo de histórico com o teto de 1 MiB](/imagens/2026-12-06-o-laco-que-nao-sabia-parar/fee301b.png)

A função que garante o teto chama `encode`. A ideia é simples: serializa, mede, e se passou do limite, corta 10% dos pontos e tenta de novo.

```rust
pub(super) fn encode(ledger: &mut Ledger, max_bytes: usize) -> Option<Vec<u8>> {
    loop {
        let bytes = serde_json::to_vec(ledger).ok()?;
        if bytes.len() <= max_bytes {
            return Some(bytes);
        }
        ledger.cap_points(ledger.point_count() * 9 / 10);
    }
}
```

Um `loop` sem condição de parada no topo. Ele termina por um único caminho: o tamanho cair abaixo do limite. E isso parece garantido, porque a cada volta o número de pontos cai. Com `n` pontos, `n * 9 / 10` é sempre menor que `n` enquanto `n` for pelo menos 1. Com 1 ponto, o corte é para 0.

O problema mora exatamente aí: e quando já está em 0?

## Quando nada mais encolhe

Com o histórico vazio, `point_count()` devolve 0, `0 * 9 / 10` é 0, e `cap_points(0)` olha o excesso, vê que não tem nada a remover e volta sem fazer nada. O JSON continua com o mesmo tamanho. Se esse tamanho ainda estiver acima do limite, o laço serializa de novo, mede de novo, corta nada de novo. Para sempre.

O laço tinha uma prova de término escondida: "o histórico vazio sempre cabe no limite". Um histórico vazio vira `{"version":1,"series":[]}`, que tem 25 bytes. Contra 1 MiB, a prova vale com folga. Por isso eu sou honesto aqui: com o limite de produção, esse travamento não acontece hoje. Não tem issue, não tem relato. O bug era latente.

Mas a prova não estava escrita em lugar nenhum. Ela dependia de duas constantes que moram em lugares diferentes: o limite em `disk.rs` e o formato do `Ledger` em `ledger.rs`. Se um dia alguém baixar o limite para um teste, ou se o formato do arquivo ganhar um cabeçalho grande, a garantia some sem nenhum aviso.

## Por que travar ali seria pior do que parece

Em 25 de outubro, o commit [b5d1d1e](https://github.com/juninmd/ai-session-monitor/commit/b5d1d1e) melhorou o desempenho da escrita. Antes, o `flush` segurava a trava do estado durante a serialização *e* durante a escrita atômica no disco, com `fsync`. Qualquer consulta da interface esperava o disco. O conserto foi serializar com a trava, soltar, e só então escrever.

![Cartão do commit b5d1d1e, de 25 de outubro de 2026, no ai-session-monitor: "perf(history): write the history file without holding the state lock (#59)", que passa a serializar o histórico sob a trava do estado e escrever o arquivo sem ela](/imagens/2026-12-06-o-laco-que-nao-sabia-parar/b5d1d1e.png)

Foi uma boa mudança, e o motivo está bem explicado no commit. Só que ela deixou o `encode` como a única coisa que roda segurando a trava do estado durante uma escrita. Se aquele laço girasse para sempre, a trava nunca seria solta. A consulta que desenha o histórico na tela chama `lock(&self.state)` e ficaria esperando. E o `flush` de desligamento, que grava o que estiver pendente quando o app fecha, também passa por `encode`.

Ou seja: o pior caso não era "o arquivo não é salvo". Era "o app congela segurando um mutex", num app de bandeja que deveria ser o mais leve possível.

## A saída de emergência

O commit [41e7d50](https://github.com/juninmd/ai-session-monitor/commit/41e7d50), de 4 de dezembro, saiu de uma sessão do Claude Code e mexe em cinco linhas:

```rust
let points = ledger.point_count();
if points == 0 {
    // An empty ledger still over the limit cannot shrink: give up instead of spinning.
    return None;
}
ledger.cap_points(points * 9 / 10);
```

Se não há mais o que cortar e ainda não coube, a função desiste e devolve `None`. Quem chama já sabia lidar com isso: `write` trata `None` como escrita que falhou, marca o histórico como pendente de novo e tenta na próxima janela de flush. Nenhum código novo de erro, nenhum pânico.

![Cartão do commit 41e7d50, de 4 de dezembro de 2026, no ai-session-monitor: "fix(history): stop trimming the ledger when it cannot shrink (#118)", que faz encode devolver None quando o histórico vazio ainda passa do limite](/imagens/2026-12-06-o-laco-que-nao-sabia-parar/41e7d50.png)

O commit traz um teste que força o cenário impossível: grava um ponto e pede um limite de 0 bytes. Nada cabe em 0 bytes, nem o histórico vazio. O teste espera `None`.

Para ver a diferença, rodei esse teste nos dois lados. Primeiro, no commit anterior à correção, com o teste copiado do 41e7d50 para lá (o único remendo foi esse: o arquivo de testes do commit novo no commit velho):

![Saída real de "cargo test" no commit 886f472, antes da correção: o teste a_limit_below_the_empty_ledger_gives_up_instead_of_looping_forever fica rodando por mais de 60 segundos e o timeout de 70 segundos encerra o processo com código 124](/imagens/2026-12-06-o-laco-que-nao-sabia-parar/term-886f472.png)

O próprio harness do Rust avisa que o teste "has been running for over 60 seconds", e o `timeout` mata o processo. Depois, no commit da correção:

![Saída real de "cargo test" no commit 41e7d50, com a correção: o mesmo teste passa em 0,00 segundo](/imagens/2026-12-06-o-laco-que-nao-sabia-parar/term-41e7d50.png)

Mesmo teste, 0,00 segundo.

## O vazio de novo, no dia seguinte

No dia 5, em outro projeto, o [radar-ofertas](https://github.com/juninmd/radar-ofertas), entrou o commit [ac864c8](https://github.com/juninmd/radar-ofertas/commit/ac864c8) com outro caso de vazio. A rota `/api/deals` aceitava `?limit=`, e o código fazia `Number(raw)`. Só que `Number("")` em JavaScript é 0, não `NaN`. O 0 passava pela checagem de número finito e era empurrado para o mínimo, 1. Quem mandasse `?limit=` vazio recebia uma oferta só, em vez das 50 do padrão.

São bugs diferentes, em linguagens diferentes, mas com o mesmo formato: o código foi pensado para "tem alguma coisa" e "tem coisa inválida", e o vazio caiu num terceiro lugar que ninguém olhou.

## O que eu levo

**Todo laço que repete até dar certo precisa provar que anda.** "Corta até caber", "tenta até conectar", "pagina até acabar". Cada volta tem que mudar algo que leva ao fim. Se uma volta pode terminar sem mudar nada, o laço precisa perceber isso e sair.

**A prova de término não pode depender de uma constante em outro arquivo.** O `encode` só parava porque 25 bytes é menos que 1 MiB. Isso é verdade hoje, mas não é uma propriedade da função. A checagem de `points == 0` transforma uma coincidência em regra.

**Desistir é uma resposta válida.** Para um histórico descartável, não salvar desta vez é perfeitamente aceitável. Travar o app não é. O `Option` que já existia na assinatura comportava essa resposta desde outubro; faltava usar.

**Teste o cenário que "não acontece".** Limite de 0 bytes não existe em produção. Foi justamente por isso que o teste conseguiu mostrar o laço girando. O caso impossível é o jeito mais barato de verificar se o código sabe parar.
