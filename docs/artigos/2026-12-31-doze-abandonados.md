---
title: "Doze abandonados em 2025, onze de volta em 2026"
description: "Voltei o relógio do Atlas para 31 de dezembro de 2025 e comparei com hoje. Os repositórios parados acordaram, mas metade recebeu primeiro um manual, não código."
date: 2026-12-31
categoria: artigos
formato: retrospectiva
repo: atlas
tags: [github, retrospectiva, agentes, manutencao, open-source]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/atlas
  - https://github.com/juninmd/atlas/commit/a893c31
  - https://github.com/juninmd/atlas/blob/3b7201c/src/core/analyze.ts
  - https://github.com/juninmd/atlas/blob/3b7201c/README.md
  - https://github.com/juninmd/Hakai/commit/badf66e
  - https://github.com/juninmd/Hakai/commit/4c0fcf3
  - https://github.com/juninmd/teresinha
capa: /imagens/2026-12-31-doze-abandonados/saude-dez-2026.png
---

O primeiro commit do `site-toninho` é de dezembro de 2015. O segundo, de janeiro de 2016. O terceiro, de 13 de janeiro de 2026.

Foram dez anos de intervalo. Só em 2026, o projeto recebeu 199 commits.

Fim de ano pede balanço, e eu tenho uma ferramenta para isso. O [Atlas](https://github.com/juninmd/atlas) lê os repositórios públicos de uma conta do GitHub e dá um status a cada um: ativo, manutenção, experimento ou abandonado. Ele nasceu em 11 de novembro, então não viu como o ano começou.

![Cartão do commit a893c31, de 11/11/2026, que criou o Atlas: catálogo e raio-X dos repositórios do GitHub no navegador, 62 arquivos](/imagens/2026-12-31-doze-abandonados/a893c31.png)

Resolvi mostrar. Clonei o histórico dos meus 92 repositórios públicos, peguei o último commit de cada um até 31 de dezembro de 2025 e entreguei essas datas ao app, com o relógio do navegador atrasado em um ano. Descrição e topics são os de hoje, porque o git não guarda os antigos. Isso não muda quem aparece como parado, que depende só da data.

## A mesma tela, com um ano de diferença

![Visão Saúde do Atlas com o relógio em 31/12/2025: 21 repositórios, 3 ativos, 6 em manutenção e 12 abandonados](/imagens/2026-12-31-doze-abandonados/saude-dez-2025.png)

Dos 21 repositórios que já tinham histórico, 12 estavam parados havia mais de um ano. O [Hakai](https://github.com/juninmd/Hakai), que apaga pastas teimosas do Windows, não recebia nada desde fevereiro de 2018. O `jwtg` tinha parado em 2019. O app de etanol ou gasolina, em 2021.

Agora a de hoje, com os dados reais da API:

![Visão Saúde do Atlas em 31/12/2026: 92 repositórios, 89 ativos, 1 experimento e 2 abandonados](/imagens/2026-12-31-doze-abandonados/saude-dez-2026.png)

São 89 ativos. Os dois "abandonados" receberam push nas últimas cinco semanas, mas estão arquivados, e para o Atlas arquivado conta como abandonado. Um deles é o `simple-apps`, que nasceu e foi arquivado em 2026. O outro é o único dos doze que terminou o ano no mesmo lugar. Volto a ele no fim.

Em commits, a diferença é difícil de acreditar:

| Período | Commits |
| --- | --- |
| 2015 a 2025, somados | 1.137 |
| 2026 | 22.084 |

Dos 1.137 antigos, 651 são de um robô atualizando uma imagem no meu perfil. Sobram 486 para onze anos de projetos pessoais. Só em 25 de dezembro de 2026 foram 653.

A conta tem limites. Inclui merges e só enxerga o que está público hoje: o que apaguei ou deixei privado ficou de fora. E número de commits não mede qualidade nem esforço.

Também não fui eu digitando 22 mil vezes. Um terço dos commits do ano traz o Claude na assinatura de coautoria, e outros 3.556 são do Jules, o agente do Google. É um piso, porque nem todo agente assina o que faz.

## Seis ganharam código, seis ganharam um manual

Fui olhar o primeiro commit de 2026 em cada um dos doze. Eles se dividem ao meio.

Seis foram acordados pelo Jules, entre 13 e 16 de janeiro, com mudança de verdade. O site do fotógrafo virou portfólio. O app de combustível ganhou calculadora, mapa e favoritos. A busca de imóveis trocou de interface.

Os outros seis acordaram em 28 de fevereiro com um arquivo de texto. No Hakai, foi este:

![Cartão do commit badf66e do Hakai, de 28/02/2026: criação do AGENTS.md por IA, um arquivo e 58 linhas](/imagens/2026-12-31-doze-abandonados/badf66e.png)

Um `AGENTS.md` explica a um agente como trabalhar no projeto. Oito anos de silêncio, e o primeiro sinal de vida foi um manual de instruções para quem ainda ia chegar.

A visita demorou. Em maio entraram workflows padronizados. Em julho, um deles perdeu o agendamento. O programa em si continuou igual até a metade de outubro, quando ganhou uma esfera de energia animada no terminal e a exclusão foi separada em um módulo próprio, com testes.

![Cartão do commit 4c0fcf3 do Hakai, de 16/10/2026: animação da esfera de energia no terminal, exclusão separada em módulo próprio e testes](/imagens/2026-12-31-doze-abandonados/4c0fcf3.png)

## O que o Atlas teria dito do Hakai

Passei o histórico do Hakai, dia por dia, pela função de status do Atlas, usando a data de cada commit como data de push e contando a descrição e os topics de hoje. O resultado:

- **até 27 de fevereiro:** abandonado;
- **de 28 de fevereiro a 30 de setembro:** ativo;
- **de 1º de outubro até o commit da esfera:** manutenção.

Ou seja, sete meses de selo verde sem uma linha alterada no programa. E o status caiu justamente duas semanas antes de alguém mexer nele.

Isso acontece porque a regra olha a data do último push e alguns sinais de cuidado, como licença, descrição e topics. Ela não pergunta *o que* foi enviado. Em 2020 isso quase não importava: eu só abria um repositório velho para mudar alguma coisa nele. Agora uma faxina automática passa por dezenas deles na mesma noite.

O melhor exemplo é o Dependabot. Em 5 de novembro, 70 repositórios receberam um workflow para aceitar as atualizações dele sozinho. No dia 20, 69 receberam outro commit removendo a novidade. Foram 139 commits para voltar quase ao ponto de partida, e cada um renovou por 90 dias a aparência de projeto vivo.

## A suspeita que não se confirmou

A essa altura eu esperava um final amargo: 89 quadradinhos verdes sustentados por robô trocando versão de workflow.

Então refiz a pergunta sem a faxina. Peguei os 64 repositórios que já existiam antes de outubro, porque os mais novos nem teriam tempo de sair do verde. Descartei os commits de bots e os que só mexiam em documentação, workflow, lockfile, manifesto ou configuração de ferramenta. Procurei o último que sobrava.

Em 63 dos 64, ele é de 24 de dezembro para cá. São correções, testes e telas. Minha peneira é grosseira, já que um teste novo passa por ela, mas o verde de hoje não é só tinta.

O Atlas acertou o retrato de dezembro e teria errado o de agosto. Para acertar os dois, ele precisaria mostrar duas datas: último push e última mudança no programa. A segunda custa caro. Hoje uma consulta lista até cem repositórios. Saber quais arquivos mudaram exige outras consultas para cada um, e sem token o GitHub libera 60 por hora. Eu colocaria essa data no botão de análise a fundo, que já gasta algumas consultas por repositório. Por enquanto é só uma vontade minha, não está no código.

## O décimo segundo

Falta o `teresinha`. É uma linha de comando de 2017 que instalava e atualizava o cliente do Teresa, a ferramenta de deploy do Luizalabs. Ele também passou pelo ano inteiro: ganhou manual em fevereiro, workflows em maio e até uma correção de verdade em outubro.

Hoje está arquivado, e o Atlas o pinta com a mesma cor de um ano atrás.

Só que a sugestão do próprio app para um repositório parado é "arquive o repositório ou retome a manutenção". Onze seguiram a segunda metade da frase. O `teresinha` seguiu a primeira. Em 2025 ele estava abandonado porque ninguém tinha decidido nada. Em 2026, alguém fechou a porta e apagou a luz.

Eu trocaria o nome dessa cor. Feliz ano novo para os outros noventa.
