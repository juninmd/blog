<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../posts.data'

// Um bloco por repositório que já virou post (repositório principal, mesma regra do `npm run temas`).
// `#tag` no filtro mostra só os posts com aquela tag; é assim que as tags do fim de cada post chegam aqui.
const filtro = ref('')
onMounted(() => {
  const tag = new URLSearchParams(location.search).get('tag')
  if (tag) filtro.value = `#${tag}`
})
const projetos = computed(() => {
  const mapa = new Map<string, typeof posts>()
  for (const p of posts) if (p.repo) mapa.set(p.repo, [...(mapa.get(p.repo) ?? []), p])
  return [...mapa].map(([repo, lista]) => ({ repo, lista })).sort((a, b) => a.repo.localeCompare(b.repo, 'pt-BR', { sensitivity: 'base' }))
})
const visiveis = computed(() => {
  const f = filtro.value.trim().toLowerCase()
  if (!f) return projetos.value
  if (f.startsWith('#')) {
    const tag = f.slice(1)
    return projetos.value
      .map((x) => ({ ...x, lista: x.lista.filter((p) => p.tags.includes(tag)) }))
      .filter((x) => x.lista.length)
  }
  return projetos.value.filter((x) => x.repo.toLowerCase().includes(f) || x.lista.some((p) => p.titulo.toLowerCase().includes(f) || p.tags.some((t) => t.includes(f))))
})
const formatar = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
</script>

<template>
  <p class="pj-total">{{ projetos.length }} repositórios do GitHub que já viraram post.</p>
  <label class="pj-label" for="pj-filtro">Filtrar por projeto, título ou tag</label>
  <input id="pj-filtro" v-model="filtro" class="pj-filtro" type="search" placeholder="ex.: radar, senha, #rust" autocomplete="off" />
  <p v-if="!visiveis.length" class="pl-vazio">Nenhum projeto com “{{ filtro }}”.</p>
  <section v-for="x in visiveis" :id="x.repo.toLowerCase()" :key="x.repo" class="pj">
    <h2 class="pj-nome">
      {{ x.repo }}
      <a :href="`https://github.com/juninmd/${x.repo}`" target="_blank" rel="noopener">GitHub ↗</a>
    </h2>
    <ul>
      <li v-for="p in x.lista" :key="p.url">
        <a :href="withBase(p.url)">{{ p.titulo }}</a> <time :datetime="p.data">{{ formatar(p.data) }}</time>
      </li>
    </ul>
  </section>
</template>
