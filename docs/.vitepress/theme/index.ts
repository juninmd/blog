import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import PostList from './components/PostList.vue'
import PostHeader from './components/PostHeader.vue'
import AvisoIA from './components/AvisoIA.vue'
import ContinueLendo from './components/ContinueLendo.vue'
import ProjetoLista from './components/ProjetoLista.vue'
import './tokens.css'
import './base.css'

export default {
  extends: DefaultTheme,
  // Cabeçalho do post (categoria, data, aviso de IA) antes do conteúdo; "continue lendo" depois.
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-before': () => h(PostHeader),
      'doc-after': () => h(ContinueLendo),
    }),
  enhanceApp({ app }) {
    app.component('PostList', PostList)
    app.component('AvisoIA', AvisoIA)
    app.component('ProjetoLista', ProjetoLista)
  },
} satisfies Theme
