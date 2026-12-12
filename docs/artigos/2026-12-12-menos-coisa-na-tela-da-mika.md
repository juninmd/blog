---
title: "Menos coisa na tela da Mika"
description: "Num commit de 7 de dezembro, a Mika perdeu 409 linhas de interface: sensores e humor saíram do HUD, o onboarding passou a mostrar só a etapa atual e a 'Central de Operações' virou 'Resumo'. Por que eu cortei, o que ficou de fora do corte e o que essa escolha ainda me cobra."
date: 2026-12-12
categoria: artigos
formato: decisao
repo: mika
tags: [mika, ux, interface, tauri, react, i18n, design]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/mika
  - https://github.com/juninmd/mika/commit/5cfdb58
  - https://github.com/juninmd/mika/tree/main/docs/design/jobs-redesign
  - https://github.com/juninmd/mika/blob/main/apps/desktop/src/renderer/src/components/hud/hud-policy.ts
  - https://github.com/juninmd/mika/blob/main/apps/desktop/src/renderer/src/components/wizard/WizardProgress.tsx
  - https://github.com/juninmd/mika/blob/main/apps/desktop/src/renderer/src/components/settings/SettingsOverviewDeck.tsx
  - https://github.com/juninmd/mika/blob/main/AGENTS.md
  - https://github.com/juninmd/mika/commit/0647a20
---

A Mika é uma companheira de mesa: um avatar VTuber que fica no canto da tela, escuta, olha o que está aberto, conversa por voz ou texto e usa ferramentas pedindo aprovação a cada ação. É um app Tauri (Rust no backend, React na interface) que roda inteiro no PC. O repositório público começou em 10 de novembro e já passou de 230 commits.

Com tanta coisa que ela sabe fazer, a tentação era mostrar tudo. E durante um mês eu mostrei. Cada sentido tinha um ícone, cada estado tinha uma pílula, cada etapa do onboarding tinha um nome e uma dica. Nada daquilo estava errado. O problema era estar tudo ali ao mesmo tempo, em cima de um personagem que deveria ser o centro da tela.

No dia 7 de dezembro saiu o commit que corta isso. Foi feito numa sessão do Claude Code e a mensagem resume o plano numa linha: "Menos elementos visíveis ao mesmo tempo". O saldo foi de 44 arquivos, 45 linhas adicionadas e 409 removidas.

![Commit 5cfdb58 da Mika, de 07/12/2026: "feat(ui): reduz a interface ao essencial (HUD, conversa, configurações, onboarding)", com 45 linhas adicionadas e 409 removidas em 44 arquivos](/imagens/2026-12-12-menos-coisa-na-tela-da-mika/5cfdb58.png)

O commit trouxe junto uma pasta, `docs/design/jobs-redesign`, com oito prints lado a lado, antes à esquerda e depois à direita. O README dela diz que os prints "podem ser removidos antes do merge". Não foram, e ainda bem: são eles que contam esta história melhor do que eu.

## O HUD parou de narrar

A tela principal é a Mika em pé, um orbe de presença em cima ("Ouvindo você") e uma barra de controles embaixo. Antes, logo abaixo do orbe, ficavam mais duas caixas: uma fileira de cinco ícones de sentidos, cada um com um pontinho de estado, e um cartão de humor com o rosto "Neutra" e uma barrinha colorida.

![Antes e depois da tela principal da Mika: à esquerda, abaixo do status "Ouvindo você", aparecem a fileira de sensores e o cartão de humor "Neutra"; à direita, só o status e a barra de controles](/imagens/2026-12-12-menos-coisa-na-tela-da-mika/antes-depois-01-principal.jpg)

A mudança de código é uma linha. O `hud-policy.ts` tem uma política para cada modo de fundo: transparente, semitransparente e sólido. Os dois primeiros já escondiam a telemetria quando nada estava acontecendo, porque o HUD flutua por cima do jogo de outra pessoa e não pode manchar a tela. O sólido era a exceção: "é dono de cada pixel da janela", então mostrava tudo. Agora o sólido também tem `telemetryAtRest: false`, e o comentário diz que sentidos, humor e custo abrem no hover.

A lógica que me convenceu é a seguinte: o fundo ser meu não quer dizer que a atenção de quem olha também seja. Se a pessoa está conversando com a Mika, o humor dela já aparece no rosto do avatar. Um cartão escrito "Neutra" do lado do rosto neutro é a mesma informação duas vezes.

## A conversa ficou com o que é dela

Na caixa de conversa havia cinco atalhos fixos embaixo do campo de texto: Tela, Jogo, Quem é?, Reage e Surpresa. Dois saíram ("Quem é?" e "Reage", que pediam para ela identificar e comentar o que estava na tela) e os outros três agora só aparecem com o campo vazio. O comentário no componente diz que sugestões são para página em branco: quando a pessoa começa a digitar, nada mais pede atenção.

![Antes e depois da conversa: à esquerda, com texto digitado, os atalhos Tela e Surpresa continuam visíveis e o aviso de erro diz "FALHA CRÍTICA"; à direita, só o campo de texto e o aviso "Algo deu errado"](/imagens/2026-12-12-menos-coisa-na-tela-da-mika/antes-depois-02-conversa.jpg)

Esse print mostra a outra metade do commit, que eu acho a mais importante: o tom. O aviso de erro do microfone dizia "FALHA CRÍTICA", em caixa alta, para um modelo de reconhecimento de fala que não tinha sido baixado. Modelo que falta baixar não é falha crítica, é um passo pendente. Virou "Algo deu errado". Na mesma leva, "INFORMAÇÃO" virou "Aviso", "CONCLUÍDO" virou "Pronto", "NUNCA coletado" virou "Nunca coletado" e "FALA DETECTADA" virou "Fala detectada". Um app que grita por qualquer motivo ensina a pessoa a ignorar o grito.

## Um nome por vez no onboarding

O assistente de primeira execução tem uma barra de progresso em segmentos, um para cada etapa: Idioma, Skin, Cérebro, Voz, Escuta, Memória, Olhos, Você, Pronta. Antes, todos os nomes ficavam visíveis embaixo da barra, alguns já cortados com reticências ("Memó…", "Olhos …") porque não cabiam.

![Antes e depois do onboarding na etapa de idioma: à esquerda, a barra de progresso lista os nomes de todas as etapas, alguns truncados; à direita, só aparece "Idioma" embaixo do primeiro segmento](/imagens/2026-12-12-menos-coisa-na-tela-da-mika/antes-depois-05-onboarding-inicio.jpg)

O comentário que ficou no `WizardProgress.tsx` é a melhor justificativa do commit inteiro: nove nomes ao mesmo tempo parecem um formulário, um nome parece um caminho. Os outros nomes não sumiram do DOM: passaram a ter a classe `sr-only`, então leitor de tela continua lendo a lista toda. O corte foi visual, não de acessibilidade.

Saíram também as dicas que apareciam no balão da Mika em cada etapa ("Etapa da voz: toque em 'Ouvir voz' para escutar antes de decidir"), os cartões de status no fim do assistente e o título "Setup concluído. Hora de abrir o palco.", que virou "Tudo pronto." com uma frase dizendo que dá para mudar qualquer escolha depois, em Configurações.

## A "Central de Operações" virou "Resumo"

A tela de Sistema abria com um título de painel de nave: "Central de Operações. Tudo o que a Mika sabe fazer, em um lugar só." Embaixo, quatro números (núcleo LLM, módulos alternáveis 8/10, ferramentas 31, tema), um bloco de status ao vivo do Ollama e uma grade de atalhos para cada área das configurações. Atalhos que repetiam o menu lateral que estava a dois centímetros dali.

![Antes e depois da aba Resumo das configurações: à esquerda, título "Central de Operações", quatro indicadores e um bloco de status ao vivo antes de Desempenho; à direita, título "Resumo", dois indicadores e Desempenho logo abaixo](/imagens/2026-12-12-menos-coisa-na-tela-da-mika/antes-depois-04-resumo.jpg)

Ficou "Resumo. Como a Mika está agora.", com o modelo em uso e o tema. O componente perdeu a contagem de módulos, a contagem de ferramentas, o status ao vivo e a navegação duplicada. E as Configurações deixaram de abrir nessa tela: se a aba Personagem existe, é ela que abre primeiro e não um painel de números.

As pílulas do cabeçalho de cada aba seguiram a mesma regra. Antes toda aba mostrava o grupo e um selo "Ativo" ou "Sempre ligado". Agora só aparece pílula quando o recurso está desligado. O estado normal não precisa de aviso; a exceção precisa.

## O que eu não deixei cortar

Tem uma tela no conjunto de prints em que o antes e o depois são quase iguais, e é de propósito: a confirmação de ação. Quando a Mika quer rodar uma ferramenta, aparece o aviso de ação irreversível, o nome da ferramenta, os detalhes técnicos, a contagem para negar sozinho e os quatro botões (Negar, Permitir, Permitir nesta sessão, Permitir sempre).

![Antes e depois do pedido de aprovação de ação: as duas versões mantêm o aviso de ação irreversível, os detalhes técnicos, a negação automática em 55 segundos e os quatro botões; só o título muda de "Confirmação Necessária" para "Confirme antes de continuar"](/imagens/2026-12-12-menos-coisa-na-tela-da-mika/antes-depois-07-aprovacao.jpg)

Só o título mudou, de "Confirmação Necessária" para "Confirme antes de continuar", que diz o que fazer em vez de anunciar um estado. Todo o resto ficou. Simplificar não é tirar fricção de onde a fricção é o produto. Num assistente que mexe no meu computador, a tela de aprovação tem que ser chata, e chata ela continua.

## O preço

Cortar tem custo, e eu prefiro anotar do que fingir que não tem.

Primeiro, informação que era de graça agora custa um gesto. Quem quer saber quantas ferramentas estão ao alcance do modelo precisa abrir a aba certa; quem quer ver os sentidos no modo sólido precisa passar o mouse. Para mim vale a troca, porque essas perguntas são de quem está depurando, e quem depura sabe onde procurar.

Segundo, a regra escrita ainda não alcançou o commit. O `AGENTS.md` da Mika, que é o que os agentes de código leem antes de mexer no projeto, continua descrevendo como referência de UI os cabeçalhos com `uppercase tracking-[0.12em]`. O commit trocou caixa alta por frase normal nos textos, mas o guia que orienta as próximas mudanças ainda ensina o estilo antigo. Se eu não acertar isso, a próxima sessão vai, com toda a boa vontade, recolocar o que eu tirei.

Terceiro, e mais honesto: a pressão para adicionar não acaba num commit. Quatro dias depois entrou a funcionalidade de rotinas agendadas, com "tela própria", aba nova no menu e ícone novo no mapa de ícones. É uma funcionalidade que eu queria e que faz sentido ter tela. Mas é exatamente assim que a "Central de Operações" nasceu: uma tela razoável de cada vez.

Por isso eu não penso nesse commit como "a Mika agora é minimalista". Penso nele como uma limpeza que vai precisar acontecer de novo, e os oito prints em `docs/design/jobs-redesign` viraram a régua. Quando a próxima tela nova entrar, a pergunta é se ela passaria naquele lado a lado: o que a pessoa vê de relance, e o que só aparece quando ela pede.
