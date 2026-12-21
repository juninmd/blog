# Blog do Antonio

Blog pessoal com **notícias**, **artigos**, **opiniões** e **ideias**. Cada post é um arquivo Markdown; o site é gerado com [VitePress](https://vitepress.dev/) e publicado no **GitHub Pages**.

🔗 **https://juninmd.github.io/blog/**

![Página inicial do Blog do Antonio com o post mais recente em destaque](docs/evidence/site-home.png)

A arquitetura e o tema (paleta "Sódio": asfalto escuro com uma luz quente) vêm de [Ecos de Baía Cinzenta](https://github.com/juninmd/ecos-de-baia-cinzenta).

## 🔒 Guardrails no CI

Os workflows em `.github/workflows/` usam os workflows reutilizáveis de `juninmd/base-actions@main`, com `permissions` mínimas no topo, `timeout-minutes` nos jobs e actions de terceiros fixadas por SHA de commit:

- `validate.yml` (`pull_request`): build, lint e testes (quando existirem no `package.json`), auditoria de dependências e segredos do intervalo do PR.
- `security.yml` (`push` na `main` e manual): varredura de segredos no histórico git com Gitleaks e TruffleHog.
- `sast.yml` (`push` na `main` e manual): TruffleHog, Trivy, Semgrep e zizmor no filesystem atual.
- `comments-scan.yml` (issues, PRs, reviews e manual): busca segredos em issues, pull requests, comentários e reviews.
- `pages.yml`: roda `npm run validar` e o build do VitePress no PR e publica no GitHub Pages a cada merge na `main`.

## 🤖 100% escrito por IA (e assumido)

**Todos os posts deste blog são escritos por IA.** É como se o meu Claude Code imaginasse como eu escreveria cada artigo, citando as experiências reais que tive com os meus projetos (os repositórios públicos em [github.com/juninmd](https://github.com/juninmd)). O texto fica em primeira pessoa porque as experiências são minhas, mas a autoria por IA é declarada:

- aviso em destaque na home e em [Sobre](docs/sobre.md);
- aviso automático no topo de todo post (componente `AvisoIA`, sem editar post a post) e selo na home;
- campo `autoria: ia` no frontmatter, conferido pelo `npm run validar`;
- aviso no começo de cada roteiro antigo de podcast e vídeo (em `derivados/`).

## 🔁 Como os posts nascem

Os textos são escritos **e revisados** por IA. Eu não reviso nem aprovo post a post:

1. Um agente de IA cria `docs/<categoria>/AAAA-MM-DD-slug.md` numa branch e abre um **Pull Request** (regras em [AGENTS.md](AGENTS.md)).
2. O CI valida o frontmatter e faz o build do site.
3. Um agente de IA de revisão de Pull Requests revisa, pede ajustes ou aprova.
4. **Merge na `main` = publicação.** O GitHub Actions faz o deploy no Pages.

Quer guardar um post na `main` sem publicar? Use `status: rascunho` no frontmatter: ele fica no repositório e fora do site.

## 📁 Estrutura

```
docs/
├── index.md                 # home com os últimos posts
├── noticias/  artigos/  opinioes/  ideias/
│   ├── index.md             # lista da categoria
│   └── AAAA-MM-DD-slug.md   # posts
├── projetos.md             # posts agrupados por repositório
├── sobre.md
├── public/                  # imagens e arquivos estáticos
└── .vitepress/
    ├── config.ts            # site, menu, exclusão de rascunhos
    ├── categorias.ts        # fonte única das categorias
    ├── capa.ts              # escolhe a imagem de capa/prévia de cada post
    └── theme/               # tema, lista de posts, cabeçalho, aviso de IA, continue lendo e projetos
derivados/                   # roteiros de podcast e vídeo (não publicados)
templates/                   # modelo de post e dos roteiros (derivados/)
scripts/                     # criação/validação de posts, repetição e geração de imagens de evidência
AGENTS.md                    # instruções para a IA que escreve
```

## ✍️ Frontmatter do post

```yaml
---
title: Título do post
description: Uma frase de resumo.
date: 2026-11-17
categoria: artigos        # noticias | artigos | opinioes | ideias
formato: ensaio           # bug | decisao | bastidores | tutorial | comparacao | analise | retrospectiva | ensaio | noticia
tags: [tecnologia]
status: publicado         # ou rascunho
ia: true                  # sempre true: o blog é escrito por IA
autoria: ia               # obrigatório (validado); mostra o aviso de IA no post
autor: Antonio
fontes: []                # obrigatório em notícias
---
```

## 📡 Para quem lê

- **Home:** o post mais recente em destaque, com a capa, logo na primeira tela.
- **Prévia de link:** toda página tem tags Open Graph; a imagem do post é `capa:` do frontmatter ou, sem ela, o primeiro cartão de commit citado no texto (`docs/.vitepress/capa.ts`).
- **Feed RSS** em `/feed.xml` e **sitemap** em `/sitemap.xml`, gerados no build.
- **Continue lendo:** no fim de cada post, o anterior, o próximo e até 3 posts com tags em comum.
- **Projetos** (`/projetos`): os posts agrupados por repositório principal, com a mesma regra do `npm run temas`, e filtro por projeto, título ou tag.
- **Busca local:** botão **Buscar** (ou `Ctrl`/`Cmd` + `K`) indexa o texto dos posts no próprio site, sem serviço externo.

## 🎧 Podcast e 🎬 YouTube

Desde 12/12/2026 não há mais roteiros: o blog é só texto. Os roteiros antigos ficam em `derivados/` ([derivados/README.md](derivados/README.md)).

## 🚀 Rodando localmente

Requer Node.js 22+.

```bash
npm ci
npm run dev                                     # http://localhost:5173
npm run validar                                 # frontmatter, autoria: ia e repetição entre posts
npm run build                                   # gera docs/.vitepress/dist
npm run temas -- --remoto                       # temas/repos já usados e formatos bloqueados
npm run novo -- opinioes "Meu novo texto"       # cria post a partir do modelo
```

Ferramentas de imagem (precisam do Playwright com Chromium instalado):

```bash
npm run imagem-commit -- <clone> <sha> <saida.png> [dono/repo] [--sem-corpo]
npm run print-ui -- <pasta-do-build> <saida.png> [--base /prefixo] [--clicar "Texto"] [--altura N]
npm run print-terminal -- <saida.txt> <imagem.png> "<titulo>"
npm run derivados -- docs/<categoria>/AAAA-MM-DD-slug.md   # só quando o Antonio pedir roteiros
```

## ⚙️ Primeira publicação

Em **Settings → Pages**, escolha **Source: GitHub Actions**. Depois disso, cada merge na `main` publica sozinho.
