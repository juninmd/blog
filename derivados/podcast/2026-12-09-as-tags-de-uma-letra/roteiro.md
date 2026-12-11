# As tags de uma letra (podcast)

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

**Duração estimada:** 5 minutos.

## Abertura (30s)

O shorts-generator é o meu pipeline que corta vídeos longos em Shorts e sobe no YouTube. No fim dele, uma IA escreve título, descrição e tags. E, por um tempo, quando a IA respondia as tags do jeito errado, o código transformava uma frase em tags de uma letra só: "s", "e", "m".

## Bloco 1: lista ou string? (1min15)

O prompt pede um JSON com `tags` como lista. Mas o código juntava as tags com um spread do JavaScript, aqueles três pontinhos. E string também é espalhável: "seminario fe" vira uma letra por posição. Sem erro, sem aviso. O `Set` ainda tira as repetidas e a lista sai bonitinha.

## Bloco 2: o filtro que aprovou tudo (1min15)

Em novembro, o upload tinha quebrado porque o YouTube recusa tag com mais de 30 caracteres e lista com mais de 500. Eu criei um sanitizador para isso. Ele olha tag por tag: é texto? Tem caractere inválido? É curta? É repetida? Cada letra passa em tudo. O filtro era bom para tags. O problema estava antes: na hora de decidir o que era uma tag.

## Bloco 3: a mesma noite (1min15)

O conserto, em 6 de dezembro, foi um `Array.isArray`. Ele veio numa leva de 22 consertos. Dois tinham o mesmo desenho: no quiz, a normalização trocava tudo fora de a-z por espaço, e russo ou grego virava texto vazio, então todas as alternativas pareciam iguais. E no retry, procurar "403" dentro da mensagem pegava uma URL com "4030" e desistia de um erro passageiro.

## Fechamento (45s)

O que eu levo: resposta de LLM é entrada de usuário, não retorno de função. O prompt pede o formato; o código confere. E sempre que eu escrever três pontinhos, vou perguntar o que exatamente estou espalhando.

## Notas de produção

- Trilha: eletrônica leve; soletrar "s, e, m, i, n, a, r, o, f" devagar no Bloco 1, com um efeito de máquina de escrever.
- Sem convidados.
- Fontes para a descrição: https://github.com/juninmd/shorts-generator/commit/38a2722, https://github.com/juninmd/shorts-generator/commit/dc3ebad, https://github.com/juninmd/shorts-generator/commit/3e4584a, https://github.com/juninmd/shorts-generator/commit/eb3bd3a
