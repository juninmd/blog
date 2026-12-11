# Vídeo: Canto, o widget que virou quase um sistema operacional

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 6 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Cinco apps abertos e uma reunião começando. Eu descobria sempre um minuto atrasado.

**[Cena 2]** Então, em 9 de setembro, comecei o Canto: uma janelinha no canto da tela, com tarefas, notas, agenda e PRs. Tudo cifrado, sem conta, sem servidor.

**[Cena 3]** Tauri em vez de Electron. Instalador de 3,5 megas. O processo Rust usa 6,6 megas; o resto é a webview do sistema.

**[Cena 4]** O cofre: Argon2id deriva a chave da senha, AES-256-GCM cifra, e a chave só existe na memória enquanto o cofre está aberto.

**[Cena 5]** E aí a decisão polêmica: senha mínima de quatro caracteres. Por conveniência. Com o custo escrito: dez mil combinações, atacáveis offline.

**[Cena 6]** O bug do macOS: o aviso de reunião rodava dentro da webview, e a webview escondida dorme. O alerta nunca chegava.

**[Cena 7]** A correção: uma thread em Rust olha a agenda a cada 20 segundos. O que depende do relógio mora no nativo.

**[Cena 8]** A regra da janela: nenhuma origem remota. Avatar, capa de jogo, miniatura, tudo baixado em Rust e entregue como data URL.

**[Cena 9]** E o widget cresceu. Steam, clima, trânsito, RSS, Gmail, 42 idiomas. 474 commits, mais de 300 com o Claude.

**[Cena 10]** A defesa: toda aba nova nasce desligada.

**[Cena 11]** Por último, um servidor MCP: meus agentes agora leem minha agenda, só pelo localhost, com token.

**[Cena 12]** Três lições. E uma pergunta aberta: quando parar? Por enquanto, o canto da tela continua me avisando da reunião.

## Storyboard

Paleta do blog ("Sódio"): fundo asfalto escuro, destaque em âmbar quente; o verde do Canto (#4ade80) aparece só nas telas do app. Tipografia sem serifa, grande.

1. **Caos.** Cinco janelas genéricas se empilhando e piscando; um relógio marca "+1 min" em âmbar. Texto: "5 apps. 1 reunião perdida."
2. **Nasce o Canto.** As cinco janelas encolhem e se fundem numa janelinha que desliza para o canto inferior direito. Data "09/09/2026" digitada.
3. **Leveza.** Duas barras de altura animadas: "Canto 3,5 MB" curta, "Electron típico" alta e desfocada. Depois um pizza-chart: fatia mínima "Rust 6,6 MB", o resto "webview do sistema".
4. **Cofre.** Cadeado em linhas: senha entra, passa por um bloco "Argon2id" (engrenagem pesada girando), vira chave, que fecha um cofre "AES-256-GCM". Chave some com efeito de partículas ao trancar.
5. **Quatro dígitos.** Campo de senha com 8 pontos que caem para 4. Contador "10.000" surge em âmbar; ao lado, um post-it "documentado" é colado.
6. **Webview dormindo.** Janela vai para a bandeja; um ícone "zzz" sai dela; o sino de reunião treme sem som (onda cortada).
7. **Rust acorda.** Uma engrenagem laranja com "a cada 20 s" gira ao lado da bandeja; o sino toca, notificação desce.
8. **Sem origem remota.** Avatares e capas vindos da internet batem num escudo "CSP"; uma seta passa por um bloco "Rust" e eles entram como "data:".
9. **Crescimento.** Ícones de abas brotam em sequência rápida ao redor da janelinha até cercá-la (efeito avalanche). Contador de commits rolando até 474.
10. **Desligadas.** Os ícones extras viram interruptores que se apagam um a um; sobra o widget original limpo.
11. **MCP.** Ícones genéricos de terminal se conectam à janelinha por linhas tracejadas, todas passando por um portão "127.0.0.1 + token".
12. **Fechamento.** As três lições em tela cheia, uma por vez; ponto de interrogação "quando parar?"; logo do blog e URL.

Assets: prints do README do canto-widget (docs/prints) apenas como textura desfocada; ícones genéricos, sem marcas de terceiros; trilha lo-fi.
