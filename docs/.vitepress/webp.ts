import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

// Na publicação, troca os PNG dos posts por cópias WebP quase sem perda (a tela é a mesma, o
// arquivo fica bem menor). Os PNG continuam no ar: a prévia de link e o RSS usam eles, e o
// `npm run dev` também. O nome no texto do post não muda.
export function imagensWebp(pastaPublica: string) {
  // O VitePress faz dois builds (cliente e servidor) com o mesmo plugin: converte uma vez só.
  let conversao: Promise<Map<string, Buffer>> | undefined
  let webp = new Map<string, Buffer>()

  return {
    name: 'imagens-webp',
    apply: 'build' as const,
    enforce: 'post' as const, // o Vite já escreveu o endereço final das imagens
    async buildStart() {
      webp = await (conversao ??= converter(pastaPublica))
    },
    // Aqui, e não no fim do build, para o nome do arquivo JavaScript acompanhar a mudança.
    renderChunk: (codigo: string) => ({ code: trocar(codigo, webp), map: null }),
    generateBundle(this: { emitFile(f: object): void }) {
      for (const [caminho, source] of webp) this.emitFile({ type: 'asset', fileName: caminho.slice(1).replace(/\.png$/, '.webp'), source })
    },
  }
}

// Só troca o que foi convertido: PNG que não diminui continua como está.
export const trocar = (codigo: string, webp: ReadonlyMap<string, unknown>) =>
  codigo.replace(/(\/imagens\/[\w./%-]+)\.png/g, (tudo, caminho) => (webp.has(decodeURIComponent(tudo)) ? `${caminho}.webp` : tudo))

async function converter(pastaPublica: string): Promise<Map<string, Buffer>> {
  const nomes = readdirSync(join(pastaPublica, 'imagens'), { recursive: true, encoding: 'utf8' }).filter((n) => n.endsWith('.png'))
  const prontos = await Promise.all(
    nomes.map(async (nome) => {
      const png = readFileSync(join(pastaPublica, 'imagens', nome))
      const novo = await sharp(png).webp({ nearLossless: true, quality: 60 }).toBuffer()
      return [`/imagens/${nome.split('\\').join('/')}`, novo, novo.length < png.length] as const
    }),
  )
  return new Map(prontos.filter(([, , menor]) => menor).map(([caminho, novo]) => [caminho, novo]))
}
