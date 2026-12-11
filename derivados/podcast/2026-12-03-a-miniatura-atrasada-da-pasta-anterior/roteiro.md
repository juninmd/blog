# A miniatura atrasada que liberava a vaga da pasta nova (podcast)

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

**Duração estimada:** 5 a 6 minutos.

## Abertura (30s)

O Vislo é o meu visualizador de imagens para Windows. Em novembro ele ganhou uma galeria, e a galeria ganhou uma fila que prometia no máximo 8 miniaturas carregando ao mesmo tempo. Três dias depois, descobri que ela deixava passar a nona.

## Bloco 1: por que a fila existe (1min30)

- A galeria usava `loading="lazy"`. O WebView pedia toda célula perto da tela de uma vez.
- O backend atende o mais novo primeiro e descarta o mais antigo acima de 256. Quem era descartado? As células que estavam na tela.
- A fila de 8 resolveu: numa tela grande, de 293 células vazias em 312 para zero.

## Bloco 2: o furo (1min30)

- Cada pedido era identificado pelo índice da célula. Trocar de pasta limpa a fila, mas não cancela o que já foi pedido.
- A resposta atrasada da célula 0 da pasta antiga liberava a vaga da célula 0 da pasta nova.
- O contador dizia que estava tudo dentro do limite. Estava mentindo.

## Bloco 3: o teste que desviava do bug (1min)

- Já existia teste para "done depois do clear". Usava as chaves 7 e 9. Nunca reusava a mesma.
- O teste novo reusa o 0. Contra o código antigo, falha mostrando três pedidos começados com o contador em dois.

## Bloco 4: o conserto e a lição (1min)

- A fila guarda a geração de cada pedido. Resposta de geração velha não libera nada.
- Chave não é identidade. Limpar não é cancelar. E teste de borda tem que reusar as chaves de propósito.

## Fechamento (20s)

Trinta linhas de diff. O difícil foi desconfiar de um contador que dizia "2".

## Notas de produção

- Trilha: lo-fi discreto; corte seco no "estava mentindo" do bloco 2.
- Sem convidados.
- Fontes para a descrição: https://github.com/juninmd/vislo/commit/4cf58c9, https://github.com/juninmd/vislo/commit/3299409, https://github.com/juninmd/vislo/blob/main/BENCHMARK.md
