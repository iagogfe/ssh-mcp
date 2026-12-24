---
name: verify
description: Use antes de dizer que uma mudança neste repo está pronta, ao terminar uma feature, bug ou ajuste, ou quando pedirem para testar, validar ou conferir o servidor funcionando.
---

# Verify (ssh-mcp)

1. Confira `uptime` e `nproc`. Load acima de `nproc` → espere.
2. `bash scripts/verify.sh`. Tem que terminar com PASS. Precisa de Docker com Compose e de
   internet (imagens, `apk`, `npm ci`). Sobe um sshd descartável sem publicar porta, roda
   type check, a suíte completa e o fluxo real pelo `build/index.js`, e derruba tudo.
3. Nunca aponte testes ou verify para um servidor real.
4. Conferir à mão quando tocado:
   - Descrição ou schema de tool: `test/context-budget.test.ts` limita o tamanho total.
   - `--listen`: permissões do socket (0700 no diretório, 0600 no socket).
   - Workflows: só rodam no GitHub. Abra a PR e espere os checks, inclusive a aba Security
     (o job do CodeQL passa mesmo com alerta aberto).
5. Mudou o comportamento: confirme que o README descreve o que o binário faz agora.

Falhou → corrigir e rodar de novo. Não entregue com FAIL nem sem ter rodado.
