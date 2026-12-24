import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { MarkdownRenderer } from 'vitepress'

export interface Dimensoes { width: number; height: number }

// Largura e altura lidas do cabeçalho do arquivo (PNG e JPEG, os formatos usados nos posts).
export function lerDimensoes(b: Buffer): Dimensoes | undefined {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
  if (b.length < 4 || b.readUInt16BE(0) !== 0xffd8) return undefined
  // JPEG: anda de segmento em segmento até o quadro (SOF), que guarda altura e largura.
  for (let i = 2; i + 9 < b.length && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2)) {
    const m = b[i + 1]
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) }
    }
  }
  return undefined
}

// Põe width e height em toda imagem local do post. Com eles o navegador reserva o espaço
// antes de baixar o arquivo, e o texto não pula durante a leitura.
export function imagensComDimensoes(md: MarkdownRenderer, pastaPublica: string) {
  const original = md.renderer.rules.image!
  md.renderer.rules.image = (tokens, i, opcoes, env, self) => {
    const src = tokens[i].attrGet('src') ?? ''
    if (src.startsWith('/')) {
      try {
        const d = lerDimensoes(readFileSync(join(pastaPublica, decodeURIComponent(src))))
        if (d) {
          tokens[i].attrSet('width', String(d.width))
          tokens[i].attrSet('height', String(d.height))
        }
      } catch {
        // Imagem que não existe já é reprovada pelo `npm run validar`.
      }
    }
    return original(tokens, i, opcoes, env, self)
  }
}
