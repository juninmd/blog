---
title: "Catorze leilões, um leitor de texto"
description: "O leilao-helper nasceu para um site só, o Freitas Leiloeiro. Em 6 de dezembro ele passou a cobrir catorze sites de leilão de veículos, e a escolha foi ler cada lote pelo texto, como uma pessoa lê, em vez de escrever um parser por layout. O que isso comprou e o que ainda custa."
date: 2026-12-14
categoria: artigos
formato: decisao
repo: leilao-helper
tags: [leilao-helper, extensao, navegador, parser, fipe, leilao, typescript]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/leilao-helper
  - https://github.com/juninmd/leilao-helper/commit/5f46c1b
  - https://github.com/juninmd/leilao-helper/commit/29bbe66
  - https://github.com/juninmd/leilao-helper/commit/866bb4d
  - https://github.com/juninmd/leilao-helper/commit/1b7e6eb
  - https://github.com/juninmd/leilao-helper/blob/main/src/sites.ts
  - https://github.com/juninmd/leilao-helper/blob/main/src/vehicle_text.ts
  - https://github.com/juninmd/leilao-helper/blob/main/src/page_parse.ts
  - https://github.com/juninmd/leilao-helper/blob/main/e2e/fixtures.ts
  - https://github.com/juninmd/leilao-helper/blob/main/README.md
---

O leilao-helper é uma extensão de navegador (Chrome, Brave, Edge e Firefox) que coloca um card ao lado de cada lote de leilão de veículo com a Tabela FIPE, o custo total, o lucro estimado e o lance máximo que ainda não dá prejuízo. Você abre a página do leilão como sempre e a conta aparece pronta.

Durante quase nove meses ela funcionou num site só: o Freitas Leiloeiro. Em 6 de dezembro passou a cobrir catorze. Este texto é sobre a escolha que tornou isso possível em um commit, e sobre a conta que essa escolha deixou em aberto.

## Um site, números fixos

O primeiro dia do repositório foi 17 de março, com onze commits seguidos. Um deles diz tudo sobre como a extensão pensava o mundo naquela época: "Update profit calculation with official Freitas Leiloeiro fees". As taxas eram constantes no código: comissão de `bid * 0.05`, despesa administrativa de 1900 reais, 40 reais de ATPV. O leilão era um só, então as taxas eram as dele.

![Commit 5f46c1b do leilao-helper, de 17/03/2026: "Update profit calculation with official Freitas Leiloeiro fees", que fixa no código a comissão de 5%, a despesa administrativa de R$ 1.900 e a taxa de ATPV de R$ 40](/imagens/2026-12-14-catorze-leiloes-um-leitor-de-texto/5f46c1b.png)

Isso funcionou mais ou menos. Em outubro, quando voltei ao projeto, o commit `29bbe66` tinha uma lista de consertos que hoje dá até vontade de rir: a consulta à FIPE não batia com a resposta real da BrasilAPI (os modelos vêm como `modelo`, não `nome`), havia um laço de renderização que a própria extensão disparava, e o padrão da comissão estava em 500% em algum ponto do caminho. Nada disso tinha a ver com o site. Mas o site já tinha virado um detalhe importante: o card dependia das classes do Freitas, como `.cardLote` e `#hdMaiorLance`, para achar o lote e o lance.

![A lista de lotes do Freitas Leiloeiro com o card da extensão ao lado de cada lote, print commitado no README do leilao-helper](/imagens/2026-12-14-catorze-leiloes-um-leitor-de-texto/tela-freitas-lista.png)

## O nome do carro já era o problema difícil

No mesmo 23 de outubro veio o commit que, olhando para trás, preparou o terreno. O Freitas imprime o nome do Detran: cortado em uns 20 caracteres, sem vogais, com tokens grudados (`HB20S 10M EVOLUTI`, `CRETA1TF`, `KGOO`). A mensagem do `866bb4d` dá o tamanho do buraco: só 57% das descrições reais de lote achavam um modelo na FIPE. Com tabelas de de-para (marcas, sinônimos, reescritas por marca) e um casador tolerante, o mesmo conjunto de 501 descrições únicas foi para 98% com candidato. Quando o casamento é só pela família do modelo ou pelo ano vizinho, o card mostra um selo de "aproximado".

![Commit 866bb4d do leilao-helper, de 23/10/2026: "feat: de-para tables and tolerant matcher for auction vehicle names", que leva de 57% para 98% as descrições reais de lote com um modelo FIPE candidato](/imagens/2026-12-14-catorze-leiloes-um-leitor-de-texto/866bb4d.png)

Esse commit mudou onde estava a inteligência da extensão. Antes, saber onde ficava o lote na página era metade do trabalho. Depois dele, o trabalho de verdade era entender uma linha de texto ruim. E entender texto ruim não depende de qual site imprimiu.

## A escolha: achar o lote pelo que ele diz

Quando chegou a hora de ir além do Freitas, havia dois caminhos. Um era fazer um parser por site: abrir o HTML de cada leiloeiro, mapear as classes de card, título, lance e taxas, e escrever uma função para cada um. Treze funções novas, cada uma presa ao layout de alguém que não sabe que a extensão existe.

O outro era o que o `1b7e6eb` fez: tratar o texto como fonte principal e o HTML como dica. A mensagem resume em uma linha: "lots found by their free-text titles on any layout".

![Commit 1b7e6eb do leilao-helper, de 06/12/2026: "feat: support the main Brazilian auction sites, per-site fees and richer GitHub updates", com perfis para treze sites novos e parsers de texto livre para título, lance e taxas](/imagens/2026-12-14-catorze-leiloes-um-leitor-de-texto/1b7e6eb.png)

Na prática, são três peças. O `sites.ts` tem um perfil por site, mas o perfil é curto: domínios, um regex para reconhecer a URL de um lote e listas de seletores "mais específico primeiro". Tudo que o perfil não acerta cai em seletores genéricos (`article`, `[class*="card"]`, `h1` a `h5`, qualquer coisa com "lance" ou "valor" no nome da classe). O perfil do Copart tem `data-uname`; o da Sato só tem `[class*="lote"]`, `[class*="card"]` e cabeçalhos.

A segunda peça, o `vehicle_text.ts`, decide se um pedaço de texto é um veículo. Primeiro tenta o formato do Detran (`FIAT/UNO MILLE, 08/09`), que era o do Freitas. Se não for, procura uma marca entre os cinco primeiros tokens, pulando ruído como "Lote", "Moto" ou "I/" de importado, e depois um ano em qualquer um dos jeitos que os leiloeiros escrevem: `2012/2013`, `12/13`, `Ano/Modelo: 2013` ou um ano sozinho. Uma data como `12/05/2026` não passa, porque `05` não é `12` nem `13`. Título longo demais (mais de 250 caracteres) é descartado de cara: isso é parágrafo, não nome de carro.

A terceira, o `page_parse.ts`, faz o mesmo para dinheiro. A comissão do Freitas vem como "5% referente à comissão do leiloeiro"; em outros sites, "Comissão do leiloeiro: 5%". A despesa administrativa pode ser "taxa administrativa de R$ 1.200,00" ou só "DSAL R$ 900,00". O lance procura primeiro rótulos de lance atual ("Maior lance", "Lance atual", "Arrematado por"), depois os de abertura, e ignora qualquer valor que esteja perto de "incremento", "comissão" ou "FIPE". Os textos mais curtos são testados antes, para que uma caixinha "Maior lance R$ X" ganhe de um card inteiro que também lista taxas.

Rodei essas duas funções do commit com alguns títulos e taxas escritos de jeitos diferentes para ver a saída de verdade:

![Terminal com a saída de parseVehicle e parsePageFees do commit 1b7e6eb: "FIAT/UNO MILLE WAY ECON, 12/13", "Fiat Uno Mille 1.0 2012/2013", "VW - Gol 1.0 12/13" e "CHEVROLET ONIX LT - ANO 2019" viram marca, modelo e ano; "Leilão de 12/05/2026 às 10h" vira null; as três formas de taxa viram commissionRate 0.05 ou adminFee 900](/imagens/2026-12-14-catorze-leiloes-um-leitor-de-texto/term-1b7e6eb.png)

O que eu ganhei com isso: as taxas fixas de março sumiram do caminho principal. O que estiver escrito no lote tem prioridade, e o popup ganhou taxas por site para quando o lote não diz nada. Também ganhei uma aba Sites para desligar um leiloeiro inteiro se ele começar a mostrar card onde não deve.

## O que essa escolha ainda me cobra

A parte que eu não posso esconder está no próprio README: os perfis dos sites novos "foram escritos sem acesso ao HTML real de todos eles". O Freitas tem o parser mais maduro, homologado em lotes reais. Os outros treze sites confiam no texto porque não havia como confiar em mais nada.

Os testes refletem isso. O `fixtures.ts` ganhou uma página de resultados genérica, e o comentário dela é direto: os formatos são genéricos de propósito, porque a extensão precisa achar o lote pelo texto, seja qual for o nome que o site dá ao card. É uma escolha honesta para testar a ideia. Mas é uma página que eu inventei, com um `<h3 class="nome">` e um "Lance atual" em negrito, e não o Copart de verdade.

![Página de teste do leilao-helper intitulada "Resultados da busca (fixture)", com dois lotes genéricos (Fiat Uno Mille Economy 1.0 2008/2009 e Volkswagen Gol 1.0 City 2012/2013) e o card da extensão em cada um, com nota 100 e lucro de R$ 10.594 no primeiro e nota 15 com prejuízo de R$ 4.756 no segundo](/imagens/2026-12-14-catorze-leiloes-um-leitor-de-texto/tela-outros-sites-lista.png)

O print acima é esse fixture, e eu prefiro mostrá-lo assim, com "(fixture)" no título, do que fingir que é um leilão real. Ele prova que o card aparece numa página que não tem nenhuma classe do Freitas. Não prova que o Superbid escreve o lance do jeito que o `page_parse.ts` espera.

Ler pelo texto troca um tipo de falha por outro. Um parser por site quebra de forma barulhenta: o site muda uma classe e o card some. O leitor de texto quebra de forma mais quieta. Se um site escrever o valor do incremento antes do lance atual sem nenhum rótulo, ou colocar o ano num campo separado que eu não leio, o card pode aparecer com um número errado. Por isso o README pede, no fim da seção de sites, que quem achar um lote lido errado abra uma issue com o link. É o único jeito de ter o HTML real que faltou.

Também tem um limite que o código assume por escrito: a marca precisa aparecer perto do começo do título. Um "Honda" no meio de uma frase não conta como marca, e isso evita card em parágrafo de edital. Um site que comece o título com o número do processo judicial antes da marca vai precisar de ajuste.

Mesmo assim, eu faria a mesma escolha. Treze parsers escritos às cegas seriam treze apostas sobre o HTML de outra pessoa. O leitor de texto é uma aposta só: a de que leiloeiro escreve "Lance atual", "Comissão do leiloeiro" e "2012/2013" para gente ler, e gente lê do mesmo jeito em qualquer site. O dia em que um desses sites provar o contrário, o perfil dele tem um lugar para receber seletores melhores, e o resto continua funcionando.

A Caixa, aliás, ficou de fora da lista. O portal dela vende imóveis; os veículos da Caixa vão a leilão por leiloeiros, vários deles entre os catorze.
