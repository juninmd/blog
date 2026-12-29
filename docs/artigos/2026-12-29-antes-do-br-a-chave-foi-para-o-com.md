---
title: "Antes do .br, a chave já tinha ido para o .com"
description: "Digitei um endereço de 28 caracteres no treta-aovivo e contei quem recebia a chave de API. Na versão de sexta foram 17 hosts. Na de sábado foi um, desde que eu não parasse para pensar."
date: 2026-12-29
categoria: artigos
formato: analise
repo: treta-aovivo
tags: [seguranca, api-key, react, tauri, llm, debounce]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/treta-aovivo
  - https://github.com/juninmd/treta-aovivo/commit/b21ae59
  - https://github.com/juninmd/treta-aovivo/commit/c0a09c9
  - https://github.com/juninmd/treta-aovivo/blob/85f9821/src/ui/ModelPicker.tsx
  - https://github.com/juninmd/treta-aovivo/blob/c0a09c9/src/core/pause.test.ts
  - https://github.com/juninmd/treta-aovivo/blob/c0a09c9/src-tauri/capabilities/default.json
  - https://www.rfc-editor.org/rfc/rfc6750#section-1.2
capa: /imagens/2026-12-29-antes-do-br-a-chave-foi-para-o-com/pausa-c0a09c9.png
---

O [treta-aovivo](https://github.com/juninmd/treta-aovivo) é meu app para acompanhar debate: transcreve ao vivo, separa quem falou pela voz, checa as afirmações na web e mantém um placar. Para pensar, ele usa o LLM que você quiser. Na tela de configuração você escolhe o provedor, cola a chave de API, informa o endereço, e o app busca sozinho a lista de modelos daquele servidor.

Esse "sozinho" existe desde o primeiro commit, de 24 de outubro. Bastava mudar o endereço ou a chave e um `useEffect` chamava `GET /models`, com a chave no cabeçalho. É cômodo: você termina de digitar e os modelos já estão lá.

Só que campo de texto não sabe quando você terminou. Para o React, cada letra é uma mudança.

## Vinte pedidos para um endereço

Para ver o tamanho disso, abri a tela real em três commits. O próprio repositório tem um modo que troca as partes do Tauri por versões de mentira, usado para gerar os prints do README. Acrescentei ali uma linha que anota cada pedido de lista de modelos. Nada saiu para a internet, e a chave era `sk-falsa-123`.

Deixei a chave preenchida, apaguei o endereço da OpenAI e digitei `https://ia.exemplo.com.br/v1`, uma tecla a cada 80 ms. É o que eu faria para apontar o app para um proxy meu. Na versão [85f9821](https://github.com/juninmd/treta-aovivo/blob/85f9821/src/ui/ModelPicker.tsx), da sexta, dia 25:

![Terminal com os 20 pedidos feitos pelo commit 85f9821 enquanto o endereço era digitado: todos com chave, de https://i até https://ia.exemplo.com.br/v1, passando por ia.exemplo.co e ia.exemplo.com; total de 17 hosts com a chave](/imagens/2026-12-29-antes-do-br-a-chave-foi-para-o-com/term-85f9821.png)

A maioria desses nomes não leva a lugar nenhum. `https://ia.exem` não existe, a consulta de DNS falha e a chave não chega a sair, porque o cabeçalho só vai depois da conexão criptografada.

Dois deles são diferentes. `.co` é o domínio da Colômbia e `.com` dispensa apresentação. Quem digita um endereço `.com.br` passa, letra por letra, por dois domínios que podem ter outro dono. Se houver um servidor com certificado válido em `ia.exemplo.com`, ele recebe um pedido bem-formado com a minha chave dentro. O HTTPS não ajuda aqui: ele garante que falei com `ia.exemplo.com`, e foi exatamente com ele que eu falei.

E chave de API é do tipo que vale para quem a tiver na mão. A [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750#section-1.2) define assim o token "bearer", que é o formato desse cabeçalho: quem tem a posse pode usar, sem provar mais nada.

Nada no repositório indica que alguma chave minha tenha ido parar em servidor alheio. Também não dá para descartar, já que o app não guarda histórico desses pedidos.

## Sexta: a chave que mudava de provedor

O primeiro conserto mirou um caso mais direto. Com a chave da OpenAI preenchida, trocar o provedor para Groq no menu mantinha a chave e listava os modelos do Groq com ela. Repeti no 85f9821 e aconteceu: um pedido para `api.groq.com`, com a chave que eu tinha digitado para a OpenAI.

O commit [b21ae59](https://github.com/juninmd/treta-aovivo/commit/b21ae59) passou a tratar a chave como propriedade do endereço. Trocou de provedor, o campo esvazia. Voltou, a chave antiga reaparece. E surgiu uma frase embaixo do campo: "A chave é enviada apenas para" tal host.

![Commit b21ae59 do treta-aovivo, de 25/12/2026: "fix(settings): never send a provider's API key to another host (#53)"](/imagens/2026-12-29-antes-do-br-a-chave-foi-para-o-com/b21ae59.png)

No meu teste, o pedido ao Groq passou a sair sem chave. Já a digitação do endereço continuou igual: vinte pedidos, 17 hosts. O título do commit diz "never", e a regra só valia para o menu.

## Sábado: esperar 600 ms

O [c0a09c9](https://github.com/juninmd/treta-aovivo/commit/c0a09c9), do dia seguinte, cuidou das teclas. A lista só é pedida depois de 600 ms sem digitação, e uma tecla nova cancela o pedido anterior. Um endereço incompleto, como `https://`, nem tenta. E `http://` para outra máquina vai sem a chave, com aviso na tela. Esse último é uma segunda tranca: a [lista de permissões](https://github.com/juninmd/treta-aovivo/blob/c0a09c9/src-tauri/capabilities/default.json) do app já recusava `http://` fora da própria máquina.

![Commit c0a09c9 do treta-aovivo, de 26/12/2026: "fix(settings): stop sending the API key to every half-typed address (#55)"](/imagens/2026-12-29-antes-do-br-a-chave-foi-para-o-com/c0a09c9.png)

| O que eu fiz | 85f9821 | b21ae59 | c0a09c9 |
| --- | --- | --- | --- |
| Digitar o endereço sem parar | 17 hosts com a chave | 17 hosts | **1 host** |
| Digitar a chave (12 caracteres) | 12 pedidos | 12 pedidos | **1 pedido** |
| Trocar OpenAI por Groq no menu | chave da OpenAI vai junto | **sem chave** | **sem chave** |

Para quem digita rápido, resolvido. Mas o teste automático do commit também digita rápido: uma tecla a cada 80 ms, sempre no mesmo ritmo, como o meu. Ninguém digita assim um endereço que está copiando de outra janela.

## E se eu parar no .com?

Refiz o teste no c0a09c9 com uma pausa. Digitei `https://ia.exemplo.com`, esperei um segundo, como quem confere o resto no e-mail, e completei com `.br/v1`. Foram dois pedidos, os dois com a chave. O primeiro, para o `.com`.

![Tela de configuração do treta-aovivo no commit c0a09c9: endereço parado em https://ia.exemplo.com, chave preenchida, a frase "A chave é enviada apenas para ia.exemplo.com." e, no rodapé, "2 modelos em https://ia.exemplo.com/models"](/imagens/2026-12-29-antes-do-br-a-chave-foi-para-o-com/pausa-c0a09c9.png)

A frase sob a chave está correta e não me protege. Ela acompanha o que está no campo, então vai dizendo "apenas" para cada host novo, um de cada vez. Os dois modelos listados no rodapé são do servidor de mentira.

Também testei os extremos do ritmo. Com 300 ms entre as teclas, um pedido só. Com 650 ms, os vinte de volta. Quem cata milho está na versão de sexta.

E tem a parte que nem depende de pausa. A chave que eu usei era a da OpenAI. Apaguei o endereço à mão, escrevi outro, e ela foi junto para o servidor novo. Pelo menu, a chave pertence ao host. Pelo teclado, pertence ao campo.

## Pausa não é permissão

Os 600 ms resolvem muito bem o problema para o qual esse tipo de espera costuma ser usado: não fazer vinte pedidos quando um basta. Para uma busca, errar o momento custa uma consulta inútil. Aqui o pedido carrega um segredo, e o silêncio do teclado virou autorização para enviá-lo.

Eu faria diferente em dois pontos, e nenhum deles está no código hoje:

- **Listar sem chave não precisa de cerimônia; com chave, precisa de um gesto.** O botão "Atualizar lista" já existe. Para um host que ainda não recebeu aquela chave, ele deveria ser o único caminho. Sair do campo também serviria, com um risco menor que o do relógio.
- **Editar o host à mão deveria seguir a regra do menu.** O `withPreset` do b21ae59 já sabe que chave tem dono. Falta a edição do endereço passar por ele: mudou o host, o campo da chave esvazia. Mudar só o caminho, de `/v1` para `/api/v1`, não precisa limpar nada.

Enquanto isso não muda, dá para contornar pela ordem: primeiro o endereço inteiro, colado de preferência, depois a chave. Com o campo da chave vazio, os pedidos do meio do caminho não levam segredo nenhum. A tela, por sinal, mostra a chave antes do endereço.
