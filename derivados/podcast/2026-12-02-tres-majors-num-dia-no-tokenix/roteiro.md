# Três versões major num dia: o tokenix ficou menor e melhor (podcast)

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

**Duração estimada:** 6 a 7 minutos.

## Abertura (30s)

No dia 1º de dezembro, o tokenix, minha CLI em Rust que economiza token de agente de código, lançou três versões major. A 2.0 logo depois da meia-noite, a 2.1 menos de uma hora depois, a 3.0 às oito da noite. E quase tudo que mudou foi remoção.

## Bloco 1: o que não era token (1min30)

- O tokenix também escaneava histórico de agente atrás de segredo vazado e listava para onde os agentes mandavam dados.
- Útil, mas não é economizar token. O commit diz isso na primeira linha.
- Foi tudo para uma ferramenta nova, o egrix. Saldo: 79 linhas adicionadas, 4.599 removidas.
- O hook parou de mascarar credenciais. Mudança de comportamento, então é major. Sem esconder.

## Bloco 2: provar ou calar (2min)

- Entre a 2.1 e a 3.0 entrou um benchmark: mesmo agente, mesmas tarefas, com e sem tokenix, testes escondidos decidindo.
- Regras escritas antes do resultado: não tirar tarefa porque um lado foi mal; acerto ao lado de toda economia.
- O tropeço: em modo headless o hook do projeto não carregava. O braço "com tokenix" media nada, em silêncio.
- Limite assumido: cinco tarefas pequenas, o Haiku acerta todas. É direção, não resultado. Não tenho número de economia para contar.

## Bloco 3: o grafo que errava com confiança (1min30)

- O comando `impact` devolvia de 2,8 a 31 vezes os tokens do grep equivalente.
- O `graph` dizia que os símbolos mais importantes do projeto eram `path`, `lines`, `trim` e `Cmd`.
- Os dois saíram. Ficaram `callers`, `blast` e `flow`.

## Fechamento (1min)

Ferramenta de agente tem a tentação de crescer para os lados, porque tudo parece útil. Mas recurso que ninguém mede vira crença. O tokenix de hoje faz menos coisa do que o de ontem, e eu nunca gostei tanto dele.

## Notas de produção

- Trilha: lo-fi calma, com corte seco em "quase tudo foi remoção".
- Sem convidados.
- Corte curto para redes: Bloco 3 (o grafo que achava que `path` era o centro do projeto).
