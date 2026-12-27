---
title: "Nevou em zm_fg_christmas, menos no meu app"
description: "Abri 223 mapas reais de CS 1.6 no bsp-museum e o mapa de Natal apareceu preto. O índice das texturas já tinha sido consertado; a paleta de cores, não."
date: 2026-12-27
categoria: artigos
formato: bug
repo: bsp-museum
tags: [bsp-museum, rust, goldsrc, counter-strike, texturas, testes]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/bsp-museum
  - https://github.com/juninmd/bsp-museum/commit/5ccf7d6
  - https://github.com/juninmd/bsp-museum/commit/5f14401
  - https://github.com/juninmd/bsp-museum/commit/34380cc
  - https://github.com/juninmd/bsp-museum/commit/21303dd
  - https://github.com/juninmd/bsp-museum/blob/27eff71/src-tauri/src/bsp/mod.rs
  - https://github.com/juninmd/bsp-museum/blob/27eff71/src-tauri/src/fixture.rs
  - https://github.com/juninmd/bsp-museum/blob/27eff71/REFERENCES.md
  - https://github.com/juninmd/zplague-maps
  - https://developer.valvesoftware.com/wiki/Miptex
  - https://twhl.info/wiki/page/Specification:_WAD3
capa: /imagens/2026-12-27-nevou-menos-no-meu-app/natal-remendo.png
---

Tenho dois repositórios que nunca tinham se encontrado. O [zplague-maps](https://github.com/juninmd/zplague-maps) guarda os mapas do meu servidor de Zombie Plague, no Counter-Strike 1.6. O [bsp-museum](https://github.com/juninmd/bsp-museum) é um app de computador que transforma uma pasta de mapas em galeria, com planta baixa, vista 3D e diagnóstico.

Na semana do Natal pareceu justo apresentar um ao outro. São 223 arquivos `.bsp`, 741 MB, e entre eles há um `zm_fg_christmas`.

## A galeria passou de primeira

Comecei pela versão mais antiga, o commit inicial de 23 de agosto. Compilei o núcleo em Rust e liguei a interface daquele dia a ele, trocando só a ponte do Tauri por uma no navegador.

![Galeria do bsp-museum no commit 5ccf7d6, de 23 de agosto de 2026, com 223 mapas reais: cada cartão mostra a planta baixa colorida por altura, os spawns e o tamanho do arquivo](/imagens/2026-12-27-nevou-menos-no-meu-app/galeria-5ccf7d6.png)

Os 223 mapas abriram, sem nenhum erro de leitura. A varredura levou 44 milissegundos com os arquivos já no cache do disco, porque para montar os cartões ela lê apenas o cabeçalho e alguns trechos de cada mapa. Doze ganharam aviso.

Essa versão desenhava só a planta, com a cor vindo da altura. Quarenta e dois minutos depois entrou a vista 3D "com texturas reais do BSP".

![Commit 5f14401 do bsp-museum, de 23 de agosto de 2026: "feat: view 3D interativa com texturas reais do BSP"](/imagens/2026-12-27-nevou-menos-no-meu-app/5f14401.png)

Aí eu abri o mapa de Natal.

## Tijolo onde era neve

Este é o `zm_fg_christmas` na versão 0.3, do mesmo domingo à tarde, a primeira que também carrega o céu do mapa:

![zm_fg_christmas na vista 3D do commit 34380cc: o céu tem montanhas nevadas, mas o mapa é uma caixa preta com listras vermelho-escuras](/imagens/2026-12-27-nevou-menos-no-meu-app/natal-34380cc.png)

O céu está nevado. O mapa parece um forno.

Uma parte disso foi descoberta logo. As texturas embutidas num `.bsp` ficam numa lista, e no começo dela há uma tabela dizendo onde cada uma está. O código lia a quantidade de texturas, que ocupa 4 bytes, e depois pulava mais 4 para "passar" pela quantidade que já tinha passado. Resultado: a textura 0 saía com os pixels da textura 1, a 1 com os da 2, e a última saía vazia ou com lixo.

O conserto veio na madrugada seguinte, às 4h05, dentro de um commit que tratava de transparência e de modelos `.mdl`.

![Commit 21303dd do bsp-museum, de 24 de agosto de 2026: "fix: transparencia de textura + off-by-one; feat: props .mdl no mapa e aba Recursos (#2)"](/imagens/2026-12-27-nevou-menos-no-meu-app/21303dd.png)

Ele trouxe um teste com três texturas para provar que cada índice devolve a entrada certa. Rodei essa versão no mesmo mapa:

![zm_fg_christmas no commit 21303dd: as bengalas doces e dois pinheiros aparecem no lugar certo, mas o chão e as paredes continuam quase pretos](/imagens/2026-12-27-nevou-menos-no-meu-app/natal-21303dd.png)

Apareceram duas bengalas doces e dois pinheiros. São modelos `.mdl`, que têm cor própria e entraram nesse commit. Os desenhos das paredes também mudaram: agora cada uma tem o seu. O resto do mapa continua preto.

E continua até hoje. Na versão que está na `main` enquanto escrevo, com luz do mapa, recorte de transparência e mais de 400 testes em Rust, a cena é esta:

![zm_fg_christmas na versão atual, commit 27eff71: bengalas e pinheiros bem definidos, muros recortados, e todo o cenário em cinza quase preto](/imagens/2026-12-27-nevou-menos-no-meu-app/natal-27eff71.png)

## Uma lata de tinta para 53 texturas

Os pixels de uma textura desse motor não guardam cor. Guardam um número de 0 a 255, que aponta para uma paleta de 256 cores. O meu leitor busca a paleta aqui:

```rust
// Paleta de 256 cores termina o lump: os bytes do mip0 são índices nela.
&raw[raw.len() - 768..]
```

`raw` é o bloco inteiro de texturas do mapa. Ou seja: uma paleta só, no fim de tudo, para todas. O [REFERENCES.md](https://github.com/juninmd/bsp-museum/blob/27eff71/REFERENCES.md) do projeto afirma a mesma coisa, e ainda aponta para a wiki da Valve como fonte.

A [wiki da Valve](https://developer.valvesoftware.com/wiki/Miptex) diz outra. No Half-Life, cada textura leva a própria paleta, logo depois da última versão reduzida da imagem, precedida por 2 bytes com a quantidade de cores.

Em vez de escolher em quem acreditar, perguntei aos mapas. Escrevi um script que vai até o ponto indicado pela wiki, em cada textura embutida, e olha se os 2 bytes dizem 256:

| Nos 223 mapas | Quantidade |
|---|---:|
| Mapas com textura embutida | 184 |
| Texturas embutidas | 8.905 |
| Com o número 256 no lugar previsto pela wiki | 8.905 |
| Com paleta igual à que o app usa | 2 |

O `zm_fg_christmas` tem 53 texturas, e todas eram pintadas com o fim do arquivo. A última da lista se chama `__rad00616oKJ02` e mede 64 por 16. A neve estava usando a tinta dela.

Nem a última escapava. O bloco termina com 2 bytes de sobra, então ler "os 768 finais" já começa desalinhado: o azul de uma cor vira o vermelho, e os outros dois canais vêm da cor seguinte.

Troquei a leitura da paleta por quatro linhas numa cópia local, sem mexer em mais nada:

![zm_fg_christmas com a paleta de cada textura, a partir do commit 27eff71 com remendo local: chão e paredes de neve clara, toldo listrado de vermelho e branco, muro de pedra e uma placa de madeira](/imagens/2026-12-27-nevou-menos-no-meu-app/natal-remendo.png)

Nevou. O mapa tem um quiosque de refrigerante com toldo vermelho, e eu só soube agora, olhando pelo meu próprio visualizador de mapas.

## O mapa de mentira concordava comigo

Os testes que rodam a cada mudança não carregam nenhum mapa de verdade. Eles montam um `.bsp` byte a byte, o que é ótimo para descrever um chão quadrado ou um arquivo corrompido sem pôr megabytes no repositório. A função que monta as texturas desse mapa falso faz assim: escreve todas elas e, no final, uma paleta única.

O gerador e o leitor nasceram da mesma leitura errada do formato, e por isso se entendem perfeitamente. As capturas de tela do projeto também saem de um mapa sintético, então as cores ficam certas. O teste das três texturas até passa perto do assunto: preenche a paleta com zeros e anota que ela "não é o que este teste checa".

O commit que trouxe as texturas de fora do mapa, vindas de arquivos `.wad`, comemorou um salto de 543 para 2.517 texturas no acervo do Half-Life. Era uma contagem de texturas encontradas. Ninguém estava contando as que saíam da cor certa.

Os `.wad`, aliás, têm a versão menor do problema. Ali o app lê a paleta no fim de cada textura, que é quase o lugar certo. Nos arquivos do meu pacote, todas as 589 texturas têm os mesmos 2 bytes de sobra, e em 588 a paleta lida sai diferente da verdadeira. O meu remendo não cobre esse caso.

O README do bsp-museum já avisava que parte das regras de formato foi testada com arquivos sintéticos e não foi comparada com o jogo. O aviso é honesto, mas eu tinha 223 arquivos para comparar no repositório ao lado.

O conserto ainda não está no bsp-museum. Quando for para lá, precisa ir com o gerador de mapas falsos corrigido junto. Rodei os testes sobre o meu remendo: 405 passam e 2 falham. Os dois conferem cor de textura num arquivo montado do jeito errado, e reprovam a neve.
