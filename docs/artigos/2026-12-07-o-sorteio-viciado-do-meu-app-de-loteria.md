---
title: "O sorteio viciado do meu app de loteria"
description: "O Lotofácil Facilitador existe para provar que nenhuma estratégia bate o acaso. Só que o acaso dele era viciado: três lugares do código embaralhavam com sort(() => Math.random() - 0.5), e uma das features da Random Forest era escolhida 21% menos que as outras."
date: 2026-12-07
categoria: artigos
formato: bug
tags: [lotofacil-facilitador, javascript, aleatoriedade, fisher-yates, backtest, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/lotofacil-facilitador
  - https://github.com/juninmd/lotofacil-facilitador/commit/a59afd2
  - https://github.com/juninmd/lotofacil-facilitador/commit/298e492
  - https://github.com/juninmd/lotofacil-facilitador/commit/eceebe2
  - https://github.com/juninmd/lotofacil-facilitador/commit/4d389fd
  - https://github.com/juninmd/lotofacil-facilitador/blob/master/src/utils/mc/rng.ts
  - https://github.com/juninmd/lotofacil-facilitador/blob/master/src/utils/mc/sampleK.test.ts
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://v8.dev/blog/array-sort
  - https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle
derivados:
  podcast:
    status: roteiro
    roteiro: derivados/podcast/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/roteiro.md
  video:
    status: roteiro
    roteiro: derivados/video/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/roteiro.md
---

O [Lotofácil Facilitador](https://github.com/juninmd/lotofacil-facilitador) é um app web que gera e analisa jogos da Lotofácil. Tem 14 estratégias no gerador (heurísticas, Markov, rede neural, algoritmo genético, Random Forest), uma aba de Monte Carlo, estatísticas e um backtest com o histórico inteiro da Caixa. E tem, logo no README, uma seção chamada "A verdade matemática (leia antes de apostar)", que diz o contrário do que um app de loteria costuma dizer: nenhuma dessas estratégias prevê nada.

![Aba Gerador do Lotofácil Facilitador, print commitado no próprio repositório em docs/screenshots/depois-gerador.png](/imagens/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/gerador.png)

*Esse print é o que está no repositório (`docs/screenshots/depois-gerador.png`).*

A frase que sustenta o projeto é esta: todas as estratégias, "e até a aposta aleatória", empatam na esperança de 9,0 acertos ao marcar 15 dezenas. A aposta aleatória é a régua. Se uma estratégia não bate o sorteio puro, ela é enfeite.

Pois bem. Em 22 de novembro eu descobri que a minha régua estava torta.

## Três lugares, o mesmo truque

O truque é aquele que todo mundo que já programou em JavaScript viu no Stack Overflow alguma vez:

```ts
const embaralhado = lista.sort(() => Math.random() - 0.5);
```

Uma linha, sem dependência, parece funcionar. Você roda duas vezes e a ordem muda. Pronto, embaralhou.

No meu app ele aparecia em três lugares, chegando em momentos bem diferentes.

O primeiro foi a Random Forest, no commit [a59afd2](https://github.com/juninmd/lotofacil-facilitador/commit/a59afd2), de 28 de janeiro. Random Forest funciona assim: cada árvore, em cada nó, olha só um subconjunto aleatório das features e escolhe a melhor divisão entre elas. É essa aleatoriedade que faz as árvores serem diferentes umas das outras. Na época eram 5 features; depois viraram 7, e a linha ficou assim:

```ts
const featureIndices = [0, 1, 2, 3, 4, 5, 6].sort(() => 0.5 - Math.random()).slice(0, 3);
```

![Cartão do commit a59afd2, de 28 de janeiro de 2026, no lotofacil-facilitador: "feat: add Random Forest algorithm and improve simulation performance", onde nasceu o sorteio das features com sort e Math.random](/imagens/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/a59afd2.png)

O segundo veio em 19 de julho, no commit [298e492](https://github.com/juninmd/lotofacil-facilitador/commit/298e492), o do backtest walk-forward com os 3.738 concursos. Esse backtest treina só com os concursos anteriores a cada alvo, sem olhar o futuro, e compara três linhas: a estratégia dinâmica, uma estática e uma linha de base aleatória. A aleatória era:

```ts
const rand = Array.from({ length: 25 }, (_, k) => k + 1)
  .sort(() => rnd() - 0.5)
  .slice(0, quantity);
```

![Cartão do commit 298e492, de 19 de julho de 2026, no lotofacil-facilitador: "feat: mineracao de padroes + backtest walk-forward + historico completo (3738 concursos) (#56)", que trouxe a linha de base aleatória do backtest](/imagens/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/298e492.png)

O terceiro chegou em 30 de setembro, no laboratório de fórmulas ([eceebe2](https://github.com/juninmd/lotofacil-facilitador/commit/eceebe2)): o método de portfólio "Sorteio dentro de pool de 18" escolhia as 18 dezenas do pool com o mesmo `sort(() => r() - 0.5)`.

O detalhe que mais me incomoda: no mesmo arquivo `rng.ts`, desde antes, existia a função `randomMask`, que sorteia 15 de 25 dezenas com Fisher-Yates do jeito certo. O app sabia embaralhar. Só não usava esse jeito em todo lugar.

## Por que a linha mente

O `sort` espera um comparador consistente: se `a` vem antes de `b` agora, tem que vir antes de `b` daqui a pouco também. A documentação do `Array.prototype.sort` na MDN lista as regras de um comparador "bem formado" (uma delas: o mesmo par sempre dá o mesmo resultado) e diz que, quando ele não cumpre essas regras, o comportamento do programa não é bem definido. Um comparador que joga moeda a cada chamada quebra essa promessa, e o algoritmo não tem nenhum compromisso de distribuir os resultados por igual.

No V8, que roda o Chrome e o Node, o sort é TimSort desde 2018 (o time do V8 contou a troca no post "Getting things sorted in V8"). Para listas curtas como a minha, de 7 ou 25 itens, ele faz inserção binária. A quantidade de comparações que cada elemento enfrenta depende da posição em que ele começa, então a moeda não pesa igual para todo mundo. Alguns itens tendem a ficar onde estavam, outros tendem a se mexer.

E tem um argumento que nem depende do motor. Com 7 itens existem 5.040 ordens possíveis. Cada resultado de um sort com moeda honesta tem probabilidade que é soma de frações do tipo 1/2, 1/4, 1/8... Nenhuma soma finita disso dá exatamente 1/5.040, porque 5.040 tem fatores 3, 5 e 7. Ou seja: não importa o motor, nunca vai ser exatamente uniforme. A pergunta é só o tamanho do erro.

## O tamanho do erro

O commit da correção, [4d389fd](https://github.com/juninmd/lotofacil-facilitador/commit/4d389fd), traz a medição na própria mensagem: em 200 mil sorteios do subconjunto de features da Random Forest, a feature 0 saiu 19% acima do esperado e a feature 4, 21% abaixo.

Para este post eu refiz a conta com um script pequeno que importa o `sampleK` do próprio repositório naquele commit e repete, ao lado dele, a linha antiga exatamente como estava:

![Terminal rodando um script de medição no lotofacil-facilitador no commit 4d389fd: com sort e Math.random, a feature 0 sai 18,9% acima do esperado e a feature 4 sai 21% abaixo; com sampleK, todas ficam dentro de 0,5%. Na linha de base do backtest, a dezena 2 sai 22,4% acima com o sort e no máximo 0,3% de desvio com sampleK](/imagens/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/term-4d389fd.png)

Os números batem com os do commit. E dá para ver que não é ruído: com `sampleK`, rodando a mesma quantidade de sorteios, nenhuma feature passa de meio por cento de desvio.

Agora, o que são essas features? Abrindo o `extractFeatures`, a feature 0 é a frequência da dezena nos últimos 10 concursos. A feature 4 é "faltando no ciclo", aquela ideia de que a dezena que ainda não saiu no ciclo atual "está para sair". Então a minha floresta tinha uma opinião que eu nunca escrevi: olhava para dezena quente com 19% mais vontade e para dezena atrasada no ciclo com 21% menos. Ninguém decidiu isso. Foi o TimSort.

Na linha de base do backtest (aqui medida com o `mulberry32` semeado do próprio `rng.ts`; o backtest usa outro gerador semeado, mas o problema é do `sort`, não do gerador), a dezena 2 entrava na "aposta aleatória" 22% mais vezes que o esperado. A aposta aleatória, na prática, era uma estratégia levemente apaixonada por dezenas baixas.

## O conserto: Fisher-Yates parcial

A troca foi pequena. Uma função nova em `rng.ts`:

```ts
export const sampleK = <T,>(items: readonly T[], k: number, rng: Rng): T[] => {
  const pool = [...items];
  const m = Math.min(k, pool.length);
  for (let i = 0; i < m; i++) {
    const j = i + Math.floor(rng() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, m);
};
```

É o Fisher-Yates, só que parando depois de `k` trocas, porque eu nunca preciso da lista inteira embaralhada, só dos primeiros itens. Em cada passo, o item da posição `i` é escolhido entre todos que ainda sobraram, com chance igual para cada um. Isso dá exatamente a mesma probabilidade para qualquer subconjunto, sem depender de como o motor ordena nada. Ela recebe o gerador por parâmetro, então o backtest continua reproduzível com o `mulberry32` semeado, e não altera a lista de entrada.

![Cartão do commit 4d389fd, de 22 de novembro de 2026, no lotofacil-facilitador: "fix(rng): replace biased comparator shuffles with a uniform sampleK (#89)", que troca os três sort com Math.random por um Fisher-Yates parcial](/imagens/2026-12-07-o-sorteio-viciado-do-meu-app-de-loteria/4d389fd.png)

Os três lugares passaram a chamar `sampleK`. E veio junto o `sampleK.test.ts`, que eu acho a parte mais importante: além de checar que os itens são distintos e que a entrada não muda, ele roda 100 mil sorteios de 3 entre 7 e exige que cada elemento apareça com frequência `k/n`, dentro de 2%. Com o `sort` antigo esse teste falharia por uma margem de dez vezes a tolerância.

## O que eu levo disso

A conclusão do README sobreviveu, e por um motivo que vale entender: na Lotofácil, qualquer conjunto fixo de 15 dezenas tem a mesma esperança de acertos, porque o sorteio é uniforme. Uma linha de base que prefere dezenas baixas continua empatando na média. O viés não mudava a resposta principal.

Mas ele mudava o que a linha de base era. Eu dizia "aleatória" e ela não era. Num projeto cujo argumento inteiro é "compare com o acaso", o acaso precisa ser acaso de verdade, não "acaso conforme o algoritmo de ordenação do motor".

Três coisas ficaram para mim:

1. **"Parece aleatório" não é teste.** Rodar duas vezes e ver a ordem mudar só prova que muda. Uniformidade se mede com contagem, e um teste de frequência com tolerância é barato de escrever.
2. **Se o projeto já tem a ferramenta certa, use em todo lugar.** O `randomMask` estava no mesmo arquivo, com o Fisher-Yates certinho. Três vezes eu preferi a linha curta do Stack Overflow.
3. **Viés de implementação vira opinião do modelo.** Na Random Forest, ninguém escolheu dar menos peso para "faltando no ciclo". Foi um efeito colateral de um comparador. Quando um modelo parece ter uma preferência, vale perguntar se ela veio dos dados ou do código.

A linha `sort(() => Math.random() - 0.5)` ficou dez meses no app. Hoje ela não aparece em nenhum código do app. Sobrou uma cópia num benchmark de teste (`optimized.bench.test.ts`), que fica para a próxima faxina. E o `sampleK` tem agora um teste que mede frequência, o tipo de teste que teria pegado isso lá em janeiro.
