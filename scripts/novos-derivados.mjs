// Cria os roteiros de podcast e vídeo de um post a partir de templates/derivados/ e liga no frontmatter.
//   npm run derivados -- docs/<categoria>/AAAA-MM-DD-slug.md [podcast] [video]
// Um arquivo por mídia (roteiro.md). Notas de produção e storyboard ficam dentro dele.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import matter from 'gray-matter'

const [post, ...pedidos] = process.argv.slice(2)
const tipos = pedidos.length ? pedidos : ['podcast', 'video']
if (!post || !existsSync(post) || tipos.some((t) => !['podcast', 'video'].includes(t))) {
  console.error('Uso: npm run derivados -- docs/<categoria>/AAAA-MM-DD-slug.md [podcast] [video]')
  process.exit(1)
}
const slug = post.split('/').pop().replace(/\.md$/, '')
const texto = readFileSync(post, 'utf8')
const { data: fm } = matter(texto)
let novo = texto
for (const tipo of tipos) {
  const destino = `derivados/${tipo}/${slug}/roteiro.md`
  if (existsSync(destino)) {
    console.error(`Já existe: ${destino}`)
    continue
  }
  mkdirSync(`derivados/${tipo}/${slug}`, { recursive: true })
  writeFileSync(
    destino,
    readFileSync(`templates/derivados/${tipo}.md`, 'utf8').replaceAll('{{titulo}}', () => fm.title).replaceAll('{{slug}}', slug),
  )
  // Liga o roteiro no frontmatter (status: roteiro) sem reescrever o resto do YAML.
  const bloco = new RegExp(`(\\n  ${tipo}:\\n)((?:    .*\\n)*)`)
  const item = `  ${tipo}:\n    status: roteiro\n    roteiro: ${destino}\n`
  if (bloco.test(novo)) novo = novo.replace(bloco, (_, cab) => `${cab}    status: roteiro\n    roteiro: ${destino}\n`)
  else if (/\nderivados:\n/.test(novo)) novo = novo.replace(/\nderivados:\n/, () => `\nderivados:\n${item}`)
  else novo = novo.replace(/\n---\n/, () => `\nderivados:\n${item}---\n`)
  console.log(destino)
}
writeFileSync(post, novo)
