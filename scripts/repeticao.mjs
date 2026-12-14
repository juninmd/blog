// Registro de temas e checagem de repetição entre posts.
//
//   npm run temas              # o que já foi usado e o que está bloqueado para o próximo post
//   npm run temas -- --remoto  # idem + repositórios públicos do juninmd ainda sem post
//
// As mesmas regras rodam no `npm run validar` (CI de todo PR) para posts com data >= CORTE.
// O registro não é um arquivo mantido à mão: ele sai do frontmatter dos próprios posts,
// então nunca fica desatualizado nem gera conflito entre PRs.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import matter from 'gray-matter'

export const CORTE = '2026-12-12' // posts a partir desta data seguem as regras abaixo
export const categorias = ['noticias', 'artigos', 'opinioes', 'ideias']
export const formatos = {
  bug: 'história de um bug: sintoma, causa, conserto',
  decisao: 'uma escolha de projeto e o que ela custou',
  bastidores: 'como um projeto nasceu ou mudou de forma',
  tutorial: 'passo a passo para fazer algo com o projeto',
  comparacao: 'duas abordagens, ferramentas ou versões lado a lado',
  analise: 'investigação de dados, saídas ou métricas reais',
  retrospectiva: 'balanço de um período ou de vários projetos',
  ensaio: 'uma tese ou ideia, sem um bug no centro',
  noticia: 'fato recente com fontes',
}
// Formato: não pode repetir o do post anterior nem passar de MAX_FORMATO na janela de JANELA_FORMATO posts.
const JANELA_FORMATO = 7
const MAX_FORMATO = 2
// Repo principal: só volta com `revisita` e depois de DIAS_REVISITA dias.
const DIAS_REVISITA = 30
// Títulos parecidos demais (Jaccard das palavras de conteúdo) e corpo parecido demais (trechos de 5 palavras).
const LIMITE_TITULO = 0.5
const LIMITE_CORPO = 0.1
// Seções e expressões que viraram tique: estavam em vários posts seguidos.
export const tiques = [
  /o que eu levo/i,
  /com todas as letras/i,
  /é o tipo de (bug|coisa)/i,
  /a ideia é simples/i,
  /três coisas ficaram/i,
  /o que mais me incomoda/i,
]
const JANELA_TITULOS = 10 // headings (##) não podem repetir os dos últimos N posts

const stop = new Set(
  'a o as os um uma uns umas de do da dos das no na nos nas em e é que se por para pra com sem meu minha meus minhas eu me mais mas não nao ao à como um num numa ele ela isso esse essa este esta'.split(
    ' ',
  ),
)
const norm = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
const palavras = (s) => norm(s).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w && !stop.has(w))
const jaccard = (a, b) => {
  if (!a.size || !b.size) return 0
  let n = 0
  for (const x of a) if (b.has(x)) n++
  return n / (a.size + b.size - n)
}
// Fração do texto novo que já existe no antigo; abaixo de 20 trechos em comum é coincidência.
const sobreposicao = (novo, antigo) => {
  let n = 0
  for (const x of novo) if (antigo.has(x)) n++
  return n < 20 ? 0 : n / novo.size
}
const trechos = (corpo) => {
  const w = norm(corpo.replace(/```[\s\S]*?```/g, ' ').replace(/https?:\S+/g, ' '))
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const s = new Set()
  for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' '))
  return s
}
const dataDe = (fm) => (fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date ?? ''))
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

/** Lê todos os posts (inclusive rascunhos) em ordem de data. */
// Repositórios do juninmd citados no post (fontes + texto) e o principal: `repo:` no frontmatter
// ou o mais citado. O site usa a mesma regra na página Projetos (docs/.vitepress/theme/posts.data.ts).
export function reposDoPost(fm, content) {
  const links = JSON.stringify(fm.fontes ?? []) + '\n' + content
  const cont = new Map()
  for (const m of links.matchAll(/github\.com\/juninmd\/([A-Za-z0-9_.-]+)/g)) {
    const r = m[1].replace(/\.git$/, '')
    if (r !== 'blog') cont.set(r, (cont.get(r) ?? 0) + 1)
  }
  const repos = [...cont.keys()]
  const repo = fm.repo ?? [...cont].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
  return { repos, repo }
}

export function lerPosts() {
  const posts = []
  for (const categoria of categorias) {
    for (const arquivo of readdirSync(`docs/${categoria}`)) {
      if (arquivo === 'index.md' || !arquivo.endsWith('.md')) continue
      const caminho = `docs/${categoria}/${arquivo}`
      let fm, content
      try {
        ;({ data: fm, content } = matter(readFileSync(caminho, 'utf8')))
      } catch {
        continue // o validar-posts já aponta o YAML quebrado
      }
      const slug = arquivo.replace(/\.md$/, '')
      const links = JSON.stringify(fm.fontes ?? []) + '\n' + content
      const { repos, repo } = reposDoPost(fm, content)
      const commits = new Set(
        [...links.matchAll(/github\.com\/juninmd\/([A-Za-z0-9_.-]+)\/commit\/([0-9a-f]{7,40})/g)].map(
          (m) => `${m[1]}@${m[2].slice(0, 7)}`,
        ),
      )
      posts.push({
        caminho, slug, categoria, fm, content, data: dataDe(fm), titulo: String(fm.title ?? ''),
        formato: fm.formato ?? null, repo, repos, commits,
        headings: [...content.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim()).filter((h) => !/^fontes$/i.test(h)),
      })
    }
  }
  return posts.sort((a, b) => a.data.localeCompare(b.data) || a.slug.localeCompare(b.slug))
}

/** Confere repetição. Devolve { erros, avisos } com mensagens prefixadas pelo caminho. */
export function verificarRepeticao(posts = lerPosts()) {
  const erros = []
  const avisos = []
  const tTit = posts.map((p) => new Set(palavras(p.titulo)))
  const tCorpo = posts.map((p) => trechos(p.content))

  posts.forEach((p, i) => {
    if (p.data < CORTE) return
    const erro = (m) => erros.push(`${p.caminho}: ${m}`)
    const anteriores = posts.slice(0, i)

    // 1. formato
    if (!p.formato) erro(`falta "formato" (${Object.keys(formatos).join(' | ')})`)
    else if (!formatos[p.formato]) erro(`"formato" deve ser ${Object.keys(formatos).join(' | ')}`)
    else {
      const ant = anteriores.at(-1)
      if (ant?.formato === p.formato) erro(`mesmo formato do post anterior ("${p.formato}", ${ant.slug}); escolha outro formato`)
      const janela = anteriores.slice(-(JANELA_FORMATO - 1)).filter((q) => q.formato === p.formato).length + 1
      if (janela > MAX_FORMATO)
        erro(`formato "${p.formato}" aparece ${janela} vezes nos últimos ${JANELA_FORMATO} posts (máximo ${MAX_FORMATO})`)
    }

    // 2. repositório principal
    if (p.repo) {
      const mesmos = anteriores.filter((q) => q.repo === p.repo)
      const ultimo = mesmos.at(-1)
      if (ultimo && !p.fm.revisita)
        erro(`o repositório ${p.repo} já foi tema de ${mesmos.map((q) => q.slug).join(', ')}; escolha outro ou use "revisita: <o que é novo>"`)
      else if (ultimo && dias(ultimo.data, p.data) < DIAS_REVISITA)
        erro(`revisita de ${p.repo} cedo demais: último post em ${ultimo.data} (mínimo ${DIAS_REVISITA} dias)`)
    }

    // 3. commits já contados
    for (const c of p.commits) {
      const q = anteriores.find((q) => q.commits.has(c))
      if (q) erro(`o commit ${c} já foi contado em ${q.slug}`)
    }

    // 4. título e corpo parecidos
    anteriores.forEach((q, j) => {
      const t = jaccard(tTit[i], tTit[j])
      if (t >= LIMITE_TITULO) erro(`título parecido demais com "${q.titulo}" (${q.slug}, ${Math.round(t * 100)}%)`)
      const c = sobreposicao(tCorpo[i], tCorpo[j])
      if (c >= LIMITE_CORPO) erro(`texto repete ${Math.round(c * 100)}% de ${q.slug}`)
    })

    // 5. seções e tiques
    const recentes = new Set(anteriores.slice(-JANELA_TITULOS).flatMap((q) => q.headings.map(norm)))
    const repetidas = new Set(bloqueios(anteriores).headings.map(norm))
    for (const h of p.headings)
      if (recentes.has(norm(h)) || repetidas.has(norm(h))) erro(`seção "## ${h}" já usada em posts anteriores; dê um nome que só sirva para este post`)
    for (const t of tiques) {
      const m = p.content.match(t)
      if (m) erro(`expressão repetida entre posts: "${m[0]}" (lista de tiques em scripts/repeticao.mjs)`)
    }

    // 6. derivados: desde 12/12/2026 o Antonio não lança podcast nem vídeo. Só com pedido dele
    //    (`derivados_pedido: "<quando/onde pediu>"`), e aí um roteiro.md por mídia.
    for (const tipo of ['podcast', 'video']) {
      const pasta = `derivados/${tipo}/${p.slug}`
      const temFm = p.fm.derivados?.[tipo] && p.fm.derivados[tipo].status !== 'nao-planejado'
      if ((existsSync(pasta) || temFm) && !p.fm.derivados_pedido) {
        erro(`não gere ${tipo}: os posts novos não têm roteiros (só com "derivados_pedido" quando o Antonio pedir)`)
        continue
      }
      if (!existsSync(pasta)) continue
      const extras = readdirSync(pasta).filter((f) => f !== 'roteiro.md')
      if (extras.length) erro(`${pasta} deve ter só roteiro.md (notas/storyboard vão dentro dele): ${extras.join(', ')}`)
    }
  })

  // 7. pastas de derivados e imagens sem post
  const slugs = new Set(posts.map((p) => p.slug))
  for (const base of ['derivados/podcast', 'derivados/video', 'docs/public/imagens']) {
    if (!existsSync(base)) continue
    for (const d of readdirSync(base)) if (statSync(`${base}/${d}`).isDirectory() && !slugs.has(d)) erros.push(`${base}/${d}: pasta sem post correspondente`)
  }

  // 8. imagens idênticas (mesmo conteúdo em dois arquivos)
  const hashes = new Map()
  const andar = (dir) => {
    if (!existsSync(dir)) return
    for (const f of readdirSync(dir)) {
      const c = `${dir}/${f}`
      if (statSync(c).isDirectory()) andar(c)
      else {
        const h = createHash('sha1').update(readFileSync(c)).digest('hex')
        if (hashes.has(h)) erros.push(`${c}: imagem idêntica a ${hashes.get(h)}; referencie a existente`)
        else hashes.set(h, c)
      }
    }
  }
  andar('docs/public/imagens')

  return { erros, avisos }
}

/** O que o próximo post não pode repetir. */
export function bloqueios(posts = lerPosts()) {
  const ant = posts.at(-1)
  const janela = posts.slice(-(JANELA_FORMATO - 1))
  const formatosBloqueados = new Set()
  if (ant?.formato) formatosBloqueados.add(ant.formato)
  for (const f of Object.keys(formatos)) if (janela.filter((q) => q.formato === f).length + 1 > MAX_FORMATO) formatosBloqueados.add(f)
  // Seções que já se repetiram entre posts (as específicas de um post não interessam aqui).
  const cont = new Map()
  for (const q of posts) for (const h of new Set(q.headings.map(norm))) cont.set(h, (cont.get(h) ?? 0) + 1)
  const headings = [...new Set(posts.flatMap((q) => q.headings))].filter((h) => cont.get(norm(h)) > 1)
  return { formatosBloqueados: [...formatosBloqueados], headings }
}

async function reposPublicos() {
  const caminho = 'users/juninmd/repos?per_page=100&type=owner&sort=pushed'
  let lista
  try {
    // Sessões de agente costumam ter o gh autenticado; a API anônima pode ser recusada.
    lista = JSON.parse(execFileSync('gh', ['api', caminho], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))
  } catch {
    const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN
    const r = await fetch(`https://api.github.com/${caminho}`, {
      headers: { 'User-Agent': 'blog-temas', Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    lista = await r.json()
  }
  return lista.filter((x) => !x.fork && !x.archived && !x.private)
}

async function main() {
  const posts = lerPosts()
  console.log('# Temas já usados (gerado dos posts)\n')
  console.log('| data | formato | repo principal | título |\n| --- | --- | --- | --- |')
  for (const p of posts) console.log(`| ${p.data} | ${p.formato ?? '-'} | ${p.repo ?? '-'} | ${p.titulo} |`)

  const porRepo = new Map()
  for (const p of posts) for (const r of p.repos) porRepo.set(r, [...(porRepo.get(r) ?? []), p.data])
  console.log('\n# Repositórios já citados (repo: datas)\n')
  for (const [r, ds] of [...porRepo].sort()) console.log(`- ${r}: ${ds.join(', ')}`)

  const { formatosBloqueados, headings } = bloqueios(posts)
  console.log('\n# Bloqueado para o próximo post\n')
  console.log(`- formatos: ${formatosBloqueados.join(', ') || 'nenhum'}`)
  console.log(`- formatos livres: ${Object.keys(formatos).filter((f) => !formatosBloqueados.includes(f)).map((f) => `${f} (${formatos[f]})`).join('; ')}`)
  console.log(`- repositórios principais já usados: ${[...new Set(posts.map((p) => p.repo).filter(Boolean))].join(', ')}`)
  console.log(`- seções (##) que já viraram fórmula: ${headings.map((h) => `"${h}"`).join(', ')}`)
  console.log(`- expressões: ${tiques.map((t) => t.source).join(' · ')}`)

  if (process.argv.includes('--remoto')) {
    try {
      const usados = new Set(posts.flatMap((p) => p.repos).map((r) => r.toLowerCase()))
      const livres = (await reposPublicos()).filter((x) => !usados.has(x.name.toLowerCase()) && x.name !== 'blog')
      console.log(`\n# Repositórios públicos sem post (${livres.length}, mais recentes primeiro)\n`)
      for (const x of livres) console.log(`- ${x.name}${x.description ? `: ${x.description}` : ''} (push ${x.pushed_at.slice(0, 10)})`)
    } catch (e) {
      console.log(`\n(não consegui listar os repositórios públicos: ${e.message}; use https://github.com/juninmd?tab=repositories)`)
    }
  }
}

// Só roda o relatório quando chamado direto (`npm run temas`); importado por outro script ou pelo build, não.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
