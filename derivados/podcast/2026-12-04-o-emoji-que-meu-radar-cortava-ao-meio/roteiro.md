# O emoji que meu radar cortava ao meio (podcast)

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

**Duração estimada:** 5 minutos.

## Abertura (30s)

O Rolê Radar é o meu radar de shows, teatro e cinema em Franca e Ribeirão Preto. Ele vive de raspar texto de bilheteria e de notícia. E numa madrugada de dezembro ele ganhou dois consertos de uma linha que contam a mesma história: texto não é uma fila simples de letras.

## Bloco 1: o corte de 2000 (2min)

O radar guarda o corpo das matérias com um teto de 2000 caracteres, e cortava com `slice`. Só que, em JavaScript, `slice` conta unidades UTF-16, não letras. Um emoji como o violão ocupa duas. Se o corte cai no meio, sobra meio emoji, que em UTF-8 vira aquele losango com interrogação. O conserto foi cortar com `Array.from`, que anda por code point. Mas tem emoji feito de vários pedaços colados, como a família. Esse ainda quebra. Quem conta o que a gente enxerga é o `Intl.Segmenter`. E relendo o código eu achei outro corte, de 900, no prompt da curadoria, ainda do jeito antigo.

## Bloco 2: o escape que sumia (1min30)

A fonte da Minha Entrada tinha um decodificador caseiro de HTML. Ele trocava `&amp;` primeiro e as aspas depois. Resultado: um texto escapado uma vez era desescapado duas. A saída até parecia mais bonita, mas não era o que a página dizia. O conserto foi mover o `&amp;` para o fim.

## Fechamento (1min)

Na mesma madrugada entraram mais dois consertos: o bot do Telegram passou a esperar 5 segundos depois de erro, e um evento de Curitiba parou de aparecer no radar de Franca. O que eu levo: cortar texto é escolher uma unidade, escape tem ordem, e texto bonito não prova nada.

## Notas de produção

- Trilha: lo-fi discreto; pausa curta depois de "meio emoji não é nada".
- Sem convidados.
- Fontes para a descrição: https://github.com/juninmd/role-radar/commit/45add8d, https://github.com/juninmd/role-radar/commit/738722f, https://github.com/juninmd/role-radar/commit/cb3258f, https://github.com/juninmd/role-radar/commit/9d125f1
