import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { defineConfig, type HeadConfig } from 'vitepress'
import { capaDe } from './capa'
import { categorias } from './categorias'
import { imagensComDimensoes } from './dimensoes'
import { imagensWebp } from './webp'

// No GitHub Pages o site vive em /<repo>/; o workflow informa o prefixo.
const base = process.env.VITEPRESS_BASE || '/'
const srcDir = fileURLToPath(new URL('..', import.meta.url))
// Endereço público: prévias de link, feed e sitemap precisam de URL absoluta.
const site = `https://juninmd.github.io${base}`
const titulo = 'Blog do Antonio'
const descricao = 'Notícias, artigos, opiniões e ideias a partir dos meus projetos no GitHub. 100% escrito e revisado por IA.'

interface Arquivo { caminho: string; fm: Record<string, any>; conteudo: string }

function arquivos(dir = srcDir): Arquivo[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome)
    if (nome.startsWith('.') || nome === 'public' || nome === 'node_modules') return []
    if (statSync(caminho).isDirectory()) return arquivos(caminho)
    if (!nome.endsWith('.md')) return []
    const { data, content } = matter(readFileSync(caminho, 'utf8'))
    return [{ caminho: relative(srcDir, caminho).split('\\').join('/'), fm: data, conteudo: content }]
  })
}

const todos = arquivos()
// Post com `status: rascunho` não vira página, mesmo estando em docs/.
const rascunhos = todos.filter((a) => a.fm.status === 'rascunho').map((a) => a.caminho)
const ehPost = (a: Arquivo) => Boolean(a.fm.categoria && a.fm.date) && !a.caminho.endsWith('index.md')
const publicados = todos.filter((a) => ehPost(a) && a.fm.status !== 'rascunho')
const dia = (d: unknown) => new Date(d as string).toISOString().slice(0, 10)
const rota = (caminho: string) => caminho.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
const absoluta = (caminho: string) => site + caminho.replace(/^\//, '')
const capas = new Map(publicados.map((a) => [a.caminho, capaDe(a.fm, a.conteudo)]))

// Categoria sem post publicado sai do menu (a página continua existindo).
const comPosts = new Set(publicados.map((a) => a.fm.categoria))

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

const tipoImagem = (src: string) => (/\.jpe?g$/i.test(src) ? 'image/jpeg' : /\.webp$/i.test(src) ? 'image/webp' : 'image/png')
const tamanho = (src: string) => {
  try {
    return statSync(join(srcDir, 'public', src)).size
  } catch {
    return 0
  }
}

// RSS 2.0 com os 50 posts mais recentes: título, resumo, data, categoria e capa.
function feed(): string {
  const posts = [...publicados].sort((a, b) => dia(b.fm.date).localeCompare(dia(a.fm.date))).slice(0, 50)
  const itens = posts.map((a) => {
    const link = absoluta(rota(a.caminho))
    const capa = capas.get(a.caminho)
    const cat = categorias[a.fm.categoria as keyof typeof categorias]?.titulo ?? a.fm.categoria
    return [
      '    <item>',
      `      <title>${esc(a.fm.title)}</title>`,
      `      <link>${esc(link)}</link>`,
      `      <guid isPermaLink="true">${esc(link)}</guid>`,
      // Meio-dia de Brasília: a data do post não muda de dia em nenhum fuso do Brasil.
      `      <pubDate>${new Date(`${dia(a.fm.date)}T12:00:00-03:00`).toUTCString()}</pubDate>`,
      `      <category>${esc(cat)}</category>`,
      `      <description>${esc(a.fm.description)}</description>`,
      capa ? `      <enclosure url="${esc(absoluta(capa))}" type="${tipoImagem(capa)}" length="${tamanho(capa)}"/>` : '',
      '    </item>',
    ].filter(Boolean).join('\n')
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(titulo)}</title>
    <link>${esc(site)}</link>
    <description>${esc(descricao)}</description>
    <language>pt-BR</language>
    <atom:link href="${esc(site)}feed.xml" rel="self" type="application/rss+xml"/>
${itens.join('\n')}
  </channel>
</rss>
`
}

// Dados do post para buscadores (schema.org). A autoria por IA vai declarada aqui também.
function dadosDoPost(p: { nome: string; resumo: string; url: string; imagem: string; data: string; tags: string[] }): HeadConfig {
  const dados = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.nome,
    description: p.resumo,
    image: p.imagem,
    url: p.url,
    mainEntityOfPage: p.url,
    datePublished: p.data,
    inLanguage: 'pt-BR',
    keywords: p.tags.join(', '),
    creditText: 'Escrito e revisado por IA',
    publisher: { '@type': 'Person', name: 'Antonio', url: 'https://github.com/juninmd' },
    isPartOf: { '@type': 'Blog', name: titulo, url: site },
  }
  // `<` escapado: um título com `</script>` não fecha a tag.
  return ['script', { type: 'application/ld+json' }, JSON.stringify(dados).replace(/</g, '\\u003c')]
}

const rss = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M6.2 19.8a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4ZM4 4.4V7.5c6.9 0 12.5 5.6 12.5 12.5h3.1C19.6 11.4 12.6 4.4 4 4.4Zm0 5.8v3.1A6.7 6.7 0 0 1 10.7 20h3.1A9.8 9.8 0 0 0 4 10.2Z"/></svg>'

// O tema padrão do VitePress emite as fontes Inter (~650 KB) e pré-carrega a versão latina,
// mas o tema já troca --vp-font-family-base/mono por Newsreader e JetBrains Mono.
const semFontesInter = () => ({
  name: 'sem-fontes-inter',
  generateBundle(_opcoes: unknown, bundle: Record<string, unknown>) {
    for (const arquivo of Object.keys(bundle)) {
      if (/assets\/inter-[^/]+\.woff2$/.test(arquivo)) delete bundle[arquivo]
    }
  },
})

export default defineConfig({
  base,
  lang: 'pt-BR',
  title: titulo,
  description: descricao,
  appearance: 'dark',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: rascunhos,
  sitemap: { hostname: site },
  head: [
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@500;800;900&family=JetBrains+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap' }],
    ['meta', { name: 'theme-color', content: '#06080c' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['link', { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: titulo, href: `${site}feed.xml` }],
  ],
  // Prévia de link (Open Graph / Twitter) em toda página: o post leva a capa, o resto leva a imagem do blog.
  transformHead({ pageData }): HeadConfig[] {
    const fm = pageData.frontmatter
    const post = Boolean(fm.categoria && fm.date) && !pageData.relativePath.endsWith('index.md')
    const capa = capas.get(pageData.relativePath)
    const nome = fm.title && !fm.layout ? fm.title : titulo
    const url = absoluta(rota(pageData.relativePath))
    const resumo = pageData.description || descricao
    const imagem = absoluta(capa ?? '/previa.png')
    const tags: [string, string][] = [
      ['og:site_name', titulo],
      ['og:locale', 'pt_BR'],
      ['og:type', post ? 'article' : 'website'],
      ['og:title', nome],
      ['og:description', resumo],
      ['og:url', url],
      ['og:image', imagem],
      ['og:image:alt', capa ? `Imagem do post "${nome}"` : `${titulo}: histórias reais dos meus projetos no GitHub`],
    ]
    if (post) tags.push(['article:published_time', dia(fm.date)])
    return [
      ...tags.map(([property, content]): HeadConfig => ['meta', { property, content }]),
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      // O mesmo post responde com e sem `.html`: diz ao buscador qual endereço vale.
      ...(pageData.isNotFound ? [] : [['link', { rel: 'canonical', href: url }] as HeadConfig]),
      ...(post ? [dadosDoPost({ nome, resumo, url, imagem, data: dia(fm.date), tags: fm.tags ?? [] })] : []),
    ]
  },
  buildEnd(siteConfig) {
    writeFileSync(join(siteConfig.outDir, 'feed.xml'), feed())
  },
  markdown: {
    image: { lazyLoading: true },
    config: (md) => imagensComDimensoes(md, join(srcDir, 'public')),
  },
  vite: { plugins: [semFontesInter(), imagensWebp(join(srcDir, 'public'))] },
  themeConfig: {
    nav: [
      { text: 'Início', link: '/' },
      ...Object.entries(categorias)
        .filter(([slug]) => comPosts.has(slug))
        .map(([slug, c]) => ({ text: c.titulo, link: `/${slug}/` })),
      { text: 'Projetos', link: '/projetos' },
      { text: 'Sobre', link: '/sobre' },
    ],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
          modal: {
            displayDetails: 'Mostrar lista detalhada',
            resetButtonTitle: 'Limpar busca',
            backButtonTitle: 'Fechar busca',
            noResultsText: 'Nenhum resultado para',
            footer: {
              selectText: 'para selecionar',
              selectKeyAriaLabel: 'enter',
              navigateText: 'para navegar',
              navigateUpKeyAriaLabel: 'seta para cima',
              navigateDownKeyAriaLabel: 'seta para baixo',
              closeText: 'para fechar',
              closeKeyAriaLabel: 'escape',
            },
          },
        },
      },
    },
    outline: { label: 'Nesta página' },
    docFooter: { prev: 'Anterior', next: 'Próximo' },
    lastUpdated: { text: 'Atualizado em' },
    notFound: {
      title: 'PÁGINA NÃO ENCONTRADA',
      quote: 'O link que você seguiu não existe ou mudou de lugar.',
      linkLabel: 'Ir para a página inicial',
      linkText: 'Voltar para o início',
    },
    skipToContentLabel: 'Pular para o conteúdo',
    returnToTopLabel: 'Voltar ao topo',
    sidebarMenuLabel: 'Menu',
    darkModeSwitchLabel: 'Tema',
    lightModeSwitchTitle: 'Mudar para o tema claro',
    darkModeSwitchTitle: 'Mudar para o tema escuro',
    socialLinks: [
      { icon: 'github', link: 'https://github.com/juninmd' },
      { icon: { svg: rss }, link: `${site}feed.xml`, ariaLabel: 'Assinar o feed RSS' },
    ],
  },
})
