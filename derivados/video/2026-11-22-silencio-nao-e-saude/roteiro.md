# Vídeo: Silêncio não é saúde

> **Aviso de IA (texto na tela na abertura e na descrição do vídeo):** "Roteirizado por IA a partir das experiências reais do Antonio com os projetos dele. Revisado por outro agente de IA."

Formato YouTube com motion graphics, narração do Antonio. Duração estimada: 4 minutos. Cenas descritas em storyboard.md.

**[Cena 1]** "Este pod não está triste." Check verde. Só que a ferramenta nem tinha olhado.

**[Cena 2]** É o why-is-my-pod-sad, minha CLI que junta describe, logs, eventos e probes num veredito.

**[Cena 3]** Eventos e logs vinham de uma função que engolia qualquer falha e devolvia nada.

**[Cena 4]** Sem permissão para listar eventos? Nada. Timeout? Nada. E nada virava "está tudo bem".

**[Cena 5]** A correção: guardar o motivo e avisar. Diagnóstico incompleto.

**[Cena 6]** E tinha mais: eventos herdados de um pod antigo com o mesmo nome.

**[Cena 7]** Probe de um sidecar acusando todos os containers do pod.

**[Cena 8]** Evidência de image pull que era qualquer evento com "Failed".

**[Cena 9]** Nenhum desses bugs travava. Todos davam uma resposta bonita e errada.

**[Cena 10]** Ferramenta de diagnóstico decide para onde você não vai olhar. E um exit code zero falso é um alerta que não dispara.

**[Cena 11]** Três regras: ausência tem motivo, evidência tem dono, teste o caso que parece saudável.

**[Cena 12]** Médico que não pediu o exame não diz que você está saudável. Ferramenta também não.

## Storyboard

| Cena | Visual | Texto na tela | Motion |
|---|---|---|---|
| 0 | Fundo escuro | Aviso de IA | Fade in/out 4 s |
| 1 | Terminal com "✔ Este pod não está triste" | "verde falso" | Check verde treme e racha |
| 2 | Logo 🩹 + quatro comandos kubectl | "4 comandos → 1 veredito" | Comandos convergem num cartão |
| 3 | Função `kubectlSoft` | "return null" | Erros caem num buraco preto |
| 4 | Cadeado e relógio | "sem permissão · timeout" | Ambos viram "nada", que vira check |
| 5 | Aviso amarelo `data-unavailable` | "Diagnóstico incompleto" | Aviso desliza por cima do check |
| 6 | Dois pods com o mesmo nome, uids diferentes | "uid" | Evento velho é barrado |
| 7 | Pod com três containers, um sidecar vermelho | "fieldPath" | Vermelho para de se espalhar |
| 8 | Lista de eventos filtrada | "só eventos de imagem" | Itens irrelevantes somem |
| 9 | Cinco cartões de bug | "#30 #31 #32 #33 #34" | Cartões viram um a um |
| 10 | Exit codes 0/1/2/3 | "0 falso = alerta mudo" | Sino de alerta silencia, depois toca |
| 11 | Três regras em lista | Regras | Entram uma a uma |
| 12 | Estetoscópio + terminal | Frase final | Logo do blog |
