---
title: "Testando o audit-notifier sem cluster e sem Telegram"
description: "Um passo a passo para ver, na própria máquina, quais eventos de auditoria do Kubernetes viram alerta no audit-notifier: um curl sem bot, um Telegram de mentira numa dúzia de linhas de Python e vinte clientes travados para conferir o commit desta madrugada."
date: 2026-12-16
categoria: artigos
formato: tutorial
repo: audit-notifier
tags: [audit-notifier, kubernetes, auditoria, python, telegram, tutorial]
status: publicado
ia: true
autoria: ia
autor: Antonio
fontes:
  - https://github.com/juninmd/audit-notifier
  - https://github.com/juninmd/audit-notifier/blob/main/src/audit_notifier.py
  - https://github.com/juninmd/audit-notifier/commit/c0846f5
  - https://github.com/juninmd/audit-notifier/commit/b472885
  - https://github.com/juninmd/audit-notifier/commit/137aad6
  - https://github.com/juninmd/audit-notifier/commit/83b02f1
  - https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/
capa: /imagens/2026-12-16-testando-o-audit-notifier/c0846f5.png
---

O [audit-notifier](https://github.com/juninmd/audit-notifier) é um arquivo só de Python, sem nenhuma dependência fora da biblioteca padrão, que fica escutando o webhook de auditoria do kube-apiserver e manda para um chat do Telegram o que parece arriscado: `kubectl exec` num pod, alguém mexendo em RoleBinding, Secret lido em `kube-system`. O resto ele joga fora.

O problema de testar uma coisa dessas é que o caminho "de verdade" tem três peças que não estão na minha mesa quando eu quero só saber se uma regra funciona: um API server com `--audit-webhook-config-file`, uma política de auditoria que emita os estágios certos e um bot do Telegram com chat configurado. Este texto é o caminho curto. Dá para fazer tudo com `python3`, `curl` e um terminal, e no fim você sabe exatamente quais eventos viram mensagem.

Tudo abaixo eu rodei hoje, no `main` do repositório (commit `83b02f1`), com Python 3.13. O README fala em 3.12, que é o da imagem Docker; o código não usa nada que mude entre as duas.

## 1. Subir sem bot nenhum

Clone e rode o script direto. Não existe `pip install`, porque não tem o que instalar:

```bash
git clone https://github.com/juninmd/audit-notifier
cd audit-notifier
PORT=8099 python3 src/audit_notifier.py
```

Sem `TELEGRAM_BOT_TOKEN` ele sobe do mesmo jeito. Para ter o que mandar, salve um `EventList` com um único evento, um `exec` num pod do namespace `apps`, no formato que o apiserver posta (o exemplo completo está no README; o meu `exec.json` é aquele, com a data trocada). Aí é bater duas vezes no `/audit`:

![Saída real do terminal: /health responde healthy, dois POST do mesmo evento de exec respondem notified 0 e o log mostra dois avisos "Telegram env missing; notification skipped".](/imagens/2026-12-16-testando-o-audit-notifier/term-c0846f5.png)

Repare em duas coisas. A resposta diz `notified: 0`, porque nada chegou a lugar nenhum. E o aviso `Telegram env missing; notification skipped` aparece **duas** vezes, mesmo com o mesmo evento dentro da janela de deduplicação de 120 segundos.

Esse segundo aviso é o comportamento que eu mais queria ver, e ele não existia até novembro. A chave de deduplicação era gravada antes do envio e o `send_telegram` engolia qualquer erro. Resultado: uma falha passageira do Telegram silenciava aquele alerta pelo TTL inteiro e ainda contava como notificado. Desde o commit `c0846f5`, `send_telegram` devolve se a mensagem foi aceita, e um envio que falhou libera a chave para o próximo evento igual tentar de novo.

![Cartão do commit c0846f5, de 19/11/2026, no juninmd/audit-notifier: "fix(notify): do not deduplicate alerts that Telegram never received (#20)". O envio passa a informar a entrega e uma falha libera a chave de deduplicação.](/imagens/2026-12-16-testando-o-audit-notifier/c0846f5.png)

Sem bot, então, o teste do passo 1 serve para uma coisa só: provar que o serviço está de pé e que o corpo foi aceito. Para ver o texto dos alertas, precisa de um Telegram.

## 2. Um Telegram de mentira

A URL do Telegram está fixa no código (`https://api.telegram.org/bot.../sendMessage`), então não adianta apontar para um servidor local. O que dá para fazer é o mesmo truque dos testes do repositório: carregar o módulo pelo caminho e trocar a função `send_telegram` por uma que imprime. O `make_server` é exportado, então o servidor HTTP é o de verdade, com o mesmo handler, os mesmos limites e a mesma classificação. Só a última milha é falsa:

```python
# espiao.py
import importlib.util, sys
spec = importlib.util.spec_from_file_location("an", sys.argv[1])
an = importlib.util.module_from_spec(spec); spec.loader.exec_module(an)

def fake_send(text):
    print("----- telegram -----\n" + text, flush=True)
    return True

an.send_telegram = fake_send
srv = an.make_server("127.0.0.1", 8098)
print("espiao ouvindo em 8098", flush=True)
srv.serve_forever()
```

O `return True` importa: ele diz ao serviço que a entrega deu certo, e é isso que faz a deduplicação passar a valer. Se você devolver `False`, volta ao comportamento do passo 1.

Agora monte um lote que misture o que deveria e o que não deveria virar alerta. O meu tem nove eventos:

1. `exec` no pod `api-7d9f8c6b5-x2k4m`, estágio `RequestReceived`;
2. o mesmo `exec`, estágio `ResponseComplete`;
3. o mesmo `exec` de novo, 30 segundos depois, `RequestReceived`;
4. o service account do ArgoCD lendo `argocd-secret`;
5. eu lendo `argocd-secret`;
6. eu fazendo `watch` em `secrets` no namespace `argocd`;
7. um `patch` em `pods/status` no `kube-system`;
8. um `delete` de pod no `kube-system`;
9. um `delete` de pod no `apps`.

Este é o `lote.json` inteiro, um evento por linha, na ordem da lista:

```json
{"kind": "EventList", "apiVersion": "audit.k8s.io/v1", "items": [
  {"stage": "RequestReceived", "verb": "create", "user": {"username": "junin"}, "objectRef": {"resource": "pods", "subresource": "exec", "namespace": "apps", "name": "api-7d9f8c6b5-x2k4m"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:04:31.512Z"},
  {"stage": "ResponseComplete", "verb": "create", "user": {"username": "junin"}, "objectRef": {"resource": "pods", "subresource": "exec", "namespace": "apps", "name": "api-7d9f8c6b5-x2k4m"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:04:31.512Z"},
  {"stage": "RequestReceived", "verb": "create", "user": {"username": "junin"}, "objectRef": {"resource": "pods", "subresource": "exec", "namespace": "apps", "name": "api-7d9f8c6b5-x2k4m"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:05:02.100Z"},
  {"stage": "ResponseComplete", "verb": "get", "user": {"username": "system:serviceaccount:argocd:argocd-application-controller"}, "objectRef": {"resource": "secrets", "namespace": "argocd", "name": "argocd-secret"}, "sourceIPs": ["10.42.0.7"], "requestReceivedTimestamp": "2026-12-16T07:06:00Z"},
  {"stage": "ResponseComplete", "verb": "get", "user": {"username": "junin"}, "objectRef": {"resource": "secrets", "namespace": "argocd", "name": "argocd-secret"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:06:10Z"},
  {"stage": "ResponseComplete", "verb": "watch", "user": {"username": "junin"}, "objectRef": {"resource": "secrets", "namespace": "argocd"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:06:40Z"},
  {"stage": "ResponseComplete", "verb": "patch", "user": {"username": "junin"}, "objectRef": {"resource": "pods", "subresource": "status", "namespace": "kube-system", "name": "coredns-abc"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:07:00Z"},
  {"stage": "ResponseComplete", "verb": "delete", "user": {"username": "junin"}, "objectRef": {"resource": "pods", "namespace": "kube-system", "name": "coredns-abc"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:07:30Z"},
  {"stage": "ResponseComplete", "verb": "delete", "user": {"username": "junin"}, "objectRef": {"resource": "pods", "namespace": "apps", "name": "api-7d9f8c6b5-x2k4m"}, "sourceIPs": ["10.0.4.18"], "requestReceivedTimestamp": "2026-12-16T07:08:00Z"}
]}
```

Suba o espião num terminal e mande o lote de outro:

```bash
python3 espiao.py src/audit_notifier.py > espiao.log &
curl -s -X POST localhost:8098/audit -d @lote.json
grep -E "^(Operacao|Acao):" espiao.log
```

![Saída real do terminal: o POST com 9 eventos responde notified 4, e o log do Telegram falso mostra quatro mensagens: shell no container (create pods/exec), secrets lido em namespace sensível duas vezes (get e watch) e escrita em namespace sensível (delete pods).](/imagens/2026-12-16-testando-o-audit-notifier/term-lote.png)

Nove entram, quatro saem. Dá para conferir cada descarte olhando o código, e vale fazer isso uma vez, porque é aí que a ferramenta deixa de ser caixa-preta:

- **O 2 caiu por estágio.** Subrecursos interativos (`exec`, `attach`, `portforward`, `proxy`) só contam em `RequestReceived`: o alerta sai quando o shell abre, não quando fecha.
- **O 3 caiu por deduplicação.** A chave é um MD5 de `usuario:verbo:recurso/subrecurso:namespace:nome`, e o mesmo `exec` no mesmo pod dentro de 120 segundos é a mesma chave. O README avisa o lado ruim disso: uma segunda sessão no mesmo pod dentro da janela passa calada.
- **O 4 caiu por identidade.** Qualquer usuário começando com `system:serviceaccount:` ou `system:node:` é ignorado, senão o próprio ArgoCD me acordaria a cada sincronização.
- **O 6 entrou**, e isso é recente. Até o commit `137aad6`, só `get` e `list` contavam como leitura, então `kubectl get secrets -n argocd -w` despejava todos os valores sem alerta nenhum. Hoje `watch` está em `READ_VERBS`.
- **O 7 caiu por ruído.** `pods/status`, `events`, `endpoints` e `endpointslices` ficam de fora da regra genérica de escrita em namespace sensível; sem isso o `kube-system` falaria sozinho o dia todo.
- **O 9 caiu porque `apps` não é sensível.** A lista é fixa: `kube-system`, `monitoring`, `argocd` e `databases`. Apagar um pod do meu app não é incidente; apagar o CoreDNS é.

O texto de cada mensagem sai inteiro no log do espião. Rodando de novo com `GRAFANA_URL=https://grafana.example.internal` e `ARGOCD_URL=https://argocd.example.internal` (para não espalhar endereço de painel por aí), o primeiro alerta ficou assim:

```text
[HIGH] KUBERNETES AUDIT ALERT
Usuario: junin
Operacao: Shell direto no container
Acao: create -> pods/exec
Namespace: apps
Recurso: api-7d9f8c6b5-x2k4m
IP origem: 10.0.4.18
Quando: 16/12 07:04:31 UTC
Grafana: https://grafana.example.internal
ArgoCD: https://argocd.example.internal
```

Sem essas duas variáveis, os links saem com os padrões do código, que apontam para o meu cluster; no seu, defina as duas. O IP `10.0.4.18` é o do exemplo do README, não de uma máquina real.

## 3. Vinte clientes que param no meio

O passo 1 e o passo 2 testam a regra. Este testa o servidor, e ele existe por causa do commit desta madrugada.

Em novembro o serviço trocou `HTTPServer` por `ThreadingHTTPServer` (`b472885`): um lote com alguns alertas esperando até 10 segundos cada no Telegram travava o `/health`, e o pod podia ser reiniciado no meio do lote. Thread por requisição resolveu isso, mas abriu outra porta. O handler lia o corpo com `rfile.read(length)` sem timeout nenhum, então um cliente que anuncia `Content-Length: 100` e manda só metade prende uma thread para sempre. O limite de 10 MiB do corpo não ajuda em nada aqui: o problema não é tamanho, é silêncio.

Para ver, escrevi um `travado.py` que abre vinte conexões, manda o cabeçalho e meio JSON, espera cinco segundos e conta quantas o servidor fechou e quantas threads o processo tem (lendo `/proc/<pid>/task`). Rodei na versão anterior ao conserto e na atual, esta com `REQUEST_TIMEOUT_SECONDS=2` para o teste não demorar os 15 segundos do padrão:

![Saída real do terminal: antes do 83b02f1, 20 clientes travados deixam 0 conexões fechadas e 21 threads vivas; depois, com REQUEST_TIMEOUT_SECONDS=2, as 20 conexões são fechadas pelo servidor e sobra 1 thread.](/imagens/2026-12-16-testando-o-audit-notifier/term-83b02f1.png)

Antes: 21 threads, a principal mais uma por cliente parado, e nenhuma conexão encerrada. Depois: as vinte fechadas pelo servidor, uma thread sobrando. O `/health` respondeu nas duas versões, o que é justamente o que torna esse vazamento chato: a sonda de liveness não percebe nada enquanto a memória vai embora.

O conserto são seis linhas. `AuditHandler.setup` passa a definir `self.timeout = REQUEST_TIMEOUT` antes de chamar o `setup` da classe base, e o `StreamRequestHandler` aplica isso como timeout do socket. O valor vale por `recv`, não pela requisição inteira, então um apiserver lento mas vivo mandando um lote grande continua funcionando.

![Cartão do commit 83b02f1, de 16/12/2026, no juninmd/audit-notifier: "fix(http): drop clients that stall mid-request (#26)". Adiciona REQUEST_TIMEOUT_SECONDS, 15 s por padrão, como timeout de leitura do socket.](/imagens/2026-12-16-testando-o-audit-notifier/83b02f1.png)

## Depois disso, o cluster

Com os três passos verdes, o que falta é configuração, não código: o kubeconfig do webhook apontando para `http://audit-notifier.audit.svc:8080/audit`, a flag `--audit-webhook-config-file` no apiserver e uma `--audit-policy-file` que emita **os dois** estágios, `RequestReceived` e `ResponseComplete`. Esse último detalhe é o que mais engana: com uma política que só gera um estágio, metade das regras funciona e a outra metade fica muda, e nada no log avisa. Se no cluster aparecer alerta de RoleBinding e nunca de `exec`, comece por aí.

E mantenha o serviço só no endereço interno. O `/audit` não tem autenticação nem lista de IPs; qualquer coisa que alcance a porta consegue postar alerta falso no meu chat, e o README diz isso na seção de limitações.

Uma coisa que o teste do passo 3 me mostrou de brinde: o README ainda descreve o servidor como "single-threaded by design", com `HTTPServer`, e isso deixou de ser verdade desde o `b472885`. O código e os testes mudaram; aquela linha ficou para trás. Fica anotado para o próximo PR do repositório.
