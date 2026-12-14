// Imagem de capa de um post: usada no destaque da home e na prévia de link (og:image).
// Ordem: `capa:` do frontmatter; senão o primeiro cartão de commit citado no texto
// (`<sha>.png`, gerado em 1200×630, o tamanho padrão de prévia); senão a primeira imagem
// que não seja print de celular (`ui-*.png`, estreito demais para prévia); por último, qualquer imagem.
export function capaDe(fm: Record<string, any>, conteudo: string): string | undefined {
  if (typeof fm.capa === 'string' && fm.capa) return fm.capa
  const imagens = [...conteudo.matchAll(/!\[[^\]]*\]\((\/imagens\/[^)\s]+)\)/g)].map((m) => m[1])
  return (
    imagens.find((src) => /\/[0-9a-f]{7,40}\.png$/.test(src)) ??
    imagens.find((src) => !/\/ui-[^/]+$/.test(src)) ??
    imagens[0]
  )
}
