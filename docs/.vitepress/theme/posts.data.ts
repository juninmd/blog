import { createContentLoader } from 'vitepress'
import { capaDe } from '../capa'
// Mesma regra de "repositório principal" que o anti-repetição usa (npm run temas).
import { reposDoPost } from '../../../scripts/repeticao.mjs'

export interface Post {
  titulo: string
  url: string
  data: string
  categoria: string
  resumo: string
  capa?: string
  tags: string[]
  repo: string | null
}

// YAML transforma 2026-11-17 em Date; a lista trabalha com a string AAAA-MM-DD.
export const dia = (d: unknown) => (d ? new Date(d as string).toISOString().slice(0, 10) : '')

declare const data: Post[]
export { data }

// Lista todos os posts publicados, do mais novo para o mais antigo.
export default createContentLoader(['noticias/*.md', 'artigos/*.md', 'opinioes/*.md', 'ideias/*.md'], {
  includeSrc: true,
  transform(pages) {
    return pages
      .filter((p) => !p.url.endsWith('/') && p.frontmatter.status !== 'rascunho')
      .map((p) => {
        const corpo = p.src ?? ''
        return {
          titulo: p.frontmatter.title,
          url: p.url,
          data: dia(p.frontmatter.date),
          categoria: p.frontmatter.categoria,
          resumo: p.frontmatter.description ?? '',
          capa: capaDe(p.frontmatter, corpo),
          tags: p.frontmatter.tags ?? [],
          repo: reposDoPost(p.frontmatter, corpo).repo,
        }
      })
      .sort((a, b) => b.data.localeCompare(a.data) || a.url.localeCompare(b.url))
  },
})
