# Podcast: Meu limpador de disco achava que conversa era lixo

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 5 minutos.

## Abertura (0:00–0:40)

[Vinheta curta, som de papel amassado caindo numa lixeira.]

O Faxina é o meu limpador de disco. O produto dele é apagar coisas. E nesta semana eu descobri que, por 25 dias, ele oferecia apagar conversas salvas do Gemini CLI como se fossem cache.

## A pasta que se chama tmp (0:40–1:50)

Em 10 de novembro eu coloquei `.gemini/tmp` na lista de caches de IA. O nome dizia "temporário". Só que a documentação do Gemini CLI diz que é ali que ficam as sessões salvas, por projeto. A correção saiu hoje, 5 de dezembro.

## A regra já estava escrita (1:50–2:50)

Desde 20 de outubro o AGENTS.md do projeto diz que transcrições de conversa ficam de fora. Tinha até teste: ele procura palavras proibidas como cookie, session, password. Mas "tmp" não tem nenhuma delas. O teste checava o nome, e o nome mentia.

## Não foi só isso (2:50–3:50)

No dia anterior: pesos de modelos de IA vinham marcados por padrão, contra a regra de serem opt-in. O cache do llama.cpp, com GGUFs de vários GB, também. E o guarda protegia `~/.config/gh`, mas não o `~/.config` inteiro, que levaria tudo junto.

## Fechamento (3:50–5:00)

Lixo não é o que parece descartável. É o que dá para recriar sem você. A pergunta para cada pasta não é "como ela se chama", é "quem recria isso se eu apagar". E regra em Markdown é intenção: vira garantia quando tem um teste que quebra.

[Som da lixeira, fim.]

## Notas de produção

- Trilha: lo-fi discreta; som de lixeira na abertura e no fechamento.
- Sem convidados.
- Cortes para redes: "o teste checava o nome, e o nome mentia" (2:30) e "lixo é o que dá para recriar sem você" (4:00).
- Fontes no post: commits 19a33e2, 5c72be8, b9be7d0, 11a45de e 9647060 do juninmd/faxina; documentação de sessões do Gemini CLI.
