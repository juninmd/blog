<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../posts.data'
import { categorias } from '../../categorias'

// `destaque`: o primeiro post da lista sai grande, com a capa (home).
const props = defineProps<{ categoria?: string; limite?: number; destaque?: boolean }>()

const lista = computed(() => {
  const filtrados = props.categoria ? posts.filter((p) => p.categoria === props.categoria) : posts
  return props.limite ? filtrados.slice(0, props.limite) : filtrados
})
const principal = computed(() => (props.destaque ? lista.value[0] : undefined))
const resto = computed(() => (principal.value ? lista.value.slice(1) : lista.value))

const nomeCat = (c: string) => categorias[c as keyof typeof categorias]?.titulo ?? c
const formatar = (d: string) =>
  d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
</script>

<template>
  <div class="post-list">
    <p v-if="!lista.length" class="pl-vazio">Nada publicado aqui ainda.</p>
    <a v-if="principal" :href="withBase(principal.url)" class="pl-card pl-destaque">
      <img v-if="principal.capa" :src="withBase(principal.capa)" alt="" width="1200" height="630" fetchpriority="high" />
      <span class="pl-meta">
        <span class="pl-cat">{{ nomeCat(principal.categoria) }}</span>
        <time :datetime="principal.data">{{ formatar(principal.data) }}</time>
        <span>Mais recente</span>
      </span>
      <strong class="pl-titulo">{{ principal.titulo }}</strong>
      <span v-if="principal.resumo" class="pl-resumo">{{ principal.resumo }}</span>
    </a>
    <a v-for="p in resto" :key="p.url" :href="withBase(p.url)" class="pl-card">
      <span class="pl-meta">
        <span class="pl-cat">{{ nomeCat(p.categoria) }}</span>
        <time :datetime="p.data">{{ formatar(p.data) }}</time>
      </span>
      <strong class="pl-titulo">{{ p.titulo }}</strong>
      <span v-if="p.resumo" class="pl-resumo">{{ p.resumo }}</span>
    </a>
  </div>
</template>
