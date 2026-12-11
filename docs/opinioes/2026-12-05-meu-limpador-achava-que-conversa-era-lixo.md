---
title: "Meu limpador de disco achava que conversa era lixo"
description: "Por 25 dias, o Faxina ofereceu apagar as conversas salvas do Gemini CLI como se fossem cache, porque a pasta se chama tmp. A regra que proibia isso já estava escrita. Lixo não é o que parece descartável: é o que dá para recriar."
date: 2026-12-05
categoria: opinioes
formato: bug
tags: [faxina, rust, tauri, limpeza-de-disco, agentes-de-ia, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/faxina
  - https://github.com/juninmd/faxina/blob/main/README.md
  - https://github.com/juninmd/faxina/blob/main/AGENTS.md
  - https://github.com/juninmd/faxina/blob/main/src-tauri/src/junk_ai_defs.rs
  - https://github.com/juninmd/faxina/blob/main/src-tauri/src/guard.rs
  - https://github.com/juninmd/faxina/commit/ba518d3
  - https://github.com/juninmd/faxina/commit/19a33e2
  - https://github.com/juninmd/faxina/commit/5c72be8
  - https://github.com/juninmd/faxina/commit/b9be7d0
  - https://github.com/juninmd/faxina/commit/11a45de
  - https://github.com/juninmd/faxina/commit/9647060
  - https://geminicli.com/docs/cli/session-management/
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-05-meu-limpador-achava-que-conversa-era-lixo/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-05-meu-limpador-achava-que-conversa-era-lixo/roteiro.md
---

O [Faxina](https://github.com/juninmd/faxina) é o limpador de disco que eu fiz porque cansei de abrir o Explorer e não entender para onde o espaço tinha ido. Ele desenha o disco num mapa, sugere o que dá para apagar (caches, `node_modules`, `target/`, duplicatas, worktrees esquecidas) e manda tudo para a Lixeira por padrão. O motor é Rust, a interface é React, a casca é Tauri.

Um limpador de disco é um programa cujo produto é apagar coisas dos outros. Isso muda tudo. Num app comum, um bug é uma tela errada. Num limpador, um bug é o arquivo de alguém indo embora com um selo de "seguro". Por isso o `AGENTS.md` do projeto é cheio de "nunca": nunca cookies, nunca senhas, nunca histórico, nunca `WinSxS`.

E mesmo assim, nesta semana, eu descobri que o Faxina vinha oferecendo apagar conversas.

## A pasta que se chama tmp

No dia 10 de novembro eu ampliei a lista de caches de ferramentas de IA. Entraram logs do Claude Code, do Codex, do Ollama, do OpenCode e uma pasta do Gemini CLI: `.gemini/tmp`. O nome parecia resolver a discussão sozinho. Está escrito "tmp". Temporário. Lixo.

![Commit 19a33e2 do faxina, de 10/11/2026: "feat(repos): clean repositories synced with the remote, add AI tool caches (#91)", que adicionou .gemini/tmp à lista de caches de IA](/imagens/2026-12-05-meu-limpador-achava-que-conversa-era-lixo/19a33e2.png)

Só que não é. A documentação de gerenciamento de sessões do Gemini CLI diz que as sessões ficam em `~/.gemini/tmp/<project_hash>/chats/`. O commit da correção, de hoje, 5 de dezembro, descreve a pasta como o lugar onde o Gemini CLI guarda, por projeto, conversas salvas, logs e histórico do shell. Ou seja: o cache de "agentes de IA" do Faxina removia transcrições. Por 25 dias, quem marcasse essa categoria e clicasse em "Engolir" mandava para a Lixeira o histórico de conversas com o agente.

![Commit 9647060 do faxina, de 05/12/2026: "fix(junk): stop offering gemini cli saved chats for cleaning (#170)", que remove .gemini/tmp da lista e proíbe pastas de conversa no teste](/imagens/2026-12-05-meu-limpador-achava-que-conversa-era-lixo/9647060.png)

A parte que mais me incomoda não é o erro. É que a regra já existia. Desde 20 de outubro, o `AGENTS.md` do Faxina diz, com essas palavras: "Chat transcripts, cloud credential caches and profile data stay out entirely". Transcrições de conversa ficam de fora, ponto. A regra foi escrita três semanas antes do bug entrar.

## Por que o teste deixou passar

O projeto tem um teste chamado `no_profile_data_is_targeted`. Ele percorre todas as definições de cache e falha se algum caminho contém uma palavra proibida: `cookie`, `login`, `history`, `session`, `password`, `credential`, `token`, `bookmark`, `key4.db` e por aí vai.

É um bom teste. E ele olhou para `.gemini/tmp` e não viu nada de errado, porque não tem nenhuma palavra proibida ali. O teste checava o nome. O nome mentia.

Isso é engraçado porque o próprio `AGENTS.md` já desconfiava de nomes genéricos. Tem uma linha dizendo que `cache`, `tmp` e `temp` só contam como cache dentro da pasta de dados de aplicativos; em qualquer outro lugar podem ser trabalho do usuário. A desconfiança estava lá para a varredura das unidades, mas não chegou na lista curada à mão. Quando eu mesmo escrevo o caminho, eu confio no nome que eu escrevi.

A correção fez duas coisas: tirou a regra e adicionou ao teste uma lista `CHAT_STORES` com `.gemini/tmp`, com o comentário "their folders hold transcripts, not caches". Agora, se alguém (eu, ou o agente que trabalha comigo no repositório) tentar colocar essa pasta de volta, o teste quebra. É uma lista de um item só, e eu sei que isso não escala. Mas ela transforma o que era uma frase em prosa num `assert`, e prosa ninguém executa.

## Não foi um caso isolado

Olhando os commits dos últimos dias, o padrão aparece mais vezes.

No dia 4, os pesos de modelos de IA baixados (rembg, EasyOCR, insightface, PaddleOCR, deepface, Keras) estavam vindo **marcados por padrão** na revisão. O `AGENTS.md` diz que pesos de modelo são sempre opt-in. O commit diz exatamente isso: "were auto-ticked, but AGENTS.md requires model weights to stay opt-in". Agora eles aparecem desmarcados, com o aviso de que voltam a ser baixados na próxima vez que você usar, "o que pode levar horas".

![Commit 5c72be8 do faxina, de 04/12/2026: "fix(junk): make ai-weights opt-in (#143)", que deixa os pesos de IA baixados desmarcados por padrão](/imagens/2026-12-05-meu-limpador-achava-que-conversa-era-lixo/5c72be8.png)

No mesmo dia, a mesma coisa com o cache do llama.cpp: os downloads com `-hf` guardam arquivos GGUF de vários GB em `~/.cache/llama.cpp`, e a seleção padrão limpava. A pasta está dentro de `.cache`. O nome, de novo, dizia "pode apagar".

E teve o que mais me assustou. O guarda do Rust protegia os diretórios de credenciais, como `~/.config/gh` e `~/.config/gcloud`, e tudo o que estava dentro deles. Mas não protegia os **ancestrais**. Uma exclusão dentro da pasta pessoal podia remover `~/.config` inteiro, e com ele os logins do GitHub CLI e do gcloud. A pasta protegida estava a salvo de ser apagada sozinha, mas não de ir junto com a mãe. A correção colocou as credenciais na mesma regra de "ancestral ou igual" que as pastas conhecidas (Documentos, Imagens) já usavam, e o teste ganhou a linha `assert!(is_protected(&home.join(".config")))`.

![Commit 11a45de do faxina, de 04/12/2026: "fix(guard): protect credential store ancestors from deletion (#145)", que protege também as pastas que contêm os diretórios de credenciais](/imagens/2026-12-05-meu-limpador-achava-que-conversa-era-lixo/11a45de.png)

## A minha posição

Eu acho que a definição de lixo que a gente usa sem pensar está errada. A gente chama de lixo o que **parece** descartável: pasta com nome de cache, de temp, de log, coisa escondida no `.config`. Para um limpador, a única definição honesta é outra: **lixo é o que dá para recriar sem você.**

Cache do npm é lixo: o próximo `install` baixa de novo. `target/` é lixo: o próximo `cargo build` recompila. Peso de modelo é quase lixo: dá para baixar de novo, mas custa horas, então você tem que pedir. Conversa salva com um agente não é lixo de jeito nenhum, porque não existe outra cópia. Não importa se a pasta se chama `tmp`. O nome foi escolhido por quem escreveu a ferramenta, não por quem vai perder o conteúdo.

E se essa é a definição, a pergunta certa para cada caminho na lista não é "como isso se chama?". É "quem recria isso se eu apagar?". Se a resposta for "o próprio programa, sozinho", entra marcado. Se for "o programa, mas demora", entra opt-in. Se for "ninguém", não entra.

A outra coisa que eu tiro disso é sobre regras escritas. Em três desses quatro bugs, o `AGENTS.md` já dizia o certo. Eu trabalho no Faxina com agente de IA, e esse arquivo é justamente o lugar onde eu deixo o que não pode ser esquecido. Funciona muito. Mas regra em Markdown é uma intenção, não uma garantia. Ela só vira garantia quando tem um teste que quebra. E o teste precisa olhar para o significado, não só para a grafia: um teste de palavras proibidas pega `cookies`, mas nunca vai pegar uma pasta de conversas chamada `tmp`.

No fim, o Faxina continua mandando tudo para a Lixeira por padrão, e isso é o que me deixa dormir. Mas a Lixeira é a rede de segurança, não o argumento. Um limpador que precisa da Lixeira para não fazer estrago está acertando por sorte. Eu quero que ele acerte porque sabe a diferença entre o que é dele recriar e o que é meu.
