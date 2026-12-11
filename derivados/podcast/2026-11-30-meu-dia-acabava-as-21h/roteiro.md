# Podcast: No meu código, o dia acabava às 21h

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 5 minutos.

## Abertura (0:00–0:40)

Tem uma linha de JavaScript que parece perguntar "que dia é hoje?". Ela não pergunta. Ela pergunta que dia é hoje em Greenwich. E por causa dela, em dois projetos meus, o dia acabava às 21h.

## Vagas que sumiam (0:40–2:20)

O vagas-franca coleta vagas de emprego de Franca e publica no Telegram, e tem uma página web para consultar. Cada vaga mostra "publicada hoje" ou "encerra hoje". A função que sabia que dia era hoje usava toISOString, que é sempre UTC. A partir das 21h, a página achava que era amanhã: vaga de hoje virava "ontem" e o selo de "encerra hoje" sumia três horas antes. Justamente no horário em que muita gente procura emprego. O servidor, que monta o post do Telegram, sempre teve o fuso de São Paulo escrito. A página web nasceu depois e não levou o fuso junto.

## A palavra do dia (2:20–3:40)

No Pobre Lingo, meu app de inglês, a palavra do dia vinha de Date.now dividido pelo tamanho de um dia. De novo, dia em UTC. A palavra trocava às 21h. E o próprio repositório já tinha um helper de dia local, usado na sequência de estudos desde outubro. A palavra do dia só não passava por ele.

## O que fica (3:40–4:50)

Instante e data de calendário são coisas diferentes. Quando o fuso importa, escreve o fuso. Helper bom não adianta se metade do código não usa. E o teste precisa rodar no horário ruim: depois das 21h.

## Fechamento (4:50–5:00)

Se você vir toISOString ponto slice zero dez num diff, pergunta: isso é um instante ou um dia? E se for um dia, de quem?

## Notas de produção

- Trilha: relógio ao fundo na abertura; corte seco quando chegar "21h".
- Sem convidados.
- Cortes para redes: "o dia acabava às 21h" (0:00–0:40) e "vaga que sumia três horas antes" (0:40–2:20).
- Fontes citadas no episódio: commits 9ac9de3 (vagas-franca) e 04d4a9b, b766f2f (pobre-lingo); MDN sobre toISOString.
