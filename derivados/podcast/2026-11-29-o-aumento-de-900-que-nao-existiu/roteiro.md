# Podcast: O aumento de 900% que nunca aconteceu no meu supermercado

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 5 minutos.

## Abertura (0:00–0:40)

Um chocolate subiu 900% no mesmo dia, no meu app de preços. De R$ 13,99 para R$ 139,90. Não era inflação. Hoje eu conto o que era.

## O app (0:40–1:30)

O Preço Vivo lê o QR code da nota fiscal do mercado, busca a nota na SEFAZ de São Paulo e guarda o preço de cada produto. Com o tempo, cada produto vira uma linha de preço. A primeira versão já recusava nota cuja soma dos itens não batesse com o total.

## O atacarejo (1:30–2:40)

No atacarejo, o mesmo código é vendido por peça e por caixa. Cada linha do cupom virava um ponto no gráfico. Peça a R$ 13,99, caixa a R$ 139,90, mesmo dia. O gráfico mostrava uma parede. Oito minutos depois, o conserto: um ponto por nota e por unidade, média ponderada pela quantidade, e botões para trocar entre peça e caixa.

## A busca e o leite (2:40–4:00)

Em novembro, dois bugs pequenos. A busca tinha "café" de exemplo e não achava CAFE PILAO, porque o LIKE do SQLite não ignora acento. E 2,01 litros vezes mil dava 2009,9999999999998 mililitros, então o mesmo leite em dois mercados nunca virava par. Dos valores de 0,01 a 99,99, 145 tinham esse desvio. O conserto foi um Math.round.

## Fechamento (4:00–5:00)

Preço sem unidade é só um número. Linha de cupom não é compra, nota é compra. E medida não combina com float solto. Nenhum desses bugs dava erro na tela, e é isso que os torna perigosos.

## Notas de produção

- Trilha: bip de leitor de código de barras na abertura e no fechamento.
- Sem convidados.
- Corte para Shorts: "o atacarejo" (1:30–2:40).
- Fontes: commits 84c9298, 6d6ccfa, 825bb82 e e3cc633 em github.com/juninmd/preco-vivo.
