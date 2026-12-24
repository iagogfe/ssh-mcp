# Segurança: ssh-mcp

Preset: médio (inferido, confirmar). Não há login, pagamento nem dado de cliente, mas o
servidor executa comando remoto, inclusive como root.

Divulgação de vulnerabilidade: `SECURITY.md` na raiz.

## O que protegemos
- Os hosts acessados e o que o usuário SSH (e o sudo) alcança neles.
- Senhas, chaves e variáveis `SSH_MCP_*`.
- O socket do `--listen`, que dá shell no host para quem conectar.

## Quem é o atacante
- Conteúdo malicioso que induz o modelo a passar argumento que escapa do comando previsto.
- Intermediário na rede se passando pelo host (MITM).
- Outro usuário local da máquina (socket, lista de processos, arquivos temporários).
- Outro usuário do host remoto (diretório de trabalho do tmux).
- Dependência ou action comprometida (cadeia de suprimentos).

## O que NÃO é preocupação aqui
- O cliente MCP rodar qualquer comando que o usuário SSH pode rodar: é a função da ferramenta.
- `sudo-exec` virar root quando o sudo do host permite (desligável com `--disableSudo`).
- `--insecureHostKey` desligar a verificação: opt-out explícito e avisado.
- LGPD, sessão web, CSRF, rate limit de login: não há aplicação web.
- Senhas fixas `test`/`secret` nos testes e compose: servem só a containers descartáveis.

## Regras
- Host key verificada por padrão (`known_hosts` ou fingerprint).
- Segredo nunca em stdout, stderr, resultado de tool ou lista de processos.
- Nenhum argumento de tool escapa do comando previsto (`description`, `maxBytes`, nomes).
- Túnel escuta só em loopback. Socket 0600 em diretório 0700.
- CI com Gitleaks, osv-scanner, Semgrep, CodeQL e Scorecard. Actions e imagens fixadas.

## Diferenças do preset
- Sem autorização por rota, hash de senha ou log de auditoria de admin: não há usuários.
- A mais: verificação de host key, escape de shell e higiene de segredo em `ps` (inferido, confirmar).
