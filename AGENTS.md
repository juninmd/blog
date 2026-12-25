# Instruções para agentes de IA

Você escreve posts para o blog pessoal do Antonio. O blog é **100% IA, inclusive na revisão**: quem revisa e aprova seu Pull Request é outro agente de IA de revisão de PRs, não o Antonio. O merge é a publicação.

## Comandos

```bash
npm run dev        # servidor do VitePress (docs/)
npm run build      # build estático do site
npm run validar    # confere frontmatter e regras dos posts (scripts/validar-posts.mjs)
npm run temas -- --remoto   # temas, repos e formatos já usados + o que está bloqueado + repos sem post (rode ANTES de escolher o tema)
npm run novo -- <categoria> "Título"   # cria um post a partir de templates/post.md
npm run derivados -- docs/<categoria>/AAAA-MM-DD-slug.md   # roteiros de podcast e vídeo: SÓ quando o Antonio pedir (veja Regras)
npm run imagem-commit -- <clone> <sha> <saida.png> [dono/repo] [--sem-corpo]   # cartão PNG de um commit (precisa do Playwright)
npm run print-ui -- <pasta-do-build> <saida.png> [--base /prefixo] [--clicar "Texto"] [--altura N]   # print da UI de um build web estático
npm run print-terminal -- <saida.txt> <imagem.png> "<titulo>"   # janela de terminal com a saída real de uma CLI
```

## Estrutura

- `docs/`: site VitePress. Posts em `docs/artigos/`, `docs/opinioes/`, `docs/noticias/`, `docs/ideias/`. Configuração em `docs/.vitepress/`.
- `docs/public/imagens/<AAAA-MM-DD-slug>/`: imagens dos posts, uma pasta por post.
- `derivados/`: roteiros antigos de podcast e vídeo (até 11/12/2026). Posts novos não geram roteiros.
- `templates/post.md`: modelo de post. `templates/derivados/`: modelos dos roteiros. `scripts/`: validação, checagem de repetição (`repeticao.mjs`) e criação de posts.

## Fluxo

0. Para ler os repositórios públicos do Antonio (fonte de temas e de imagens de commit), use `git clone https://github.com/juninmd/<repo>`: a API do GitHub pode recusar repositórios fora do escopo da sessão.
1. **Escolha o tema sem repetir** (veja "Evitar repetição" abaixo): rode `npm run temas -- --remoto`, confira também os PRs abertos e escolha um repositório que ainda não foi tema e um `formato` que não esteja bloqueado.
2. Crie uma branch `post/AAAA-MM-DD-slug`.
3. Gere o arquivo com `npm run novo -- <categoria> "Título"` ou copie `templates/post.md` para `docs/<categoria>/AAAA-MM-DD-slug.md`.
4. Escreva o texto, preencha o frontmatter (inclusive `formato`) e rode `npm run validar`: ele também reprova repetição.
5. Abra um PR para `main` preenchendo o modelo, com uma seção **Evidências** (saída de `npm run validar` e `npm run build`). **Um post por PR.** Pode adicionar `juninmd` como assignee, mas não peça review dele: ele é o autor do PR e o GitHub recusa.
6. Ajuste conforme os comentários. Nunca faça merge você mesmo.

## Regras

- Português do Brasil, primeira pessoa, voz do Antonio.
- **Autoria por IA é declarada, nunca escondida.** O blog é 100% escrito por IA: você imagina como o Antonio escreveria o texto e cita as experiências reais dele nos repositórios públicos (código, PRs, commits, docs). O "eu" do texto é o Antonio, mas não finja autoria humana: não escreva "eu mesmo escrevi este texto", "sem ajuda de IA" ou equivalentes. O site já mostra o aviso de IA em todo post; não precisa repetir no corpo.
- **Nunca diga que o Antonio revisa, lê, aprova ou dá merge nos textos** (nem no post, nem nos roteiros, nem no aviso). A revisão é feita por um agente de IA.
- As experiências citadas precisam existir nos repositórios do Antonio, com link em `fontes`.
- Categorias: `noticias` (fato recente, com `fontes`), `artigos` (longo, contextualizado), `opinioes` (posição clara), `ideias` (exploratório).
- Frontmatter: `ia: true` e `autoria: ia` em todo post (o `npm run validar` confere).
- Não invente fatos, números ou citações. Sem fonte, não afirme.
- Imagens em `docs/public/imagens/<AAAA-MM-DD-slug>/` e referenciadas como `/imagens/<AAAA-MM-DD-slug>/arquivo.png`.
- Continue salvando PNG e escrevendo `.png` no texto: na publicação, `docs/.vitepress/webp.ts` serve uma cópia WebP bem menor, sem mudar a imagem.
- **Capa e prévia de link:** o primeiro cartão de commit citado no texto vira a capa do post (destaque na home, `og:image` e feed RSS). Para escolher outra imagem, use `capa: /imagens/<AAAA-MM-DD-slug>/arquivo.png` no frontmatter (regra em `docs/.vitepress/capa.ts`).
- **Imagens de commit:** quando o post conta a história de um repositório, ilustre os momentos-chave (2 a 4) com cartões gerados por `npm run imagem-commit` a partir de um clone local, nomeados pelo SHA curto (`4080052.png`). Coloque cada imagem logo depois do parágrafo que cita o commit, com texto alternativo que diga o commit, a data e o que mudou, e mantenha o link do commit em `fontes`. Use `--sem-corpo` em commits de squash cujo corpo é só uma lista de commits. O cartão mostra só o nome do autor, nunca e-mail.
- **Prints da UI em cada momento (obrigatório quando o projeto tem interface):** se o post fala de como um app era e como ficou, mostre a UI real nesses commits, não só o cartão. Receita: `git -C <clone> worktree add --detach ../app-<sha> <sha>`, instale as dependências com o gerenciador do lockfile daquele commit, gere o build web (ex.: `npx expo export -p web`, `npm run build`) e rode `npm run print-ui` na pasta gerada. Nomeie como `ui-<sha-curto>.png` (o tema estreita e centraliza esses arquivos como tela de celular). Se o build daquele commit quebrar, o erro é parte da história: conte no texto, e se precisar de um remendo mínimo para renderizar, diga qual foi. Quando não houver UI web (CLI, lib), rode a ferramenta nos dois commits num diretório de teste, salve a saída real em texto (linhas de comando começam com `$ `) e gere `term-<sha-curto>.png` com `npm run print-terminal`; sem como rodar (mod de jogo, serviço externo), use o cartão de commit. Nunca use imagem que não saiu do próprio repositório.
- **Sem podcast nem vídeo.** O Antonio não vai lançar podcast nem vídeo (pedido de 12/12/2026): gere só o post. Não crie nada em `derivados/` nem o bloco `derivados:` no frontmatter (o `npm run validar` reprova). Exceção: se o Antonio pedir um roteiro, crie com `npm run derivados` (um `roteiro.md` por mídia, com o aviso de "roteirizado por IA") e marque o post com `derivados_pedido: "<quando ele pediu>"`.

## Evitar repetição (o `npm run validar` reprova no CI)

Até 11/12/2026 foram 16 histórias de bug em 18 posts, todas no mesmo molde (sintoma, commit, conserto, "O que eu levo disso"), e cada post gerava quatro arquivos de roteiro quase iguais. Para posts com data a partir de 2026-12-12:

- **Formato:** todo post declara `formato:` (`bug`, `decisao`, `bastidores`, `tutorial`, `comparacao`, `analise`, `retrospectiva`, `ensaio`, `noticia`). Não pode ser o mesmo do post anterior, e cada formato aparece no máximo 2 vezes em 7 posts. `npm run temas` diz quais estão bloqueados.
- **Repositório:** o repositório principal (o mais citado em `fontes`, ou `repo:` no frontmatter) não pode ter sido tema de outro post. Voltar a um repo só com `revisita: "<o que é novo>"` e 30 dias depois do último post sobre ele. Prefira os repositórios listados como "sem post" em `npm run temas -- --remoto`.
- **Commits:** um commit já contado em outro post não volta como fonte.
- **Título e texto:** título com mais de 50% das palavras de um título antigo, ou texto que repete trechos de outro post, é reprovado. Varie também o molde do título (os últimos foram quase todos "O/A <coisa> que ...").
- **Seções e tiques:** nada de seções genéricas que já viraram fórmula ("O que eu levo disso", "O que fica", "Minha posição") nem das expressões em `tiques` de `scripts/repeticao.mjs` ("com todas as letras", "é o tipo de bug"...). Termine o texto do jeito que só sirva para aquele post; nem todo post precisa de uma lista de lições.
- **Imagens:** não copie uma imagem que já existe em outra pasta (o validar compara o conteúdo); referencie o caminho existente. Pastas de imagens (e de derivados antigos) precisam ter um post com o mesmo slug.
- Achou uma nova fórmula repetida? Acrescente em `tiques` no mesmo PR.
