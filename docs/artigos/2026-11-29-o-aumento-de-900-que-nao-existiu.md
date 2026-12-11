---
title: "O aumento de 900% que nunca aconteceu no meu supermercado"
description: "No Preço Vivo, meu app que lê o QR code da nota fiscal e acompanha o preço de cada produto, um chocolate subiu 900% no mesmo dia. Não subiu: o atacarejo vendia por unidade e por caixa com o mesmo código. Sobre unidade de medida, média ponderada e um 2,01 litros que virava 2009,9999999999998 mililitros."
date: 2026-11-29
categoria: artigos
formato: bug
tags: [preco-vivo, nfc-e, bun, sqlite, dados, ponto-flutuante, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/preco-vivo
  - https://github.com/juninmd/preco-vivo/blob/main/README.md
  - https://github.com/juninmd/preco-vivo/commit/84c9298
  - https://github.com/juninmd/preco-vivo/commit/6d6ccfa
  - https://github.com/juninmd/preco-vivo/commit/825bb82
  - https://github.com/juninmd/preco-vivo/commit/e3cc633
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-11-29-o-aumento-de-900-que-nao-existiu/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-11-29-o-aumento-de-900-que-nao-existiu/roteiro.md
---

Todo mundo tem a sensação de que o mercado ficou mais caro. Eu queria o número. Não o IPCA, não a média do jornal: o preço do café que **eu** compro, no mercado onde **eu** compro, nota por nota.

Daí nasceu o [Preço Vivo](https://github.com/juninmd/preco-vivo). A ideia é simples: toda NFC-e de São Paulo tem um QR code no rodapé que aponta para a consulta pública da SEFAZ. O app lê esse QR pela câmera, busca a nota, extrai os itens e guarda cada preço num SQLite. Com o tempo, cada produto ganha uma linha de preço, com mínimo, máximo e variação desde a primeira compra.

Simples, até a primeira nota de atacarejo.

## A primeira versão

O primeiro commit, [84c9298](https://github.com/juninmd/preco-vivo/commit/84c9298), de 19 de setembro de 2026, já veio com bastante coisa: servidor em Bun com Hono e `bun:sqlite`, lista de hosts permitidos da SEFAZ-SP (para o app não virar um proxy de SSRF), conferência do dígito verificador da chave de acesso, importação idempotente e uma regra que eu gosto muito: se a soma dos itens não bate com o total da nota, a importação é recusada. Nada é gravado pela metade.

![Cartão do commit 84c9298, de 19/09/2026: primeira versão do Preço Vivo, que lê o QR da NFC-e da SEFAZ-SP e guarda o preço de cada produto](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/84c9298.png)

O que essa versão não sabia é que um mesmo produto pode ter duas unidades de medida.

## Treze e noventa e nove, cento e trinta e nove e noventa

Em atacarejo é comum: o mesmo código de produto aparece vendido por peça (`PC`) e por display, a caixa fechada (`DP`). O teste que veio depois usa exatamente esse cenário, com um Kinder recheado: numa nota de 3 de setembro, 10 peças a R$ 13,99, mais 12 peças a R$ 13,99 em outra linha, mais 3 displays a R$ 139,90. Uma semana depois, outra nota com 5 peças a R$ 14,49.

Para a primeira versão, cada linha do cupom era um ponto no gráfico, e o preço era o preço da linha. Então o produto tinha quatro "compras" vindas de duas notas, mínimo de R$ 13,99 e máximo de R$ 139,90. No mesmo dia. De R$ 13,99 para R$ 139,90 são 900% a mais. Um chocolate que dispara 900% e volta no mesmo dia não é inflação, é bug.

Para ter certeza de como era, subi a versão de 84c9298 com essas duas notas de teste (as mesmas do teste do commit seguinte) e abri a página do produto:

![Tela do produto no Preço Vivo em 84c9298, com as duas notas de teste: o gráfico vai de R$ 0,00 a R$ 158,79, sobe de R$ 13,99 para R$ 139,90 no dia 03/09 e desce para R$ 14,49 no dia 10/09; o texto diz "mínimo R$ 13,99, máximo R$ 139,90" e a tabela tem quatro compras](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/ui-84c9298.png)

O gráfico mostra uma parede vertical no dia 3 e uma ladeira até o dia 10. A frase embaixo até acerta a variação (+3,6%, comparando a primeira e a última peça), mas o máximo de R$ 139,90 está lá, e a escala do gráfico vai até R$ 158,79 por causa dele. Quem olha a figura vê uma montanha-russa que não existiu.

## Um ponto por nota, por unidade

O conserto veio oito minutos depois do primeiro commit, no [6d6ccfa](https://github.com/juninmd/preco-vivo/commit/6d6ccfa). A mensagem descreve o problema melhor do que eu: notas reais de atacado vendem o mesmo código por peça e por display, e repetem o mesmo produto em várias linhas. Misturar isso produzia "variações falsas de +900% e pontos duplicados no gráfico".

![Cartão do commit 6d6ccfa, de 19/09/2026: compara preços por unidade e agrega um ponto por nota](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/6d6ccfa.png)

A mudança tem três partes, e todas viraram regra do projeto:

1. **Um ponto por nota e por unidade.** As duas linhas de peça da mesma nota viram um ponto só, e os displays viram outro. O preço do ponto é a média ponderada pela quantidade: `SUM(qty * unit_price_cents) / SUM(qty)`. Se eu comprei 2 a R$ 10,00 e 1 a R$ 13,00 na mesma nota, o ponto é R$ 11,00, e não R$ 10,00 só porque era a primeira linha.
2. **As estatísticas seguem a unidade da compra mais recente.** Mínimo, máximo, primeiro e último preço só comparam preços na mesma unidade. Se a nota mais recente tem as duas, vale a que eu comprei em maior quantidade, e não a ordem em que as linhas foram inseridas.
3. **A tela deixa trocar de unidade.** Quando o produto aparece em mais de uma, surgem os botões `PC` e `DP`, com o aviso de que os preços só são comparados na mesma unidade. E uma compra única mostra uma mensagem em vez de um gráfico vazio.

A mesma página, agora com o código de 6d6ccfa e as mesmas duas notas:

![Tela do produto no Preço Vivo em 6d6ccfa, com as mesmas notas: aviso "Vendido em unidades diferentes. Preços só são comparados na mesma unidade", botões PC e DP, gráfico de R$ 13,99 para R$ 14,49 e "mínimo R$ 13,99, máximo R$ 14,49"](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/ui-6d6ccfa.png)

E a prova em teste: rodei o `price-lines.test.ts` que esse commit criou contra o código anterior. O teste do "+900% falso" esperava duas compras e duas unidades; recebeu quatro compras e um máximo de 13990 centavos. No código novo, os quatro testes passam.

![Saída real do bun test no preco-vivo: com o código de 84c9298 e o teste de 6d6ccfa, o teste "does not show a fake +900% variation" falha com purchases 4 e maxCents 13990; em 6d6ccfa os 4 testes passam](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/term-6d6ccfa.png)

## O café que a busca não achava

Dado de nota fiscal é sujo de jeitos que você não imagina até ver. Em novembro apareceu outro: a busca de produtos tinha "café" como exemplo no placeholder, e digitar "café" não achava `CAFE PILAO`. O `LIKE` do SQLite só ignora maiúsculas e minúsculas em ASCII e trata letra acentuada como outra letra. O commit [825bb82](https://github.com/juninmd/preco-vivo/commit/825bb82) passou a tirar os acentos do nome e da busca antes de comparar. O exemplo da própria tela não funcionava, e ninguém tinha percebido.

## 2,01 litros não é 2010 mililitros

O último capítulo é o meu favorito, porque é o mais besta. O Preço Vivo sugere juntar o mesmo produto entre mercados diferentes (`CAFE 3 COR VAC 500G` com `CAFE 3 CORAC 500 GR`), e um dos critérios é o tamanho da embalagem normalizado: `1L` vira `1000ML`, `5KG` vira `5000G`. Tamanhos diferentes nunca viram par.

O problema: `2,01 L` virava `2,01 * 1000`, e em ponto flutuante isso dá 2009,9999999999998. Logo, `LEITE INTEGRAL 2,01 L` e `LEITE INTEGRAL 2010 ML` tinham "tamanhos diferentes" e a sugestão nunca aparecia. O commit [e3cc633](https://github.com/juninmd/preco-vivo/commit/e3cc633), de 22 de novembro, contou o estrago: dos valores de 0,01 a 99,99, 145 sofrem esse desvio. O conserto foi um `Math.round`.

![Cartão do commit e3cc633, de 22/11/2026: a chave de tamanho arredonda kg e l para não divergir no ponto flutuante](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/e3cc633.png)

Rodando o teste novo no código anterior, a saída é quase poética: esperava `"2010ML"`, recebeu `"2009.9999999999998ML"`.

![Saída real do bun test no preco-vivo: em 4ad771f, com o teste de e3cc633, o teste de tamanhos decimais falha recebendo "2009.9999999999998ML"; em e3cc633 passa; e bun -e "console.log(2.01 * 1000)" imprime 2009.9999999999998](/imagens/2026-11-29-o-aumento-de-900-que-nao-existiu/term-e3cc633.png)

## O que eu levo disso

Um app de preços tem uma única promessa: o número que ele mostra é verdadeiro. Os três bugs deste post quebravam essa promessa sem erro nenhum na tela. O gráfico renderizava, a busca respondia "nada encontrado", a lista de sugestões aparecia vazia. Tudo parecia funcionar.

O que eu aprendi:

- **Antes de comparar preço, defina o que é "o mesmo".** Mesmo produto, mesma unidade, mesma nota. Preço sem unidade é só um número.
- **Agregue antes de desenhar.** Linha de cupom não é compra; nota é compra. A média ponderada pela quantidade é o preço que eu realmente paguei.
- **Teste com nota real.** O README diz que o app foi homologado contra 14 notas reais da SEFAZ-SP, de 2020 a 2026. Foi uma nota de atacarejo, e não um caso inventado, que mostrou o Kinder de 900%.
- **Dinheiro e medida não combinam com float solto.** Os preços já eram guardados em centavos inteiros. Faltava fazer o mesmo com os mililitros.

Hoje, quando o Preço Vivo me mostra uma variação, eu acredito nela. Mas só porque um dia ele me disse que um chocolate tinha subido 900%, e eu fui conferir.
