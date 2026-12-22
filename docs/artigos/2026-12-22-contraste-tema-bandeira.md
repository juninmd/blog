---
title: "Amarelo no verde dá 2,72: medindo o contraste de um tema do VS Code"
description: "Passo a passo para medir se dá para ler um tema do VS Code, usando o Patriota e as cores da bandeira como cobaia: a conta em Python, os pares que importam, o alfa que engana e o que só aparece abrindo o editor."
date: 2026-12-22
categoria: artigos
formato: tutorial
repo: patriota-vscode-theme
tags: [patriota-vscode-theme, vscode, acessibilidade, contraste, python, tutorial]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/patriota-vscode-theme
  - https://github.com/juninmd/patriota-vscode-theme/commit/def4028
  - https://github.com/juninmd/patriota-vscode-theme/commit/084b1c7
  - https://github.com/juninmd/patriota-vscode-theme/blob/master/scripts/validate_theme.py
  - https://github.com/juninmd/patriota-vscode-theme/blob/master/tests/test_workbench_contrast.py
  - https://www.w3.org/TR/WCAG21/#contrast-minimum
  - https://code.visualstudio.com/api/references/theme-color
capa: /imagens/2026-12-22-contraste-tema-bandeira/paleta-antes-e-depois.png
---

O [Patriota](https://github.com/juninmd/patriota-vscode-theme) é o meu tema de VS Code com as cores da bandeira. Ele tem uma bandeirinha de pernas que anda pelo painel e grita “GOOOOL!” quando uma tarefa termina. Tem também um problema de nascença: a bandeira foi feita para ser vista de longe, num mastro, e eu quis escrever texto de 13 pixels com ela.

Este é o roteiro que serve para qualquer tema, o seu inclusive: a conta, a lista de pares, o cuidado com transparência e a conferência no editor. Precisa só de Python, sem instalar pacote. Os números saíram do repositório, no commit `5e7e11f` e em dois momentos anteriores.

## Antes do código, a bandeira

A medida é a razão de contraste da WCAG: vai de 1 (cores iguais) a 21 (preto no branco), e o nível AA pede pelo menos 4,5 para texto de tamanho normal. As quatro cores da bandeira formam seis pares:

| Par | Contraste | Passa em 4,5? |
|---|---|---|
| azul `#002776` e branco | 13,53 | sim |
| azul `#002776` e amarelo `#ffdf00` | 10,19 | sim |
| verde `#009c3b` e azul | 3,75 | não |
| verde `#009c3b` e branco | 3,61 | não |
| verde `#009c3b` e amarelo | 2,72 | não |
| amarelo e branco | 1,33 | não |

Só o azul segura texto. O verde, que é a cor mais reconhecível do conjunto, reprova com todas as outras. E é ele que dá vontade de usar no item selecionado, no botão, na barra de status. Se o seu tema nasce de uma marca ou de um time de futebol, faça essa tabela primeiro: ela já diz quais cores são fundo e quais são só enfeite.

## A conta, com a transparência dentro

Salve como `contraste.py`:

```python
import json, sys

def rgba(h):
    h = h.lstrip("#")
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h)
    h = h.ljust(8, "f")
    return [int(h[i:i + 2], 16) for i in (0, 2, 4, 6)]

def pinta(cor, base):
    """Achata uma cor com alfa sobre um fundo opaco."""
    *rgb, a = rgba(cor)
    fundo = rgba(base)
    return "#" + "".join(f"{round(c * a / 255 + b * (1 - a / 255)):02x}" for c, b in zip(rgb, fundo))

def luz(cor):
    canais = [c / 255 for c in rgba(cor)[:3]]
    r, g, b = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in canais]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contraste(a, b):
    clara, escura = sorted((luz(a), luz(b)), reverse=True)
    return (clara + 0.05) / (escura + 0.05)

# texto, fundo, o que está embaixo do fundo
PARES = [
    ("list.activeSelectionForeground", "list.activeSelectionBackground", "sideBar.background"),
    ("list.inactiveSelectionForeground", "list.inactiveSelectionBackground", "sideBar.background"),
    ("list.hoverForeground", "list.hoverBackground", "sideBar.background"),
    ("button.foreground", "button.background", "sideBar.background"),
    ("statusBar.foreground", "statusBar.background", "editor.background"),
    ("titleBar.activeForeground", "titleBar.activeBackground", "editor.background"),
    ("sideBarSectionHeader.foreground", "sideBarSectionHeader.background", "sideBar.background"),
    ("tab.inactiveForeground", "tab.inactiveBackground", "editorGroupHeader.tabsBackground"),
    ("editorLineNumber.foreground", "editor.background", "editor.background"),
    ("editorGhostText.foreground", "editor.background", "editor.background"),
]

if __name__ == "__main__":
    cores = json.load(open(sys.argv[1], encoding="utf-8"))["colors"]
    for texto, fundo, base in PARES:
        if not all(k in cores for k in (texto, fundo, base)):
            print(f"   --  {texto} (não definido)")
            continue
        chao = pinta(cores[fundo], cores[base])
        razao = contraste(pinta(cores[texto], chao), chao)
        print(f"{razao:5.2f}  {'ok ' if razao >= 4.5 else 'NÃO'}  {texto}")
```

As funções `luz` e `contraste` são a fórmula da WCAG. A `pinta` é a parte que costuma faltar. Tema de VS Code usa muito `#RRGGBBAA`, e uma cor com alfa não tem contraste sozinha: depende do que está embaixo. O número de linha do Patriota escuro é `#ffffff66`. Ignorando o alfa, isso é branco sobre azul-marinho, 16,83. Achatando sobre o fundo do editor, vira `#6d778b`, e o contraste real é 3,74.

O validador do meu repositório escapa do problema de outro jeito: devolve `None` quando o alfa fica abaixo de 200, para não dar alarme falso. É honesto, mas no tema escuro são 125 das 460 cores nessa faixa, e sobre elas ele não diz nada.

## Escolher quem encosta em quem

O JSON do tema é uma lista de cores soltas. Nada ali diz que `list.activeSelectionForeground` é desenhado em cima de `list.activeSelectionBackground`; isso você tira da [referência de cores](https://code.visualstudio.com/api/references/theme-color) e monta na mão. É o trabalho de verdade deste tutorial, e é onde o Patriota falhou.

Desde o primeiro commit, em fevereiro, o repositório tem um `validate_theme.py` que calcula contraste. Só que ele compara o texto do editor e os tokens de sintaxe com o fundo do editor, e mais nada. Rodei os dois scripts no commit `3cad80c`, de 20 de novembro:

![Saída real do terminal no commit 3cad80c: validate_theme.py aprova os dois temas, e contraste.py marca NÃO para list.activeSelectionForeground (2,72), button.foreground (3,61) e editorLineNumber.foreground (3,74).](/imagens/2026-12-22-contraste-tema-bandeira/term-3cad80c.png)

O validador aprova os dois temas. A lista de pares acha amarelo no verde na linha selecionada do Explorer, 2,72, e branco no verde nos botões, 3,61. Nos dois casos a fórmula já estava no repositório; faltava perguntar pelo par certo.

## Consertar sem trocar de bandeira

A linha selecionada foi arrumada no `def4028`, no mesmo 20 de novembro. A saída foi manter o amarelo e escurecer o verde do fundo.

![Cartão do commit def4028, de 20/11/2026, no juninmd/patriota-vscode-theme: "fix(theme): make selected list rows readable (#60)". A seleção passa para o verde #006b28 e um teste novo trava os pares.](/imagens/2026-12-22-contraste-tema-bandeira/def4028.png)

Quanto escurecer depende do texto que vai por cima. O tema claro já usava um verde intermediário, `#007a2e`. Com texto branco ele dá 5,49 e passa; com amarelo dá 4,13 e reprova. Por isso a seleção foi para `#006b28`, que chega a 5,04 com o amarelo, e os botões, que têm texto branco, ficaram com o `#007a2e` quando chegou a vez deles, em 18 de dezembro:

![Cartão do commit 084b1c7, de 18/12/2026, no juninmd/patriota-vscode-theme: "fix(theme): fix workbench contrast failures (#63)". Botões passam a #007a2e, vermelhos do git e avisos são ajustados e entram testes de contraste do workbench.](/imagens/2026-12-22-contraste-tema-bandeira/084b1c7.png)

Abaixo está a paleta de comandos antes do `def4028` e no commit atual, em cada variante. Tirei os prints num VS Code de verdade, via code-server.

![Quatro recortes reais da paleta de comandos com a busca "color theme". No tema escuro, a linha selecionada passa de amarelo sobre verde-bandeira para amarelo sobre verde-escuro. No claro, as letras "Color Theme" da linha selecionada eram verde sobre verde, quase invisíveis, e passam a amarelas.](/imagens/2026-12-22-contraste-tema-bandeira/paleta-antes-e-depois.png)

Repare no terceiro recorte, o tema claro antigo. A linha selecionada passava com folga, branco no verde a 5,49. O que sumia eram as letras que casaram com a busca, pintadas por outra chave, `list.highlightForeground`: verde-escuro sobre verde, 1,22. Um elemento da tela pode ter dois textos, e cada um pede seu par na lista. A chave que resolveu, `list.focusHighlightForeground`, já existia na variante escura e faltava na clara.

## Fazer o número reprovar o PR

Aviso no terminal ninguém lê. No `validate_theme.py`, contraste baixo só imprime um alerta, e o script termina com sucesso. Os dois commits acima trouxeram o que faltava: testes parametrizados com pytest, um caso por par e por tema, com `assert ratio >= 4.5`. A mensagem de erro traz as duas chaves, as duas cores e a razão, então dá para consertar sem abrir mais nada.

Com o seu tema, comece pelos pares que você olha o dia inteiro: seleção, botão, aba, barra de status. No commit atual, os meus dão isto:

![Saída real do terminal no commit 5e7e11f: no tema escuro só o número de linha reprova, com 3,74; no claro reprovam o número de linha, 3,01, e o texto fantasma, 2,51.](/imagens/2026-12-22-contraste-tema-bandeira/term-5e7e11f.png)

Sobraram o número de linha, nos dois temas, e o texto fantasma das sugestões, no claro. São elementos apagados de propósito em quase todo tema, mas 2,51 para uma sugestão que eu preciso ler antes de aceitar é pouco. Nenhum teste do repositório cobre esses pares hoje.

## Abrir o editor, porque a lista também erra

Na tabela, o cabeçalho de seção da barra lateral está aprovado no tema escuro: azul-marinho no verde, 4,66. Quando abri o code-server 4.151.0, que traz o VS Code 1.151, os títulos “Outline” e “Timeline” tinham quase desaparecido.

![Dois recortes reais da barra lateral do Patriota escuro no VS Code 1.151. À esquerda, com a interface nova, os títulos Outline e Timeline são azul-marinho sobre azul e quase não aparecem. À direita, com workbench.experimental.modernUI desligado, os cabeçalhos têm fundo verde e são legíveis.](/imagens/2026-12-22-contraste-tema-bandeira/cabecalhos-1.151.png)

À esquerda está a interface como veio na instalação; à direita, a mesma versão com `workbench.experimental.modernUI` em `false`. Fui olhar o CSS: com a interface nova ligada, o fundo do cabeçalho recebe a cor da barra lateral com `!important`, e o `sideBarSectionHeader.background` do tema deixa de valer. A cor do texto continua sendo a minha. O par real virou `#0b1c3d` sobre `#002776`, com contraste 1,24. É quase o mesmo número das letras que sumiam na busca do tema claro.

O JSON não mudou, e os testes continuam verdes. Mudou quem está embaixo do texto, e isso o arquivo do tema não tem como contar.

Dá para ensinar isso à lista, com o mesmo texto sobre o outro fundo:

```python
    ("sideBarSectionHeader.foreground", "sideBar.background", "sideBar.background"),
```

Com essa linha em `PARES`, o tema escuro ganha um `1.24  NÃO` e o claro continua aprovado, com 11,62.

No meu caso, o próximo ajuste já tem endereço: um `sideBarSectionHeader.foreground` que passe sobre o verde **e** sobre o azul, para funcionar com a interface nova e com a antiga. O branco não serve, porque para em 3,61 no verde. O amarelo também não. Pela tabela lá de cima, nenhuma cor da bandeira passa nos dois, então quem vai ter que ceder é o fundo: com `#006b28` no cabeçalho, o amarelo dá 5,04 ali e 10,19 no azul.
