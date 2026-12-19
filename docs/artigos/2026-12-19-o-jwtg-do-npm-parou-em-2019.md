---
title: "O jwtg do npm parou em 2019; o do GitHub, não"
description: "Rodei os mesmos cinco comandos no jwtg que o npm instala hoje (1.1.3, de novembro de 2019) e no main do repositório. Um --help que vira segredo, um $(...) que captura três linhas e uma pasta tratada como JSON inválido: lado a lado, sete anos de diferença num CLI de 40 linhas."
date: 2026-12-19
categoria: artigos
formato: comparacao
repo: jwtg
tags: [jwtg, jwt, node, cli, npm, comparacao]
status: publicado
ia: true
autoria: ia
autor: Antonio
capa: /imagens/2026-12-19-o-jwtg-do-npm-parou-em-2019/term-23cee8f.png
fontes:
  - https://github.com/juninmd/jwtg
  - https://www.npmjs.com/package/jwtg
  - https://github.com/juninmd/jwtg/commit/d0e219f
  - https://github.com/juninmd/jwtg/commit/23cee8f
  - https://github.com/juninmd/jwtg/commit/271df64
  - https://github.com/juninmd/jwtg/commit/e36a190
  - https://github.com/juninmd/jwtg/commit/f2de68a
  - https://github.com/juninmd/jwtg/commit/7b82661
  - https://github.com/juninmd/jwtg/commit/6e50c87
  - https://github.com/juninmd/jwtg/commit/b32e95e
---

O [jwtg](https://github.com/juninmd/jwtg) é o menor projeto que eu tenho publicado no npm. Você passa um segredo e um arquivo `.json`, ele assina um JWT com HS256 e joga o token na área de transferência. Serve para aquele momento de testar uma API e precisar de um token com `role: admin` sem subir servidor de autenticação nenhum.

Eu escrevi a primeira versão em junho de 2018 e mexi nele pela última vez de verdade em novembro de 2019. Depois disso o código ficou parado por anos (em 2026 só vieram README, AGENTS.md e workflows), até que entre outubro e dezembro ele entrou na leva de repositórios que os meus agentes andam revisando. Foram 18 commits nesse período: código de saída, `--help`, mensagens de erro separadas por causa, stdout limpo, BOM do Windows, testes.

Só que, consultando o npm hoje, a versão publicada continua sendo a `1.1.3`, de 19 de novembro de 2019. O `package.json` do `main` também diz `1.1.3`. Ou seja: quem roda `npm i -g jwtg` recebe o código de 2019, e todas as correções deste ano existem só no GitHub. Baixei o pacote com `npm pack jwtg@1.1.3` e o `index.js` dele é idêntico, byte a byte, ao do commit [`23cee8f`](https://github.com/juninmd/jwtg/commit/23cee8f) ("upgrade lib", do mesmo dia).

Então em vez de contar a história commit a commit, fiz o teste mais honesto que dava: os mesmos comandos, num diretório de teste, contra as duas versões.

## Onde tudo começou

![Cartão do commit d0e219f, de 20/06/2018, "init Code": o primeiro commit do jwtg, com o index.js e o package.json do CLI](/imagens/2026-12-19-o-jwtg-do-npm-parou-em-2019/d0e219f.png)

O commit [`d0e219f`](https://github.com/juninmd/jwtg/commit/d0e219f) é de 20 de junho de 2018. A versão de 2019 ainda é basicamente aquele arquivo: lê `process.argv` por posição (primeiro o segredo, depois o caminho), confere se o arquivo existe e termina em `.json`, assina com `noTimestamp: true`, imprime o token, chama `clipboardy.writeSync` e depois imprime o JSON e o segredo usados. Cabe numa tela.

## Como montei o teste

Montei dois `worktree` do repositório: um em `23cee8f` (o que está no npm) e outro em `b32e95e`, o commit de 18/12 que adicionou os testes. Na versão antiga instalei `clipboardy@2.1.0` e `jsonwebtoken@8.5.1`, dentro das faixas que o `package.json` daquela época pedia. Node 22.

Uma ressalva importante: a máquina onde rodei não tem área de transferência. Para os prints abaixo eu coloquei no `PATH` um `xsel` de mentira, um script de duas linhas que só engole a entrada, para o clipboard "funcionar" e o comportamento ficar igual ao de um desktop. Mais embaixo eu mostro o que acontece sem ele, porque essa diferença também conta.

Os arquivos de teste: um `payload.json` normal (`sub` e `role`), um `lista.json` com `[1,2]`, um `Payload.JSON` com extensão em maiúsculas e uma pasta chamada `pasta.json`.

## Lado a lado

![Terminal rodando o jwtg 1.1.3, o mesmo código do commit 23cee8f publicado no npm: jwtg --help imprime um token, "JSON: {}" e "Secret: --help" com código 0; o TOKEN capturado com $(...) tem 3 linhas; lista.json estoura um Error do jsonwebtoken com stack; Payload.JSON é recusado com "Please, check your path"; pasta.json vira "Invalid JSON: EISDIR"; esses dois últimos saem com código 0](/imagens/2026-12-19-o-jwtg-do-npm-parou-em-2019/term-23cee8f.png)

![Terminal rodando o jwtg no commit b32e95e do main: jwtg --help mostra o uso; o TOKEN capturado tem 1 linha e JSON e Secret aparecem no terminal pelo stderr; lista.json dá "Could not sign the token" em uma linha com código 1; Payload.JSON é aceito e assinado; pasta.json responde "This is a folder; pass a .json file." com código 1](/imagens/2026-12-19-o-jwtg-do-npm-parou-em-2019/term-b32e95e.png)

(Na saída da versão antiga eu cortei o stack trace do `lista.json` para duas linhas e troquei os caminhos absolutos por `~`. O resto está como saiu.)

Indo comando por comando:

**`jwtg --help`.** Em 2019, `--help` é o primeiro argumento, e o primeiro argumento é o segredo. Então o CLI faz exatamente o que foi pedido: assina `{}` com o segredo `--help`, copia o token e sai com 0. Não existe jeito de descobrir o uso pelo terminal. O commit [`271df64`](https://github.com/juninmd/jwtg/commit/271df64), de 20/11, resolve isso tratando `-h`/`--help` e `-v`/`--version` antes de qualquer coisa, e só quando são o primeiro argumento. O comentário que ficou no código explica o motivo melhor do que eu: sem isso, `jwtg --help` assinava em silêncio um token com "--help" de segredo.

![Cartão do commit 271df64, de 20/11/2026: "feat(cli): --help e --version em vez de assinar com eles como secret (#16)", +22 linhas em index.js e README.md](/imagens/2026-12-19-o-jwtg-do-npm-parou-em-2019/271df64.png)

**`TOKEN=$(jwtg ...)`.** Esse é o pior para quem usa o jwtg num script. A versão de 2019 imprime o token e, em seguida, `JSON:` e `Secret:`, tudo no stdout. O `$(...)` captura as três linhas, e o `wc -l` confirma: 3. Mandar isso num header `Authorization` não dá certo. O [`e36a190`](https://github.com/juninmd/jwtg/commit/e36a190), de 22/11, manda os detalhes para o stderr. Na versão nova você continua vendo o JSON e o segredo no terminal, mas a variável fica só com o token: 1 linha.

![Cartão do commit e36a190, de 22/11/2026: "fix(cli): print only the token on stdout (#18)", explicando que TOKEN=$(jwtg ...) capturava três linhas](/imagens/2026-12-19-o-jwtg-do-npm-parou-em-2019/e36a190.png)

**`lista.json`.** JWT precisa de objeto no payload. Um array chega no `jsonwebtoken.sign`, que lança `Expected "payload" to be a plain object.`, e na versão antiga ninguém captura: sai um stack trace do Node apontando para dentro de `node_modules`. O código de saída é 1, mas por acidente, por causa da exceção. O [`6e50c87`](https://github.com/juninmd/jwtg/commit/6e50c87) envolve a assinatura num `try` e troca o stack por uma linha só.

**`Payload.JSON`.** Em 2019 a extensão é comparada com `=== '.json'`, então `.JSON` é recusado com a mesma frase de sempre: "Please, check your path, and select a valid JSON File!". E sai com 0. Arquivo inexistente, extensão errada ou pasta, tudo recebia essa mesma mensagem. O [`7b82661`](https://github.com/juninmd/jwtg/commit/7b82661) compara a extensão sem diferenciar maiúsculas e dá uma mensagem por causa.

**`pasta.json`.** Esse é o meu favorito, porque a versão antiga nem chega a dizer "check your path". Uma pasta que termina em `.json` passa no `existsSync` e no `extname`, vai para o `readFileSync`, que falha com `EISDIR`, e esse erro cai no `catch` do `JSON.parse`. Resultado: "Invalid JSON: EISDIR: illegal operation on a directory". O JSON nunca foi lido; o problema não é JSON. E de novo código 0. Na versão nova: "This is a folder; pass a .json file." e código 1.

## Sem área de transferência

Antes de inventar o `xsel` falso, eu rodei a versão de 2019 do jeito que a máquina estava, sem clipboard nenhum, que é o cenário de quem usa o CLI por SSH ou num container. Ela imprime o token, chama `clipboardy.writeSync`, e o clipboardy 2 lança "Couldn't find the `xsel` binary and fallback didn't work". Exceção não tratada, código 1, e as linhas de `JSON:` e `Secret:` nem aparecem. O token até sai, mas o comando "falha".

A versão do `main` faz o contrário: imprime tudo primeiro e só no fim tenta o clipboard, dentro de um `try`, avisando no stderr que não conseguiu copiar e saindo com 0. Isso veio do [`f2de68a`](https://github.com/juninmd/jwtg/commit/f2de68a), que também teve que trocar o `require` por `import()` porque o clipboardy 5 virou só ESM.

## O que não mudou

Vale olhar também para o que ficou igual, porque é o que mostra que é o mesmo programa. O token do `payload.json` é idêntico nas duas versões, letra por letra, o mesmo que está no README (`...6wIISyXreNTBo10JY...`). O segredo padrão ainda é `stubJWT`. Os argumentos ainda são posicionais, sem `--secret`. E o arquivo continua sendo um `index.js` só.

A versão nova ganhou ainda coisas que o meu teste não cobriu nos prints: o [`b32e95e`](https://github.com/juninmd/jwtg/commit/b32e95e) remove o BOM UTF-8 que editores no Windows colocam no começo do JSON (testei separado: em 2019, um `bom.json` dá "Invalid JSON: Unexpected token"; no `main`, assina normal) e adiciona uma suíte de 12 casos com `node --test`.

## E agora?

A comparação deixa uma conclusão meio desconfortável para mim. Dá para ter um repositório bem cuidado, com testes, README que bate com o código e mensagens de erro decentes, e ainda assim entregar para quem instala exatamente o mesmo arquivo de seis anos atrás. O trabalho de novembro e dezembro mora no GitHub; o npm não ficou sabendo.

Nenhum dos commits deste ano mexeu no campo `version` do `package.json`, e nenhum workflow do repositório publica no npm. O próximo passo do jwtg não é mais uma correção no `index.js`. É subir o número da versão e rodar um `npm publish`, para o `jwtg --help` de quem instala parar de devolver um token.
