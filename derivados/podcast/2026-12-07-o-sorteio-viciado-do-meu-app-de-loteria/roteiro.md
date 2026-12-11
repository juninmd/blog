# O sorteio viciado do meu app de loteria (podcast)

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

**Duração estimada:** 5 minutos.

## Abertura (30s)

O Lotofácil Facilitador é um app de loteria que diz, no próprio README, que nenhuma estratégia prevê o sorteio. A régua dele é a aposta aleatória: se uma estratégia não bate o acaso, é enfeite. Em 22 de novembro eu descobri que o acaso do app era viciado.

## Bloco 1: o truque de uma linha (1min30)

Três lugares do código embaralhavam com `sort` e um comparador que joga moeda: a Random Forest, desde janeiro, a linha de base aleatória do backtest, desde julho, e um método de portfólio, desde setembro. E no mesmo arquivo já existia um Fisher-Yates certinho, que o app usava para sortear dezenas. Só não usava em todo lugar.

## Bloco 2: por que mente (1min30)

O `sort` espera um comparador consistente; a MDN diz que, sem isso, o comportamento não é bem definido. No V8, com listas curtas, a moeda não pesa igual para todo mundo. E tem um argumento que nem depende do motor: com 7 itens são 5.040 ordens, e somando metades, quartos e oitavos nunca se chega exatamente em um sobre 5.040. Na medição, em 200 mil sorteios, a feature de frequência recente saía 19% mais e a de "faltando no ciclo" 21% menos. Na aposta aleatória do backtest, a dezena 2 entrava 22% mais vezes.

## Bloco 3: o conserto (1min)

Uma função `sampleK`: Fisher-Yates parcial, que para depois de k trocas e recebe o gerador por parâmetro, para o backtest seguir reproduzível. E um teste que conta: 100 mil sorteios de 3 entre 7, cada item tem que aparecer na proporção certa, dentro de 2%.

## Fechamento (30s)

A conclusão do README sobreviveu, porque na Lotofácil qualquer conjunto fixo de 15 dezenas tem a mesma média. Mas a "aleatória" não era aleatória. O que eu levo: parecer aleatório não é teste, use a ferramenta certa que o projeto já tem, e quando um modelo parece ter uma opinião, pergunte se ela veio dos dados ou do código.

## Notas de produção

- Trilha: lo-fi discreto; som de globo de bingo girando na abertura; pausa curta depois de "o acaso do app era viciado".
- Sem convidados.
- Fontes para a descrição: https://github.com/juninmd/lotofacil-facilitador/commit/4d389fd, https://github.com/juninmd/lotofacil-facilitador/commit/a59afd2, https://github.com/juninmd/lotofacil-facilitador/commit/298e492, https://github.com/juninmd/lotofacil-facilitador/commit/eceebe2, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort, https://v8.dev/blog/array-sort
