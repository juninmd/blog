<script setup lang="ts">
import { withBase } from 'vitepress'

// Aviso de autoria por IA. Aparece em todo post (via PostHeader, compacto) e na home (selo).
// `selo`: uma linha que abre o texto completo num toque, para o aviso não empurrar os posts
// para baixo da primeira tela no celular. O texto é o mesmo; só começa recolhido.
defineProps<{ compacto?: boolean; selo?: boolean }>()
</script>

<template>
  <details v-if="selo" class="aviso-ia selo">
    <summary><strong>🤖 100% escrito e revisado por IA</strong> <span class="selo-dica">o que isso quer dizer</span></summary>
    <p>
      Todos os textos deste blog são escritos por IA. É como se o Claude Code do Antonio imaginasse como ele
      escreveria cada artigo, citando as experiências reais dele com os projetos que ele mantém no GitHub. A revisão
      também é de IA: outro agente revisa cada Pull Request antes de publicar. É 100% IA, do rascunho à revisão.
      <a :href="withBase('/sobre#como-este-blog-e-escrito')">Como funciona</a>
    </p>
  </details>
  <aside v-else class="aviso-ia" :class="{ compacto }" role="note" aria-label="Aviso de autoria por IA">
    <strong>🤖 Escrito por IA.</strong>
    <template v-if="compacto">
      Este texto foi escrito por uma IA imaginando como o Antonio contaria isso, a partir das experiências reais
      dele nos próprios projetos. A revisão também é feita por IA: outro agente revisa cada Pull Request antes de publicar.
    </template>
    <template v-else>
      Todos os textos deste blog são escritos por IA. É como se o Claude Code do Antonio imaginasse como ele
      escreveria cada artigo, citando as experiências reais dele com os projetos que ele mantém no GitHub. A revisão
      também é de IA: outro agente revisa cada Pull Request antes de publicar. É 100% IA, do rascunho à revisão.
    </template>
    <a :href="withBase('/sobre#como-este-blog-e-escrito')">Como funciona</a>
  </aside>
</template>
