# O rastro que esquecia o fim (podcast)

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

**Duração estimada:** 5 minutos.

## Abertura (30s)

O Perto é o app que eu fiz para a família compartilhar a localização em tempo real. Sem login, só um código de pareamento. Tem uma tela de rastro, que mostra por onde a pessoa passou nas últimas 1, 6 ou 24 horas. E, em dia longo, essa tela mostrava o começo do caminho e esquecia o fim.

## Bloco 1: o teto do lado errado (1min30)

A consulta do rastro tinha um teto de 5000 pontos. Ordenava do mais velho para o mais novo, porque o mapa desenha nessa ordem, e cortava em 5000. Juntando as duas coisas: "me dê os 5000 mais antigos". Num cenário de teste com 6000 pontos em umas 13 horas, o rastro terminava 2 horas e 13 minutos atrás. Sem erro, sem aviso. E o resumo de 24 horas usava a mesma consulta.

## Bloco 2: a correção (1min)

Uma subconsulta: pega os 5000 mais novos e reordena por fora. Mesmo cenário, o rastro passa a terminar 8 segundos atrás. Perder o começo de um dia longo é aceitável. Perder o fim, num app que existe para dizer onde a pessoa está, não é.

## Bloco 3: sessenta segundos e o cache da falha (1min30)

No mesmo dia, a função que mostra coordenadas em graus, minutos e segundos escrevia coisas como 47 graus, 59 minutos e 60 segundos. Os minutos eram truncados antes e os segundos arredondados depois, e o "vai um" se perdia. Dois dias depois, mais um: quando o serviço de endereços respondia 429, o servidor guardava o "sem endereço" no cache até reiniciar, mesmo com um comentário dizendo que falha não ia para o cache.

## Fechamento (30s)

O que eu levo: todo limite escolhe quem fica de fora, então escolha o lado. Arredonde uma vez, no começo. E comentário não é comportamento.

## Notas de produção

- Trilha: lo-fi discreto; pausa curta depois de "terminava 2 horas e 13 minutos atrás".
- Sem convidados.
- Fontes para a descrição: https://github.com/juninmd/family-location/commit/28f0a5c, https://github.com/juninmd/family-location/commit/481a69e, https://github.com/juninmd/family-location/commit/80e5936
