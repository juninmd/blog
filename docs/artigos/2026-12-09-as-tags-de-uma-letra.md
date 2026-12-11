---
title: "As tags de uma letra"
description: "No meu gerador de Shorts, a IA devia devolver as tags do vídeo como lista. Quando devolvia uma string, o spread do JavaScript quebrava a string em letras, e o sanitizador que eu tinha criado para proteger o upload aprovava cada uma delas. Na mesma noite, mais dois filtros que olhavam a forma e não o conteúdo."
date: 2026-12-09
categoria: artigos
formato: bug
tags: [shorts-generator, typescript, llm, validacao, youtube, casos-de-borda, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/shorts-generator
  - https://github.com/juninmd/shorts-generator/commit/377fe8b
  - https://github.com/juninmd/shorts-generator/commit/38a2722
  - https://github.com/juninmd/shorts-generator/commit/dc3ebad
  - https://github.com/juninmd/shorts-generator/commit/43962aa
  - https://github.com/juninmd/shorts-generator/commit/3e4584a
  - https://github.com/juninmd/shorts-generator/commit/eb3bd3a
  - https://github.com/juninmd/shorts-generator/blob/main/src/core/youtube-tags.ts
  - https://github.com/juninmd/shorts-generator/blob/main/src/core/youtube-metadata.service.ts
  - https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-09-as-tags-de-uma-letra/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-09-as-tags-de-uma-letra/roteiro.md
---

O [shorts-generator](https://github.com/juninmd/shorts-generator) é a minha linha de montagem de YouTube Shorts. Ele baixa vídeos de canais, transcreve com faster-whisper, pede para um LLM escolher os trechos com mais chance de viralizar, corta tudo na vertical com FFmpeg, põe legenda estilo karaokê e entrega no Telegram ou direto no YouTube. São quase 800 commits, e boa parte deles existe porque o meio do caminho tem uma IA respondendo texto livre.

Uma das últimas etapas antes do upload é a de metadados. O pipeline manda para o modelo o título do corte, o assunto, o nome do apresentador e um pedaço da transcrição, e pede de volta um JSON com título, descrição, comentário fixado e de 20 a 30 tags. O prompt é bem explícito sobre o formato:

```
RETORNE APENAS JSON VÁLIDO no seguinte formato, sem nenhum markdown ou texto extra:
{
  "title": "TÍTULO AQUI",
  "description": "DESCRIÇÃO AQUI",
  "tags": ["tag1", "tag2", "tag3"],
  "pinnedComment": "PERGUNTA PARA COMENTÁRIOS"
}
```

`tags` é uma lista. Está no exemplo. Mas um exemplo num prompt é um pedido, não um contrato.

## Uma linha que confiava no formato

A linha que junta as tags padrão com as da IA aparece no histórico no commit [377fe8b](https://github.com/juninmd/shorts-generator/commit/377fe8b), de 4 de setembro, que reorganizou testes e fachadas:

```ts
const uniqueTags = Array.from(new Set([...tags, ...(parsed.tags || [])]));
```

`tags` começa como `["shorts", "viral"]`. O `|| []` cobre o caso em que o modelo esquece o campo. O que ele não cobre é o modelo mandar o campo com outro tipo. E aí mora a pegadinha do spread: em JavaScript, `...` funciona com qualquer coisa iterável, e string é iterável. `[..."seminario fe"]` não dá erro. Dá `["s", "e", "m", "i", "n", "a", "r", "i", "o", " ", "f", "e"]`.

Nenhuma exceção, nenhum aviso no log. O `Set` ainda tira as letras repetidas, e o resultado sai com cara de lista de tags arrumadinha.

## O sanitizador que eu criei para proteger o upload

Em 4 de novembro o upload começou a quebrar em produção. O YouTube recusa a requisição inteira com "invalid video keywords" quando uma tag passa de 30 caracteres ou quando a lista somada passa de 500. O commit [38a2722](https://github.com/juninmd/shorts-generator/commit/38a2722) registra os dois casos reais: a tag "como vencer batalhas espirituais", com 32 caracteres, e uma lista de 515 caracteres num short do canal santidade-catolica.

![Cartão do commit 38a2722, de 4 de novembro de 2026, no shorts-generator: "fix(youtube): sanitiza keywords para evitar 'invalid video keywords' (#337)", que cria o sanitizeYoutubeTags para cortar tags longas e limitar a lista](/imagens/2026-12-09-as-tags-de-uma-letra/38a2722.png)

A resposta foi o `sanitizeYoutubeTags`, em `src/core/youtube-tags.ts`. Ele descarta o que não é string, troca caracteres inválidos por espaço, corta cada tag em 30 caracteres sem partir palavra, tira duplicadas sem ligar para maiúsculas e para quando o orçamento de 480 bytes acaba, contando inclusive as aspas que o YouTube põe em tags com espaço. É um bom filtro. Resolveu o problema que ele foi criado para resolver.

E foi exatamente por ser um bom filtro de tags que ele deixou o outro problema passar. Ele olha uma tag por vez. `"s"` é string? É. Tem caractere inválido? Não. Passa de 30? Não. É repetida? Não. Cabe no orçamento? Sobra espaço. O espaço do meio, `" "`, vira vazio depois do `trim` e é descartado, o que deixa a saída ainda mais limpa. Cada letra, sozinha, é uma tag perfeitamente válida. O filtro nunca teve como saber que aquelas nove tags eram uma frase picada.

## O conserto: perguntar o tipo antes de espalhar

Em 6 de dezembro entrou o [dc3ebad](https://github.com/juninmd/shorts-generator/commit/dc3ebad). A mudança no código é uma linha:

```ts
...(Array.isArray(parsed.tags) ? parsed.tags : [])
```

O commit descreve o efeito do jeito mais direto possível: com tags em string, o upload recebia tags como "s", "e", "m". Agora, se o campo não é lista, o vídeo fica só com as tags padrão. Junto vieram testes para string, `null` e número.

![Cartão do commit dc3ebad, de 6 de dezembro de 2026, no shorts-generator: "fix: do not split a string tags field into characters (#423)", que troca o parsed.tags || [] por Array.isArray](/imagens/2026-12-09-as-tags-de-uma-letra/dc3ebad.png)

Para ver com os próprios olhos, peguei o teste novo e rodei contra a versão do arquivo de antes do conserto. O modelo de mentira responde `tags: "seminario fe"`, e o diff do Vitest mostra o que teria ido para o YouTube:

![Saída real do Vitest no shorts-generator: com o youtube-metadata.service.ts de antes do dc3ebad, o teste falha e as tags recebidas são shorts, viral, s, e, m, i, n, a, r, o, f; com o arquivo do dc3ebad, o mesmo teste passa](/imagens/2026-12-09-as-tags-de-uma-letra/term-dc3ebad.png)

Repare que o "i" de "seminario" aparece uma vez só e o "e" de "fe" sumiu: o `Set` e o sanitizador fizeram o trabalho deles direitinho. Esse é o ponto que me incomoda. Nada falhou. Tudo fez o que devia, e o resultado ainda era lixo.

## Mesma noite, mesmo defeito, outra roupa

O dc3ebad não veio sozinho. Ele faz parte de uma leva de 22 consertos, do #423 ao #444, com horário de autoria entre 22h48 e 22h50 daquela noite, numa rodada de caça a bugs feita com o Claude Code (os commits têm a sessão e o co-autor no rodapé). Dois deles têm o mesmo formato de problema: um filtro que confere a forma e deixa passar o que não devia.

O primeiro está no modo quiz, onde o pipeline gera vídeos de perguntas e respostas. Desde o [43962aa](https://github.com/juninmd/shorts-generator/commit/43962aa), de 30 de outubro, toda pergunta passa por uma validação que procura pergunta repetida e alternativa duplicada. Para comparar textos sem ligar para acento e pontuação, a função `normalizeText` tirava acentos, baixava a caixa e trocava tudo que não fosse `[a-z0-9]` por espaço. Para português, perfeito: "Ação" e "acao" viram a mesma coisa. Para grego, russo, japonês ou hebraico, todo texto virava string vazia. E se todas as alternativas viram `""`, todas são "iguais". O commit [3e4584a](https://github.com/juninmd/shorts-generator/commit/3e4584a) conta o resultado: alternativas diferentes marcadas como duplicadas, perguntas descartadas ou geradas de novo até a run falhar.

![Cartão do commit 3e4584a, de 6 de dezembro de 2026, no shorts-generator: "fix: keep non-Latin letters when comparing quiz text (#427)", que troca a classe [a-z0-9] pelas classes Unicode de letra, marca e número](/imagens/2026-12-09-as-tags-de-uma-letra/3e4584a.png)

A troca foi de `[^a-z0-9]` para `[^\p{L}\p{M}\p{N}]` com a flag `u`. Rodando as duas versões da função lado a lado, a diferença fica gritante:

![Saída real de um script com o normalizeText de antes e de depois do 3e4584a: "Ação" vira "acao" nas duas; "Москва", "Казань" e "Αθήνα" viram string vazia antes e "москва", "казань" e "αθηνα" depois](/imagens/2026-12-09-as-tags-de-uma-letra/term-3e4584a.png)

O segundo é o [eb3bd3a](https://github.com/juninmd/shorts-generator/commit/eb3bd3a), no retry. A função que decide se um erro é de cota ou de autenticação, e portanto não adianta tentar de novo, fazia `msg.includes("403")`. Um `ECONNRESET` buscando `.../video/4030.mp4` tem "403" no meio da URL, então uma falha passageira de rede era tratada como definitiva e o job morria na primeira tentativa. Agora o teste é por palavra inteira, com `\b(quotaexceeded|quota|unauthorized|403)\b`.

## O que eu levo disso

Os três bugs têm o mesmo desenho. Um pedaço do código recebe algo de fora (a resposta de um LLM, um texto em outro alfabeto, a mensagem de erro de uma biblioteca) e faz uma checagem que parece suficiente: é string, cabe em `[a-z0-9]`, contém "403". A checagem passa. O dado está errado.

No caso das tags, isso dói mais porque eu tinha justamente acabado de colocar uma camada de proteção ali. O sanitizador de novembro me deu a sensação de que as tags estavam cuidadas, e estavam, uma por uma. O problema estava um passo antes, no momento em que eu decidi o que era uma tag. Filtro bom não salva entrada mal interpretada.

Com LLM no meio do pipeline, eu aprendi a tratar o JSON que volta como entrada de usuário, não como retorno de função. O prompt diz que `tags` é lista; o código precisa conferir que é lista. Pedir no prompt ajuda o modelo a acertar na maioria das vezes. Conferir no código é o que segura quando ele não acerta.

E aprendi a desconfiar do spread. `[...x]` é tão curto que esconde a pergunta mais importante: o que exatamente é `x`? Se for string, o JavaScript vai responder com toda a educação, uma letra de cada vez.

## Fontes

- [Repositório do shorts-generator](https://github.com/juninmd/shorts-generator)
- [Commit 377fe8b: a linha com `parsed.tags || []` no histórico](https://github.com/juninmd/shorts-generator/commit/377fe8b)
- [Commit 38a2722: sanitizeYoutubeTags (#337)](https://github.com/juninmd/shorts-generator/commit/38a2722)
- [Commit dc3ebad: tags em string não viram letras (#423)](https://github.com/juninmd/shorts-generator/commit/dc3ebad)
- [Commit 43962aa: validação do quiz (#315)](https://github.com/juninmd/shorts-generator/commit/43962aa)
- [Commit 3e4584a: normalizeText com classes Unicode (#427)](https://github.com/juninmd/shorts-generator/commit/3e4584a)
- [Commit eb3bd3a: retry com 403 por palavra inteira (#425)](https://github.com/juninmd/shorts-generator/commit/eb3bd3a)
- [`src/core/youtube-tags.ts`](https://github.com/juninmd/shorts-generator/blob/main/src/core/youtube-tags.ts)
- [MDN: sintaxe de espalhamento (spread)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax)
