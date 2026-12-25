---
title: "Zero segredos, saída 0: três buracos no egrix"
description: "Montei uma transcrição falsa com três credenciais e passei por três momentos do egrix. O de segunda achou zero, o seguinte achou uma, o de ontem à noite achou as três. Dois buracos vinham de esquecer que a conversa é gravada em JSON; o terceiro, de um traço."
date: 2026-12-25
categoria: artigos
formato: analise
tags: [egrix, rust, regex, segurança, json, agentes-de-ia]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/egrix
  - https://github.com/juninmd/egrix/commit/a54d143
  - https://github.com/juninmd/egrix/commit/5bd1ecf
  - https://github.com/juninmd/egrix/commit/5f4eee0
  - https://github.com/juninmd/egrix/blob/v0.10.1/assets/rules/secrets.toml
  - https://github.com/juninmd/egrix/blob/v0.10.1/src/text.rs
  - https://github.com/juninmd/egrix/blob/v0.10.0/src/state.rs
  - https://www.rfc-editor.org/rfc/rfc8259#section-7
  - https://www.rfc-editor.org/rfc/rfc4648#section-5
capa: /imagens/2026-12-25-tres-buracos-num-detector-de-segredos/term-5045207.png
---

O [egrix](https://github.com/juninmd/egrix) é a ferramenta que eu fiz para responder uma pergunta desconfortável: que credenciais ficaram guardadas no histórico dos meus agentes de código? Claude Code, Codex e companhia gravam a conversa inteira em disco. O `.env` que alguém colou, o token que um comando imprimiu, tudo fica lá em texto puro.

Entre a noite de segunda e a noite de ontem, três commits taparam buracos em como ele acha essas credenciais. Dois buracos vinham de a conversa ser gravada em JSON, o terceiro de um traço no fim da chave. Em vez de confiar na descrição, compilei o egrix em três pontos e dei a mesma conversa para cada um ler.

## A isca

A conversa é inventada e as chaves são sorteadas, só com o formato certo. Um agente imprime três coisas:

- um `.env` com `API_KEY="..."`, entre aspas duplas;
- um ID de chave da AWS, sozinho na linha;
- uma chave do Google, também sozinha na linha, que por acaso termina em `-`.

Nenhuma delas está disfarçada. Se eu abrisse a conversa, veria as três em dois segundos. O egrix de segunda à tarde ([5045207](https://github.com/juninmd/egrix/commit/5045207), ainda na 0.5.2) viu isto:

![Terminal com o egrix no commit 5045207: o grep mostra API_KEY seguido de barra e aspas, e as chaves AKIA e AIza coladas em barra-n; o egrix responde "0 secrets open in 0 repos" e sai com código 0](/imagens/2026-12-25-tres-buracos-num-detector-de-segredos/term-5045207.png)

Zero segredos e código de saída 0. Quem colocasse esse comando num script receberia sinal verde.

A explicação está no `grep` do começo do print. A transcrição é um arquivo JSONL, uma mensagem por linha, cada uma um objeto JSON. E dentro de uma string JSON, aspas e quebra de linha não podem aparecer cruas: [a especificação](https://www.rfc-editor.org/rfc/rfc8259#section-7) manda escapar. O que eu leio como uma linha nova é, no arquivo, uma barra e a letra `n`. O egrix aplica as regras direto na linha do arquivo, então era isso que elas viam.

## A letra n que grudava na chave

A regra da AWS começa com `\b`, a fronteira de palavra: antes do `AKIA` precisa haver algo que não seja letra, número ou `_`. Num texto normal, começo de linha serve. No arquivo, antes do `AKIA` está o `n` do `\n`. Para a regex, `nAKIA...` é uma palavra só, e a regra nem começa.

O commit [a54d143](https://github.com/juninmd/egrix/commit/a54d143), de segunda à noite, resolveu isso antes das regras: uma função troca os escapes de espaço e os códigos de cor do terminal por espaços em branco, **sem mudar o tamanho em bytes**. Assim, a posição encontrada na cópia limpa vale também na linha original, e o `egrix fix` continua sabendo o que mascarar.

![Commit a54d143 do egrix, de 21/12/2026: "feat: guard for Codex and Gemini CLI, and find secrets that start a line (#31)"](/imagens/2026-12-25-tres-buracos-num-detector-de-segredos/a54d143.png)

Para medir, coloquei quatro tipos de credencial (GitHub, AWS, Google e Telegram) em seis posições cada. O resultado foi igual para os quatro tipos:

| Onde a chave aparece | 5045207 | a54d143 | v0.10.1 |
| --- | --- | --- | --- |
| No meio de uma frase | achou | achou | achou |
| Em `KEY=valor` | achou | achou | achou |
| No início de uma linha | **perdeu** | achou | achou |
| Depois de um tab | **perdeu** | achou | achou |
| Colorida pelo terminal | **perdeu** | achou | achou |
| Início de linha em JSON dentro de JSON | **perdeu** | achou | achou |

Início de linha é onde uma chave costuma cair quando um comando a imprime. A ferramenta falhava justamente no caso mais banal.

## Uma em cada 64

A chave do Google caía em outro buraco. Ela tem tamanho fixo, `AIza` mais 35 caracteres, e a regra terminava com outro `\b`. O alfabeto aceito inclui `-` e `_`, como no [base64 para URLs](https://www.rfc-editor.org/rfc/rfc4648#section-5). Só que `-` não é caractere de palavra. Se a chave termina em `-` e depois vem um espaço, não há fronteira entre os dois, e a regra desiste da chave inteira.

São 64 caracteres possíveis na última posição. Se todos forem igualmente prováveis, 1 chave em 64 termina em traço. Sorteei 6.400 de cada tipo, todas no meio de uma frase, para o `\n` não atrapalhar:

| Regra | Terminam em `-` | Antes do 5bd1ecf | v0.10.1 |
| --- | --- | --- | --- |
| Google, tamanho fixo | 91 | 91 perdidas | 0 |
| Telegram, tamanho fixo | 88 | 88 perdidas | 0 |
| `sk-ant-`, tamanho livre | 103 | 103 cortadas | 0 |

A última linha é a mais traiçoeira. Quando a regra aceita qualquer tamanho, a regex recua até achar uma fronteira e devolve a chave **sem o traço final**. O relatório mostra um achado normal, só que com o valor errado.

E o egrix tem o `egrix verify`, que pergunta ao próprio provedor se a chave ainda funciona. Uma chave cortada seria recusada, e o [código da 0.10.0](https://github.com/juninmd/egrix/blob/v0.10.0/src/state.rs) trata recusa como prova de rotação: marca o segredo como rotacionado. Não testei isso contra um provedor de verdade, é o que a leitura do código indica. Mas o caminho está lá: uma chave viva terminada em traço podia acabar com o carimbo de resolvida.

O [5bd1ecf](https://github.com/juninmd/egrix/commit/5bd1ecf), de ontem, trocou o `\b` final por "qualquer coisa fora do alfabeto, ou o fim da linha" nas regras cujo valor pode terminar em `-` ou `=`.

![Commit 5bd1ecf do egrix, de 24/12/2026: "fix(rules): find secrets that end in a dash or an equals sign (#37)"](/imagens/2026-12-25-tres-buracos-num-detector-de-segredos/5bd1ecf.png)

## O teste que passava

Faltava o `.env`. A regra genérica procura nomes como `api_key` ou `password`, um `=` ou `:`, uma aspa opcional e o valor. No arquivo, a aspa vem com uma barra na frente, `\"`, e a regra não previa a barra. O mesmo valor, escrito de cinco jeitos:

| Como o agente imprimiu | 5045207 | a54d143 | v0.10.1 |
| --- | --- | --- | --- |
| `api_key = valor` | achou | achou | achou |
| `api_key = 'valor'` | achou | achou | achou |
| `api_key = "valor"` | **perdeu** | **perdeu** | achou |
| `API_KEY="valor"` | **perdeu** | **perdeu** | achou |
| `{"client_secret": "valor"}` | **perdeu** | **perdeu** | achou |

O que me pegou é que havia um teste para isso. Desde o [primeiro commit do repositório](https://github.com/juninmd/egrix/commit/ff99915), os testes conferem que `api_key = "q8Zx..."` é encontrado, com aspas duplas e tudo. E ele sempre passou, porque entregava à regra o texto como eu o escreveria, não como o agente o grava.

O [5f4eee0](https://github.com/juninmd/egrix/commit/5f4eee0) aceita as barras antes da aspa e, mais importante, mudou o teste novo de lugar: cada caso roda como texto puro, serializado em JSON uma vez e serializado duas vezes.

![Commit 5f4eee0 do egrix, de 24/12/2026: "fix(rules): find quoted secrets inside JSON transcripts (#32)"](/imagens/2026-12-25-tres-buracos-num-detector-de-segredos/5f4eee0.png)

Com os três commits, a mesma isca na v0.10.1:

![Terminal com o egrix v0.10.1 na mesma transcrição: 3 segredos abertos em 1 repositório, da AWS, do Google e da regra genérica, e código de saída 1](/imagens/2026-12-25-tres-buracos-num-detector-de-segredos/term-64e7fde.png)

No ponto intermediário, com o a54d143 e sem os outros dois, o resultado foi um segredo só, o da AWS. Zero, um, três, sem que a conversa mudasse uma vírgula.

## Por que não decodificar o JSON primeiro

É a pergunta óbvia. Decodificar a linha resolveria o `\n` e a aspa de uma vez, no primeiro nível. Mas o agente também grava saída de ferramenta que já é JSON, e aí sobra um segundo nível de escape dentro do primeiro. Além disso, o `fix` reescreve o arquivo original, então precisa do trecho exato que está no disco, não da versão bonita. Trabalhar na linha crua tem motivo. O preço é que toda regra nova precisa lembrar onde está rodando, e por isso o arquivo de regras agora explica isso em comentário.

## O que a v0.10.1 ainda não vê

Aproveitei a bancada para tentar enganar a versão atual. Consegui sem esforço:

- senha com símbolos, como `DB_PASSWORD="Xk9!vQ2#..."`, porque a regra genérica só aceita letras, números e `+/_-`;
- senha com menos de 16 caracteres;
- `senha = "..."`, porque os nomes que ela conhece estão em inglês;
- um token quebrado em duas linhas ou codificado em base64.

Parte disso é escolha: uma regra genérica frouxa demais acusa coisa que não é segredo. Já `senha`, num projeto de brasileiro, dá para acrescentar com uma regra própria num arquivo `.toml`, que o egrix carrega junto com as dele.

Se você rodou o egrix antes de ontem à noite e ele respondeu zero, rode de novo com a 0.10.1. Aquele zero queria dizer "não achei nada escrito do jeito que eu esperava".
