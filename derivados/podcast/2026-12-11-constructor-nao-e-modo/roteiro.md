# Podcast: constructor não é um modo

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 4 minutos.

## Abertura (0:00–0:40)

[Vinheta curta, som de notificação do Telegram.]

O digest-kit é o núcleo dos meus bots de resumo diário: RSS, SQLite, IA, Telegram. E a CLI dele tinha uma regra que eu achava blindada: argumento desconhecido vira erro. Só que "constructor" não era desconhecido.

## A regra (0:40–1:30)

Em 29 de outubro, juntando o que sete bots copiados tinham aprendido, eu escrevi: argumento errado sai com código 2, em vez de rodar o ciclo completo que manda digest para o grupo. Um objeto literal mapeando texto para modo, e um teste para "--digets". Passava.

## As chaves que eu não escrevi (1:30–2:40)

Só que um objeto literal herda chaves de Object.prototype: constructor, toString, __proto__. Eu rodei o parser antigo: constructor virava o modo "função Object". E o despacho, que não reconhecia esse modo, caía no else. O else era o ciclo completo: coleta, IA, Telegram. Exatamente o que a regra queria impedir.

## Uma linha (2:40–3:20)

20 de novembro, PR 37: Object.hasOwn no lugar do colchete, e um teste perguntando por constructor e toString. Agora os quatro casos viram erro.

## Fechamento (3:20–4:00)

Minha posição: chave que vem de fora não se procura em objeto literal. Use Map, ou Object.hasOwn. E não troque por "in", que tem o mesmo buraco. O teste que faltava não era sobre a chave que não existe em lugar nenhum. Era sobre as que existem sem eu ter escrito.

[Som de notificação, fim.]

## Notas de produção

- Trilha: lo-fi discreta; som de notificação do Telegram na abertura e no fim.
- Sem convidados.
- Cortes para redes: "o else que publica" (2:20) e "não troque por in" (3:30).
- Fontes no post: commits 4ecd0c6 e 3dd0578 do juninmd/digest-kit; MDN de Object.hasOwn e Map.
