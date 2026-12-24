<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as posts } from '../posts.data'
import { categorias } from '../../categorias'

// Fim do post: anterior e próximo em data, e até 3 posts com mais tags em comum.
// O site não tem sidebar, então o rodapé padrão do VitePress não mostra nada aqui.
const { page } = useData()
const url = computed(() => '/' + page.value.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, ''))
const i = computed(() => posts.findIndex((p) => p.url === url.value))
const atual = computed(() => posts[i.value])
// A lista vem do mais novo para o mais antigo.
const proximo = computed(() => (i.value > 0 ? posts[i.value - 1] : undefined))
const anterior = computed(() => (i.value >= 0 ? posts[i.value + 1] : undefined))

const relacionados = computed(() => {
  const a = atual.value
  if (!a) return []
  const vizinhos = new Set([proximo.value?.url, anterior.value?.url])
  return posts
    .filter((p) => p.url !== a.url && !vizinhos.has(p.url))
    .map((p) => ({ p, n: p.tags.filter((t) => a.tags.includes(t)).length + (a.repo && p.repo === a.repo ? 2 : 0) }))
    .filter((x) => x.n > 0)
    .sort((x, y) => y.n - x.n || y.p.data.localeCompare(x.p.data))
    .slice(0, 3)
    .map((x) => x.p)
})

// Tag que só este post usa não leva a lugar nenhum: fica como texto.
const quantos = (tag: string) => posts.filter((p) => p.repo && p.tags.includes(tag)).length

const nomeCat = (c: string) => categorias[c as keyof typeof categorias]?.titulo ?? c
</script>

<template>
  <nav v-if="atual" class="continue" aria-label="Continue lendo">
    <div v-if="atual.tags.length" class="cl-tags">
      <template v-for="t in atual.tags" :key="t">
        <a v-if="quantos(t) > 1" :href="withBase(`/projetos?tag=${encodeURIComponent(t)}`)" :aria-label="`${quantos(t)} posts com a tag ${t}`">#{{ t }} <small>{{ quantos(t) }}</small></a>
        <span v-else>#{{ t }}</span>
      </template>
    </div>
    <div class="cl-vizinhos">
      <a v-if="anterior" :href="withBase(anterior.url)" class="cl-viz">
        <small>← Anterior</small><strong>{{ anterior.titulo }}</strong>
      </a>
      <a v-if="proximo" :href="withBase(proximo.url)" class="cl-viz cl-prox">
        <small>Próximo →</small><strong>{{ proximo.titulo }}</strong>
      </a>
    </div>
    <template v-if="relacionados.length">
      <h2 class="cl-h">Do mesmo assunto</h2>
      <div class="post-list">
        <a v-for="p in relacionados" :key="p.url" :href="withBase(p.url)" class="pl-card">
          <span class="pl-meta"><span class="pl-cat">{{ nomeCat(p.categoria) }}</span><span>{{ p.repo ?? '' }}</span></span>
          <strong class="pl-titulo">{{ p.titulo }}</strong>
        </a>
      </div>
    </template>
    <p v-if="atual.repo" class="cl-projeto">
      <a :href="withBase(`/projetos#${atual.repo.toLowerCase()}`)">Todos os posts sobre {{ atual.repo }}</a>
    </p>
  </nav>
</template>
