# Vídeo: Ser compatível com M.U.G.E.N é copiar até os defaults

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 5 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** Esse lutador carregou sem erro. Anda, pula, vira. Só não ataca.

**[Cena 2]** É o Ultimate MUGEN, meu motor de luta em Rust que roda personagens clássicos do M.U.G.E.N.

**[Cena 3]** Ele lê todos os formatos. Def, sff, air, cmd, cns, snd. E mesmo assim o soco não saía.

**[Cena 4]** O arquivo de estados comuns estava na raiz do pacote. Eu só procurava na pasta do personagem.

**[Cena 5]** Sem ele, sumia o mapa de comandos. Andar vinha de outro lugar. Atacar, não.

**[Cena 6]** Correção: dezessete linhas. Lição: "carregou" não quer dizer nada.

**[Cena 7]** O padrão se repete: tempo de defesa copiado do campo errado quando o arquivo fica em silêncio.

**[Cena 8]** F310 mais uma conta: eu jogava a letra fora e a conta virava zero.

**[Cena 9]** Miss, Dodge, duas imunidades, stateowner. Nenhum arquivo errado. Os defaults é que estavam.

**[Cena 10]** Mas nem tudo se copia: limite de câmera invertido é normalizado, não derruba a luta.

**[Cena 11]** E o que eu recuso fica escrito: ler disco, cenário 3D, música de tracker.

**[Cena 12]** O formato é o contrato escrito. O comportamento do programa original é o contrato que vale.

## Storyboard

| Cena | Visual | Texto na tela | Motion |
|---|---|---|---|
| 0 | Fundo escuro | Aviso de IA | Fade in/out 4 s |
| 1 | Silhueta pixel art andando em loop | "importou sem erro" | Botão de soco pisca, nada acontece |
| 2 | Logo do projeto + caranguejo do Rust | "Ultimate MUGEN" | Logo monta em blocos de pixel |
| 3 | Lista de extensões de arquivo | ".def .sff .air .cmd .cns .snd" | Extensões entram com check verde |
| 4 | Árvore de pastas: char/, raiz, data/ | "stcommon" | Lupa procura só em char/, arquivo brilha em data/ |
| 5 | Bloco "[Statedef -1]" se apagando | "sem mapa de comandos" | Bloco desfaz em pixels |
| 6 | Diff de 7 linhas verdes e 10 vermelhas | "17 linhas" | Contador sobe |
| 7 | Três campos encadeados hittime → slidetime → ctrltime | "default" | Seta errada risca, seta certa acende |
| 8 | Expressão F310+life%10 | "F310 → 0" | Letra F cai, conta vira zero |
| 9 | Quatro cartões de bug | "Miss · Dodge · NotHitBy · stateowner" | Cartões viram um a um |
| 10 | Câmera com limites cruzados | "normalizar" | Limites se destrocam |
| 11 | Tabela com carimbo "rejeitado por decisão" | "LoadFile · glTF · tracker" | Carimbo bate |
| 12 | Duas folhas: "escrito" e "vale" | Frase final | Folha "vale" sobe para frente; logo do blog |
