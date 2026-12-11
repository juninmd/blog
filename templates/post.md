---
title: Título do post
description: Uma frase que resume o post (vai para a lista e para o SEO).
date: AAAA-MM-DD
categoria: artigos # noticias | artigos | opinioes | ideias
formato: ensaio # bug | decisao | bastidores | tutorial | comparacao | analise | retrospectiva | ensaio | noticia (rode `npm run temas`: não repita o do post anterior)
# repo: nome-do-repo # repositório principal, se não for o mais citado em fontes
# revisita: "o que é novo" # só para voltar a um repo já usado (30+ dias depois)
tags: []
status: publicado # rascunho = fica no repositório, mas não vai ao ar
ia: true # true quando o texto foi gerado com IA
autoria: ia # obrigatório: o blog é 100% escrito por IA (em nome do Antonio)
autor: Antonio
fontes: [] # links usados (obrigatório em noticias)
# capa: /imagens/slug.jpg
derivados:
  podcast:
    status: nao-planejado # nao-planejado | planejado | roteiro | gravado | publicado
    # roteiro: derivados/podcast/AAAA-MM-DD-slug/roteiro.md
    # url: https://...
  video:
    status: nao-planejado # nao-planejado | planejado | roteiro | renderizado | publicado
    # roteiro: derivados/video/AAAA-MM-DD-slug/roteiro.md
    # url: https://youtube.com/watch?v=...
---

Texto do post em Markdown.
