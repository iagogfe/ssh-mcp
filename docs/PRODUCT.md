# Produto: ssh-mcp

## O que é e para quem
Servidor MCP local que expõe um host remoto por SSH (Linux e Windows) a um agente de IA:
executar comandos (com ou sem sudo), manter sessão persistente via tmux, rodar jobs em
background e abrir túneis locais. Para quem opera servidores com um cliente MCP.

## Quem é o cliente (quem decide, quem usa)
- Decide: o mantenedor do fork (`iagogfe`) (inferido, confirmar).
- Usa: o próprio mantenedor e quem clonar o repositório público (inferido, confirmar).

## O que é sucesso
(inferido, confirmar)
- O agente roda comandos sem perder estado entre chamadas e sem travar a sessão.
- Nenhum segredo vaza e nenhum host não verificado é aceito por padrão.
- As definições das tools ocupam pouco contexto do agente.

## Ambientes
| Ambiente | URL | O que publica nele |
|---|---|---|
| Local | não tem URL (processo stdio ou socket Unix) | `npm run build` no clone |
| Staging | não existe | não se aplica |
| Distribuição | https://github.com/iagogfe/ssh-mcp | merge na `main`. Uma release dispara o workflow de publicação no npm (o README diz que o pacote não está no npm) |

## Princípios (decisões que valem para tudo)
(inferido do código e do histórico, confirmar)
- Padrão seguro: host key verificada, tmux obrigatório, falha com mensagem em vez de degradar calado.
- Segredo por variável de ambiente ou stdin.
- A descrição da tool não pode prometer o que o modo configurado não faz.
- O estado persistente mora no host remoto, não no processo MCP.

## Fora do escopo
(inferido, confirmar)
- Restringir o que o usuário SSH pode fazer: isso é papel do host.
- Interface web, multiusuário ou servidor MCP exposto na rede.
