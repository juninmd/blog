# Podcast: Meu radar esquecia o que nunca tinha me contado

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 5 minutos.

## Abertura (0:00–0:40)

[Vinheta curta, som de notificação do Telegram.]

O upstream-radar me avisa no Telegram só das releases que afetam meus repositórios. Em novembro eu descobri que ele esquecia coisas que nunca tinha me contado. Três bugs, quatro dias, e todos eram o mesmo bug.

## O digest grande demais (0:40–1:30)

Primeiro: a IA escrevia resumos numa linha só, a linha passava do limite do Telegram, e o envio voltava com erro 400. O commit diz: o digest se perdia. Corrigido em 19 de novembro.

## O "agora não" que virou "não existe" (1:30–2:30)

No mesmo dia: quando o registry do npm respondia 429 ou 503, meu código devolvia string vazia. E string vazia no meu cache quer dizer "pacote sem repositório". Um rate limit tirava a dependência do radar para sempre. Agora só o 404 vai para o cache.

## Visto antes de entregue (2:30–3:40)

O terceiro juntou tudo. O radar marcava cada release como vista antes de mandar a mensagem, e o envio só logava o erro. Telegram fora do ar? Até vinte releases sumiam de vez. A correção de 22 de novembro marca o lote só depois da entrega, e o envio passou a lançar erro.

## Fechamento (3:40–5:00)

A regra que eu tiro: estado só se grava depois do efeito. O custo é receber uma mensagem repetida de vez em quando, e eu aceito. Repetição eu vejo. O que nunca chegou, eu nem sei que faltou.

## Notas de produção

- Trilha: lo-fi discreta; som de notificação do Telegram na abertura e no fechamento.
- Sem convidados.
- Cortes para redes: "o registry não muda de ideia" (1:30) e "estado só se grava depois do efeito" (3:40).
- Fontes no post: commits 01aa4e0, bc80c4f e 0c3437c do juninmd/upstream-radar.
