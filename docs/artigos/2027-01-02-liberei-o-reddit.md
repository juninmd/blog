---
title: "Liberei o Reddit e o firewall esqueceu o Instagram"
description: "Simulei um clique no Porteiro, meu bloqueador de sites para Windows. Tirar um serviço da lista zerou a camada de firewall dos outros, com o status dizendo ok."
date: 2027-01-02
categoria: artigos
formato: bug
repo: porteiro
tags: [windows, firewall, dns, rust, tauri, foco]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/porteiro
  - https://github.com/juninmd/porteiro/commit/b5610ec
  - https://github.com/juninmd/porteiro/commit/951e4da
  - https://github.com/juninmd/porteiro/blob/43ea46b/src-tauri/src/layers.rs
  - https://github.com/juninmd/porteiro/blob/43ea46b/src-tauri/src/firewall.rs
  - https://github.com/juninmd/porteiro/blob/43ea46b/src-tauri/src/blocklist.rs
  - https://learn.microsoft.com/en-us/previous-versions//bb727005(v=technet.10)
  - https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-R2-and-2008/dd734783(v=ws.10)
  - https://learn.microsoft.com/windows/security/operating-system-security/network-security/windows-firewall/rules
  - https://security.googleblog.com/2019/06/google-public-dns-over-https-doh.html
  - https://quad9.net/service/service-addresses-and-features/
capa: /imagens/2027-01-02-liberei-o-reddit/liberar-reddit.png
---

Dia 2 de janeiro é época de prometer menos rede social. Eu tenho um programa para isso: o [Porteiro](https://github.com/juninmd/porteiro), que fecha Instagram, Facebook, X e WhatsApp no Windows inteiro até alguém digitar a senha. Quem tenta, acertando ou errando, sai na foto da webcam.

Agora imagine que a promessa era rígida demais. O Reddit estava na lista, você precisa dele para trabalhar e resolve tirar só ele. Aba Sites, interruptor, senha.

![Tela Sites do Porteiro com Instagram, Facebook, Twitter, WhatsApp e Reddit ligados e a janela "Liberar Reddit em definitivo" pedindo a senha](/imagens/2027-01-02-liberei-o-reddit/liberar-reddit.png)

*Interface real do projeto, com dados de demonstração.*

O Reddit abre, como pedido. Só que, na simulação que rodei, a regra de firewall do Instagram foi embora junto. A do Facebook, a do X e a do WhatsApp também.

## Três trancas na mesma porta

O Porteiro não confia em uma barreira só. Ele usa três:

- o arquivo `hosts`, que faz `instagram.com` apontar para `0.0.0.0`;
- as políticas de Chrome, Edge, Brave e Firefox, que barram o endereço dentro do navegador;
- o Firewall do Windows, que corta a conexão pelo IP.

O firewall está ali por um motivo que as outras duas não cobrem. O comentário no topo do arquivo diz que é ele quem derruba o que já estava aberto, como o WhatsApp Web conectado na hora em que o tempo acaba. Mudar o nome no `hosts` não desliga uma conversa em andamento.

Mas firewall trabalha com número, e a lista do Porteiro é de nomes. Antes de criar as regras, ele precisa perguntar ao Windows qual é o IP de cada site. E essa pergunta só tem resposta útil enquanto o `hosts` ainda não mente. Por isso a ordem de bloqueio é firewall primeiro, `hosts` depois. A função que resolve os nomes até avisa: "Must run while the hosts block is NOT in place".

Quando a janela de liberação vence, a ordem funciona. O `hosts` estava limpo, os IPs chegam, as regras entram e só então os nomes são cortados.

## A limpeza que veio da revisão

Para não depender de uma consulta só, o Porteiro guarda os IPs que já aprendeu em `ips.json`. Na primeira versão, essa memória só crescia. Se você tirasse um site da lista, o endereço dele continuava barrado.

Uma revisão de segurança pegou isso em 11 de outubro, no mesmo dia em que o app nasceu, e o conserto entrou no pacote: se algum nome saiu da lista, apague a memória e aprenda tudo de novo.

![Cartão do commit b5610ec, de 11/10/2026, que fecha as falhas achadas pela revisão de segurança: 12 arquivos, 278 linhas a mais e 66 a menos](/imagens/2027-01-02-liberei-o-reddit/b5610ec.png)

```rust
let fresh = (self.resolve)(&bl.hosts, Duration::from_secs(4));
// Addresses learned for a host that is no longer blocked must stop being blocked with it.
if self.hosts.iter().any(|h| !bl.hosts.contains(h)) {
    self.ips.clear();
}
```

Faz sentido, até você lembrar quando alguém tira um site da lista: com o bloqueio ligado. O `hosts` antigo ainda está no lugar. O Porteiro pergunta o IP do Instagram e recebe `0.0.0.0`, resposta que ele próprio plantou. Endereço inválido é descartado, como deve ser. A memória acabou de ser apagada. Sobra uma lista vazia.

O teste que acompanha o conserto passa porque usa um resolvedor de mentira, que sempre devolve o IP certo. O `hosts` não participa da cena.

## Zero regras, tudo ok

Não tenho um Windows neste ambiente, então montei o pedaço que importa no Linux. O núcleo, a lista, a camada de firewall e a camada de `hosts` são os do commit `43ea46b`, o mais recente. Troquei três coisas: o `netsh` virou uma tabela de regras em memória, a captura de tela e webcam foi desligada e o resolvedor lê primeiro o arquivo `hosts`, como a [documentação antiga da Microsoft](https://learn.microsoft.com/en-us/previous-versions//bb727005(v=technet.10)) descreve. Os IPs das redes sociais são fictícios. As políticas de navegador ficaram de fora, porque dependem do registro do Windows.

![Terminal com a simulação em seis passos: 9 IPs no firewall com o Reddit na lista, 0 IPs depois de liberar o Reddit, 0 após dez minutos e após reiniciar, 8 depois de abrir e vencer uma janela de 1 minuto, e 9 com o Reddit de volta. O status diz firewall ok em todos, com zero violações registradas](/imagens/2027-01-02-liberei-o-reddit/simulacao.png)

De nove endereços para nenhum. Dez minutos de conferências não mudam nada, reiniciar o app também não, e o status continua "firewall ok".

O "ok" tem explicação. A conferência pergunta se todas as regras esperadas existem. Com zero regras esperadas, a resposta é sim. O vigia conta os convidados, não acha nenhum na lista e conclui que ninguém faltou.

Repeti a simulação sem a linha que apaga a memória, e os nove IPs ficaram, inclusive o do Reddit. Ou seja, a revisão trocou um endereço barrado a mais por todos os endereços barrados a menos.

Isso não abre o Instagram no Chrome: o `hosts` continuou bloqueando no teste, e as políticas não passam por esse código. Quem perde é o caso que dependia do número, como um programa que não consulta o `hosts` e não é um dos quatro navegadores. As duas regras que fecham a porta 853, do DNS criptografado, também são recriadas.

E a cura é estranha: liberar tudo por um minuto. Quando a janela vence, o `hosts` está limpo, a consulta funciona e as regras voltam. Foi o passo 5.

## O 8.8.8.8 entrou de carona

Na mesma saída há um número que não é rede social. Em 13 de outubro, o Porteiro passou a barrar também os servidores de DNS sobre HTTPS, para ninguém contornar o `hosts` consultando nomes por fora.

![Cartão do commit 951e4da, de 13/10/2026, com aplicativos personalizados, presets, anti-DoH, rotinas de foco e métricas: 16 arquivos alterados](/imagens/2027-01-02-liberei-o-reddit/951e4da.png)

Seis nomes entraram na lista, entre eles `dns.google` e `dns.quad9.net`. Como a lista alimenta o `hosts` e o firewall, o IP deles vira regra. Acontece que o Google atende o DNS criptografado [nos mesmos endereços do DNS comum](https://security.googleblog.com/2019/06/google-public-dns-over-https-doh.html), como o `8.8.8.8`. O Quad9 também divulga o [`9.9.9.9`](https://quad9.net/service/service-addresses-and-features/) para os dois usos.

A regra que o Porteiro cria não informa protocolo nem porta, e [sem protocolo o padrão do `netsh` é "any"](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-R2-and-2008/dd734783(v=ws.10)). Barrar o `8.8.8.8` assim barra tudo que vai para ele, inclusive a consulta de DNS comum.

Se o PC pergunta os nomes ao roteador, nada muda. Se alguém configurou `8.8.8.8` direto no Windows, minha leitura é que bloquear o Instagram derruba a navegação inteira. Falta confirmar isso num Windows de verdade. Como método contra distração, seria eficiente demais.

## Cada IP com seu dono

Os dois problemas saem do mesmo lugar: o `ips.json` guarda uma lista de nomes e uma lista de IPs, sem dizer qual é de qual. Sem esse vínculo, tirar o Reddit obriga a esquecer todo mundo.

Eu guardaria o endereço junto do nome. Saiu o Reddit, saem os IPs que só ele usava, e o resto fica sem precisar de consulta nova. Para os servidores de DNS, a regra valeria só na porta 443, que é a do HTTPS, e a 53 ficaria em paz. E uma camada de firewall com lista cheia de nomes e nenhum IP apareceria como falha no painel, que já sabe mostrar isso.

Até a publicação deste texto, nada disso estava no repositório. Se você usa o Porteiro e tirou algum site da lista com o bloqueio ligado, abra uma janela de um minuto e deixe vencer. E sorria: a liberação também sai com foto.
