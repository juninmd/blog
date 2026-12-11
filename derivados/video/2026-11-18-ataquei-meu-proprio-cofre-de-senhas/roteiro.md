# Vídeo: Ataquei meu próprio gerenciador de senhas

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 6 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Eu escrevi um gerenciador de senhas para largar o LastPass. Depois tentei roubar minhas próprias senhas.

**[Cena 2]** O Bunker: um cofre cifrado que sincroniza só pelo meu Google Drive. Sem servidor meu, sem conta nova.

**[Cena 3]** O cofre: AES-256-GCM, chave da senha mestra com 600 mil iterações de PBKDF2. Só o vault.enc sobe.

**[Cena 4]** Mas um cofre bem trancado não adianta se a porta da frente é a extensão do navegador.

**[Cena 5]** Ler código não prova que uma defesa aguenta. Então escrevi uma sonda que ataca a extensão rodando.

**[Cena 6]** Primeiro inimigo: uma página hostil. Cliques falsos, ícone invisível, mensagens diretas.

**[Cena 7]** Segundo inimigo: um ladrão de disco, procurando senha em texto puro no perfil fechado.

**[Cena 8]** E o teste do teste: desliguei duas correções. A sonda falhou. Agora sim eu confio nela.

**[Cena 9]** Resultado: 14 achados. Um crítico: a página clicava no ícone e lia a senha preenchida.

**[Cena 10]** Senha salva para github.io oferecida para o site de qualquer pessoa. Corrigido.

**[Cena 11]** No Firefox, a senha copiada nunca saía da área de transferência. Corrigido, 12 de 12 ataques barrados.

**[Cena 12]** O que fica: ataque o produto rodando, veja o teste falhar, escreva os riscos que aceitou.

## Storyboard

Paleta do blog ("Sódio"): fundo asfalto escuro, destaque em âmbar quente; o dourado do Bunker ("Bunker Midnight") aparece só nas telas do app. Tipografia sem serifa, grande. Achados em vermelho, correções em verde.

1. **Abertura.** Um mostrador de cofre genérico gira; uma mão em silhueta tenta abrir. Texto: "Tentei roubar minhas próprias senhas."
2. **Bunker.** Notebook, navegador e celular ligados por linhas a uma nuvem com um único arquivo "vault.enc".
3. **Cofre.** Senha entra num bloco "PBKDF2 × 600.000" (engrenagem pesada), vira chave, que tranca "AES-256-GCM".
4. **A porta.** Câmera recua: o cofre está trancado, mas ao lado há uma porta aberta rotulada "extensão".
5. **Sonda.** Terminal estilizado imprimindo linhas "PASS"/"FAIL" (texto genérico, sem print real).
6. **Página hostil.** Cursor fantasma clicando num ícone; ícone fica transparente, depois com recorte; um escudo "isTrusted" bloqueia.
7. **Ladrão de disco.** Pasta do perfil sendo copiada; uma lupa varre bytes; nada em texto puro aparece.
8. **Mutação.** Dois interruptores "correção" são desligados; o terminal fica vermelho "FAIL"; religados, verde.
9. **Achados.** Contador sobe até 14, empilhando etiquetas: 1 crítico, 5 altos, 4 médios, 4 baixos. Destaque para o crítico.
10. **Sufixos.** Chave com etiqueta "github.io" tentando abrir várias portas de subdomínios; só a exata abre.
11. **Firefox.** Área de transferência com "••••••" e um cronômetro "30 s" que no Firefox não para; correção zera o cronômetro. Placar "12/12".
12. **Fechamento.** As três lições em tela cheia, uma por vez; logo do blog e URL.

Assets: prints do README do bunker (docs/screenshots) apenas como textura desfocada; ícones genéricos de navegador, sem logotipos de terceiros; trilha eletrônica tensa.
