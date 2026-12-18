// Confere o frontmatter de todos os posts. Roda no CI de cada PR.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import matter from 'gray-matter'
import { verificarRepeticao } from './repeticao.mjs'

const categorias = ['noticias', 'artigos', 'opinioes', 'ideias']
const statusPost = ['rascunho', 'publicado']
const statusDerivado = ['nao-planejado', 'planejado', 'roteiro', 'gravado', 'renderizado', 'publicado']
const autorias = ['ia'] // o blog é 100% escrito por IA
const avisoIA = /(roteirizado|escrito|gerado) por IA/i
const nomeValido = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/
// Data de calendário de verdade: "2026-13-99" e "2026-02-30" passariam só na regex e quebrariam o build.
const dataValida = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

const erros = []
const avisos = []
let total = 0

for (const categoria of categorias) {
  for (const arquivo of readdirSync(`docs/${categoria}`)) {
    if (arquivo === 'index.md' || !arquivo.endsWith('.md')) continue
    total++
    const caminho = `docs/${categoria}/${arquivo}`
    const erro = (msg) => erros.push(`${caminho}: ${msg}`)
    let fm, content
    try {
      ;({ data: fm, content } = matter(readFileSync(caminho, 'utf8')))
    } catch (e) {
      // YAML quebrado num post não pode esconder os erros dos outros nem sair sem dizer qual arquivo.
      erro(`frontmatter YAML inválido: ${String(e.reason ?? e.message).split('\n')[0]}${e.mark ? ` (linha ${e.mark.line + 1})` : ''}`)
      continue
    }
    const data = fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date ?? '')

    if (!nomeValido.test(arquivo)) erro('nome deve ser AAAA-MM-DD-slug.md')
    if (!fm.title) erro('falta "title"')
    if (!fm.description) erro('falta "description"')
    if (!dataValida(data)) erro('"date" deve ser uma data AAAA-MM-DD válida')
    else if (!arquivo.startsWith(data)) erro('a data do nome do arquivo difere de "date"')
    // Imagens locais citadas no texto e a capa precisam existir em docs/public/.
    const checarImagem = (src, origem) => {
      if (typeof src !== 'string' || !src.startsWith('/imagens/')) return
      if (!existsSync(`docs/public${src}`)) erro(`${origem} aponta para imagem inexistente: ${src}`)
    }
    checarImagem(fm.capa, '"capa"')
    for (const m of content.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+[^)]*)?\)/g)) checarImagem(m[1], 'imagem do post')
    if (fm.categoria !== categoria) erro(`"categoria" deve ser "${categoria}" (pasta do arquivo)`)
    if (!statusPost.includes(fm.status)) erro(`"status" deve ser ${statusPost.join(' | ')}`)
    if (typeof fm.ia !== 'boolean') erro('"ia" deve ser true ou false')
    // `autoria` ausente vale como "ia" (posts antigos), mas gera aviso.
    if (fm.autoria === undefined) avisos.push(`${caminho}: falta "autoria: ia"`)
    else if (!autorias.includes(fm.autoria)) erro(`"autoria" deve ser ${autorias.join(' | ')}`)
    if ((fm.autoria ?? 'ia') === 'ia' && fm.ia !== true) erro('"autoria: ia" exige "ia: true"')
    if (categoria === 'noticias' && !(fm.fontes?.length)) erro('notícia precisa de "fontes"')
    if (!content.trim()) erro('post sem conteúdo')
    for (const tipo of ['podcast', 'video']) {
      const d = fm.derivados?.[tipo]
      if (d && !statusDerivado.includes(d.status)) erro(`derivados.${tipo}.status inválido`)
      if (d?.status === 'publicado' && !d.url) erro(`derivados.${tipo} publicado sem "url"`)
      if (d?.roteiro && !existsSync(d.roteiro)) erro(`derivados.${tipo}.roteiro aponta para arquivo inexistente: ${d.roteiro}`)
      else if (d?.roteiro && !avisoIA.test(readFileSync(d.roteiro, 'utf8')))
        avisos.push(`${d.roteiro}: roteiro sem aviso de que foi "roteirizado por IA"`)
    }
  }
}

// Repetição entre posts (tema, formato, commits, título, tiques, derivados, imagens): scripts/repeticao.mjs
const rep = verificarRepeticao()
erros.push(...rep.erros)
avisos.push(...rep.avisos)

if (avisos.length) console.warn(avisos.map((a) => `⚠ ${a}`).join('\n'))
if (erros.length) {
  console.error(erros.map((e) => `✗ ${e}`).join('\n'))
  process.exit(1)
}
console.log(`✓ ${total} post(s) válidos`)
