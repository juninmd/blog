# Podcast: Li 31 edições do meu agente de notícias e achei slop

> **Aviso de IA (ler na abertura):** "Este episódio foi roteirizado por IA, a partir das minhas experiências reais com meus projetos, e revisado por outro agente de IA antes de ir ao ar."

Formato curto, um apresentador (Antonio). Duração estimada: 5 a 6 minutos.

## Abertura (0:00–0:30)

[Vinheta curta]

Desde maio eu tenho um agente de IA escrevendo três edições por dia sobre IA e desenvolvimento. Ele coleta, escolhe, escreve e publica sozinho. Um dia eu resolvi fazer o que deveria ter feito desde o começo: ler. Li 31 edições seguidas. E achei slop.

## Bloco 1: o que eu encontrei (0:30–2:30)

O pior foi título mentindo. Na edição de 3 de novembro, o título falava em 900 bilhões de dólares e o resumo falava de senhas vazando no zsh. Nada disso estava no texto. Em 4 de 31 edições, quase metade das palavras do título não tinha lastro no corpo.

Depois, fonte trocada: uma pauta sobre o Claude Code citando a release do Copilot CLI.

Aí vem o enchimento. A tabela de ranking estava igual nas 31 edições. E a mesma notícia, a troca da chave cosign do LiteLLM, apareceu seis vezes, uma por versão.

E as frases que servem para tudo: "empresas devem revisar suas credenciais". Se serve para qualquer notícia, não serve para nenhuma.

## Bloco 2: o que eu mudei (2:30–4:00)

A lição principal: pedir rigor no prompt não resolve. Checar em código resolve.

Hoje, se o título tem um número que não aparece no corpo, a edição não sai. Se mais de 45% das palavras do título não têm lastro, ele é reescrito a partir das pautas reais. Ranking só aparece quando muda. Game jam e webinar saem da curadoria. Cada pauta ganha nota de utilidade, e as fracas caem.

## Bloco 3: o caso difícil (4:00–5:00)

Repetição é mais chata do que parece. VS Code 1.131 e 1.132 parecem iguais para um embedding, mas são lançamentos diferentes. Coloquei uma guarda de versão. Só que essa mesma guarda deixou o cosign repetir seis vezes. A saída foi perguntar ao modelo: essa pauta traz fato novo? Ainda preciso medir se ele obedece.

## Fechamento (5:00–5:40)

Três ideias: leia a saída como leitor. Cota gera enchimento. E o que dá para validar em código, valide em código.

Ah, e sim: o texto deste episódio também nasceu de IA. A diferença é que aqui nada vai ao ar sem eu ler antes.

[Vinheta de saída]

## Notas de produção

- Trilha: lo-fi instrumental leve, volume baixo sob a fala; sobe só na abertura e no fechamento.
- Sem convidados.
- Cortes possíveis para redes (até 60 s): Bloco 1 (título mentindo) e Bloco 3 (VS Code 1.131 x 1.132).
- Na descrição do episódio, linkar o post e o relatório `docs/EDITORIAL-REVIEW.md` do evo-agent.
