# ssh-mcp

Cada linha deste arquivo existe porque um agente errou ou erraria isso. Errou de novo →
linha nova ou script. Linha que não previne erro → apagar. Conhecimento de feature vai
para `docs/`, lido quando a tarefa toca o assunto.

Servidor MCP local que dá a um agente um shell em um host remoto por SSH (Linux ou
Windows). Fork público de `tufantunc/ssh-mcp`. Detalhe em `docs/PRODUCT.md`.

## Comandos

- Instalar e compilar: `npm ci` (o `prepare` já compila). Só compilar: `npm run build`.
- Type check: `npx tsc --noEmit` (cobre só `src/`, o Vitest não checa tipo dos testes).
- Testes: `npm test`, com o sshd do `docker-compose.yml` na porta 2222 (ver README, "Testing").
- Tudo de uma vez, isolado: `bash scripts/verify.sh`.
- Não há lint nem formatter configurado: siga o estilo do arquivo que está editando.

## Verificação obrigatória

- Antes de dizer pronto: `scripts/verify.sh` com PASS (skill `verify` em `.claude/skills/`).
- Nunca teste contra servidor real: sshd descartável ou mock.

## Onde estão as coisas

- Produto e decisões: `docs/PRODUCT.md`. Modelo de ameaça: `docs/SECURITY.md`. Política de
  divulgação de vulnerabilidade: `SECURITY.md` na raiz.
- `src/index.ts` (config, conexão SSH, tools, `--listen`), `src/tmux.ts` (sessão persistente,
  só monta scripts, sem I/O), `src/tunnel.ts`, `src/output.ts`, `src/client-map.ts`,
  `src/connection-manager-cache.ts`.
- Merge na `main` não publica nada. Quem usa clona e compila. Publicar release dispara
  `.github/workflows/npm-publish.yml`: não crie release nem rode esse workflow sem pedido.

## Gotchas que já causaram erro

- Parte da suíte executa `build/index.js`: rode `npm run build` antes de `npm test`, senão
  testa o código antigo.
- Uma instância em execução pode estar usando o `build/` do clone principal. Desenvolva em
  worktree para não mudar o que ela executa no próximo restart.
- Repo público: nenhum nome de empresa, cliente, host, domínio interno ou IP privado em
  código, teste, fixture ou doc. Já foi preciso renomear funções e apagar planos (PR #20).
- CI verde não quer dizer CodeQL limpo: o job passa com alerta aberto. Olhe a aba Security.
- stdout é o JSON-RPC no modo stdio: log só com `console.error`.
- Zod remove chave não declarada. O parâmetro `client` fica sempre no schema, senão o
  comando roda calado no host fixado em vez do pedido.
- Socket aberto não é handshake pronto: abrir canal antes do ready derruba a conexão (PR #6).
- `sshd` recusa mais de `MaxSessions` canais. Retry só vale para canal recusado (o comando
  não chegou a rodar). Nunca repita comando após timeout ou queda.
- Exit code `undefined` (canal caiu) é erro, não sucesso (PR #8).
- O `jobId` só pode ser devolvido depois que o marcador do job existe no host, senão o
  `job_status` imediato responde "unknown jobId".
- Timeout no modo tmux sinaliza o grupo de processos do pane. Ctrl-C digitado descarta a
  fila de entrada e trava os comandos das outras sessões.
- Fechar conexão de propósito remove só os handlers do próprio manager: `removeAllListeners`
  apaga os de quem chamou, e log depois do fim do teste derruba o Vitest.
- Descrições das tools têm teto de bytes (`test/context-budget.test.ts`). Encurte o texto
  antes de pensar em subir o teto.

## Regras de arquitetura

- Argumento de tool nunca é interpolado sem escape em linha de shell. Segredo vai por stdin
  ou variável de ambiente, nunca na linha de comando remota.
- Verificação de host key fica ligada por padrão. `--insecureHostKey` é opt-out explícito.
- Encaminhamento de porta escuta só em loopback, nunca em `0.0.0.0`.
- Actions e imagens nos workflows ficam fixadas por SHA ou digest. Destino de rede novo no
  publish precisa entrar em `allowed-endpoints`.

## Tarefas: Linear

Time Labs (`LAB`), projeto `ssh-mcp` (id `35058b37-21ef-4820-ad27-add023a7012a`).
Todo trabalho tem card antes de começar. Card vai para In Progress quando o agente
começa, e para Done com o link da PR quando o merge entra. Branch e título da PR levam
o id (`LAB-123`). Texto do card em português simples: o board pode ser mostrado ao cliente.

## Padrões de código

- Functions 4-20 lines, files under 500 lines, one responsibility per function and module.
- Names specific and unique (<5 grep hits). Avoid `data`, `handler`, `Manager`.
- Explicit types: no `any`, no `Dict`, no untyped functions. No duplication.
- Early returns, max 2 indentation levels. Errors include the offending value and expected shape.
- Comments say WHY, never WHAT. Keep existing comments on refactor. Cite issue/SHA when a
  line exists because of a bug. Docstring on public functions: intent + one usage example.
- Every new function gets a test, every bug fix a regression test. Mock external I/O with
  named fakes. Tests F.I.R.S.T. Single command: `npm test`.
- Inject dependencies by parameter, wrap third-party libs behind a thin owned interface.
- Follow the framework's conventions, small modules over god files.
- Formatter: none configured. Logging: plain text on stderr via `console.error` (not
  structured JSON yet).

## Continuous Learning

Mistake, wrong assumption, failed command or user correction → find the root cause. If it
will recur, add one concise rule: errors go to "Gotchas" here, feature knowledge to `docs/`.
Improve an existing rule instead of duplicating it. Skip one-off incidents. Over ~150 lines:
move feature knowledge to `docs/` and consolidate.
