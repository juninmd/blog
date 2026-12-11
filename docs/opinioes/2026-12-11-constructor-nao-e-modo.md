---
title: "constructor não é um modo"
description: "No digest-kit, a CLI tinha uma regra clara: argumento desconhecido vira erro, não um ciclo completo que manda digest para o Telegram. Só que 'constructor', 'toString' e '__proto__' passavam pela porta, porque eu usei um objeto literal como dicionário. Objeto não é dicionário."
date: 2026-12-11
categoria: opinioes
formato: bug
tags: [digest-kit, typescript, bun, javascript, cli, prototype]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/digest-kit
  - https://github.com/juninmd/digest-kit/blob/main/src/agent/args.ts
  - https://github.com/juninmd/digest-kit/blob/main/src/agent/cli.ts
  - https://github.com/juninmd/digest-kit/blob/main/tests/args.test.ts
  - https://github.com/juninmd/digest-kit/commit/4ecd0c6
  - https://github.com/juninmd/digest-kit/commit/3dd0578
  - https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-11-constructor-nao-e-modo/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-11-constructor-nao-e-modo/roteiro.md
---

O [digest-kit](https://github.com/juninmd/digest-kit) é o núcleo dos meus bots de resumo diário. A ideia é simples: RSS entra, vai para um SQLite, um LLM resume, o Telegram recebe. Cada bot vira só um arquivo de tópico, com nome, prompt e lista de feeds. Todo o resto, inclusive a linha de comando, mora no kit.

E a linha de comando é a parte mais sem graça do projeto. Seis modos (`--once`, `--ingest`, `--digest`, `--loop`, `--status`, `--help`), uma flag (`--dry-run`) e pronto. Justamente por ser sem graça, eu escrevi do jeito que todo mundo escreve: um objeto literal mapeando o texto do argumento para o modo. Foi aí que o JavaScript me lembrou que objeto literal nunca está vazio.

## A regra que eu mesmo escrevi

A CLI nasceu de verdade em 29 de outubro, no PR #25. Até ali eu tinha sete bots de digest copiados um do outro (ciencia-hoje, concursos-br, cursos-free, cve-radar, leis-radar, saude-diaria, vagas-dev), e cada um tinha crescido sozinho. O #25 trouxe para o kit o que eles tinham aprendido, e uma das linhas da mensagem do commit é exatamente sobre isso: argumento desconhecido sai com código 2, em vez de rodar um ciclo completo que envia digest.

![Commit 4ecd0c6 do digest-kit, de 29/10/2026: "feat: delivery guarantees, --dry-run/--help CLI and onDigest hook (#25)", que criou src/args.ts e fez argumento desconhecido sair com código 2](/imagens/2026-12-11-constructor-nao-e-modo/4ecd0c6.png)

Faz sentido. Um bot de digest que roda o ciclo completo por padrão é perigoso com erro de digitação: você digita `--digets` querendo só montar a mensagem e, se o parser for frouxo, ele coleta, chama a IA e publica no grupo. O comentário em cima da função diz isso em uma linha: "Argumento errado vira erro, não um ciclo completo que envia digest por engano."

O código era este (versão de antes da correção, em `4f40db0`; o bug está na linha do `MODES[arg]`):

```ts
const MODES: Record<string, Mode> = {
  "--once": "once",
  "--ingest": "ingest",
  "--digest": "digest",
  "--loop": "loop",
  "--status": "status",
  "--help": "help",
  "-h": "help",
};

for (const arg of argv) {
  if (arg === "--dry-run") dryRun = true;
  else if (MODES[arg]) modes.add(MODES[arg]); // bug, corrigido no #37: aceita "constructor"
  else return { error: `Argumento desconhecido: ${arg}` };
}
```

Tinha teste para `--digets`. Passava. E passava mesmo: `MODES["--digets"]` é `undefined`, cai no `else`, erro.

## As chaves que eu não escrevi

O problema é que `MODES` não tem só sete chaves. Ele tem as sete que eu escrevi e todas as que ele herda de `Object.prototype`: `constructor`, `toString`, `valueOf`, `hasOwnProperty`, `__proto__` e companhia. Nenhuma delas aparece no `for...in`, nem no `Object.keys`, nem no console quando você imprime o objeto. Mas todas respondem quando você pergunta com colchete.

Eu rodei o `parseArgs` do commit anterior à correção com quatro argumentos. O `--digets` vira erro, como o teste dizia. Os outros três não:

![Saída de terminal do parseArgs do digest-kit no commit 4f40db0, antes da correção: --digets vira erro, mas constructor vira mode [class Object], toString vira mode [Function: toString] e __proto__ vira mode [Object: null prototype]](/imagens/2026-12-11-constructor-nao-e-modo/term-4f40db0.png)

O "modo" de `constructor` é a própria função `Object`. O de `toString` é a função `toString`. O de `__proto__` é o `Object.prototype` inteiro. Todos são truthy, então o `if` aceita, e o `Set` de modos ganha um intruso que não é string nenhuma.

E aí vem a parte que me incomoda. O `runAgent` decide o que fazer com uma cadeia de `if`: é `help`? é `ingest`? é `digest`? é `status`? é `loop`? Se não for nenhum, cai no `else`, que é `agent.runOnce()`: coleta, IA e Telegram. Ou seja, `bun run src/index.ts constructor` fazia exatamente o que a regra do #25 existia para impedir. O argumento era desconhecido, e mesmo assim o bot rodava o ciclo completo.

Não tenho registro de alguém ter digitado `constructor` num terminal de produção, e honestamente é improvável. Mas não é sobre a probabilidade. É sobre a regra ter um buraco que o teste não via, porque o teste só perguntava sobre chaves que não existem em lugar nenhum.

## Uma linha

A correção é de 20 de novembro, PR #37, e mexe em uma linha:

```ts
else if (Object.hasOwn(MODES, arg)) modes.add(MODES[arg]!);
```

![Commit 3dd0578 do digest-kit, de 20/11/2026: "fix(cli): ignore Object.prototype names when parsing CLI modes (#37)", que troca MODES[arg] por Object.hasOwn(MODES, arg) e adiciona teste para constructor e toString](/imagens/2026-12-11-constructor-nao-e-modo/3dd0578.png)

`Object.hasOwn` só responde `true` para propriedades próprias do objeto, as que eu escrevi. O teste novo é tão curto quanto: `parseArgs(["constructor"])` e `parseArgs(["toString"])` precisam devolver "Argumento desconhecido". Rodando de novo no commit da correção, os quatro casos viram erro:

![Saída de terminal do parseArgs do digest-kit no commit 3dd0578: --digets, constructor, toString e __proto__ viram todos "Argumento desconhecido"](/imagens/2026-12-11-constructor-nao-e-modo/term-3dd0578.png)

Foram 22 dias entre a regra e o buraco fechado. Para uma CLI de bot pessoal, ninguém se machucou. Mas eu gosto de anotar o tempo, porque ele mostra que o teste certo não aparece junto com a regra. Ele aparece quando alguém pergunta "o que mais é truthy aqui?".

## Minha posição

**Objeto literal não é dicionário quando a chave vem de fora.** Se a chave é texto que o usuário digitou, que veio de um JSON, de uma URL ou de um argumento de linha de comando, olhar com `obj[chave]` e testar se é truthy é aceitar um conjunto de chaves que você não escolheu.

Eu vejo três jeitos honestos de fazer isso, em ordem de preferência:

1. **`Map`** quando é um dicionário de verdade. `new Map([["--once", "once"], ...])` e `map.get(arg)`: não herda nada, `get` de chave inexistente é `undefined` e ponto.
2. **`Object.hasOwn`** quando o objeto literal já está lá e é mais legível assim, que foi o que o digest-kit fez. Uma linha, sem refatorar nada em volta.
3. **`Object.create(null)`** quando precisa ser objeto mas sem protótipo. Funciona, mas é o tipo de coisa que o próximo a mexer no arquivo troca por `{}` sem perceber.

O que eu não aceito mais é o `in`. `"constructor" in MODES` também é `true`, porque o `in` sobe a cadeia de protótipos do mesmo jeito. Parece a versão "correta" do `if (MODES[arg])` e tem exatamente o mesmo buraco.

E tem um ponto que vai além do JavaScript: o `else` final do `runAgent` também tem culpa. Ele trata "nenhum dos modos conhecidos" como "o modo padrão". Com o parser certo, isso não importa, porque nada estranho chega lá. Mas é o tipo de `else` que transforma qualquer bug de validação em "manda para o Telegram". Se eu fosse reescrever, o modo padrão seria resolvido no parser, e o despacho teria um caso explícito para cada modo, sem `else` que publica.

## O padrão

Esse bug é da mesma família de vários que eu já contei aqui: o código parece estar fazendo uma pergunta e na verdade faz outra. `MODES[arg]` parece perguntar "esse argumento é um modo?", mas pergunta "esse objeto, ou qualquer ancestral dele, tem algo truthy com esse nome?". Na maior parte dos dias as duas perguntas têm a mesma resposta. O teste de `--digets` foi escrito para um desses dias.

Hoje o `parseArgs` tem um teste que pergunta pelas chaves que eu não escrevi. É o teste que eu deveria ter escrito no dia da regra.
