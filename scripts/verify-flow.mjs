// Fluxo de ponta a ponta pelo binário compilado (build/index.js), como um cliente
// MCP faz. Roda dentro do runner do scripts/verify.compose.yml.
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

async function connect(knownHosts) {
  const client = new Client({ name: 'verify', version: '1.0.0' });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['build/index.js', '--host=127.0.0.1', '--port=2222', '--user=test',
      `--knownHosts=${knownHosts}`],
    // O usuário do container pede senha no sudo: sem ela o sudo-exec usa `sudo -n` e falha.
    env: { ...process.env, SSH_MCP_PASSWORD: 'secret', SSH_MCP_SUDO_PASSWORD: 'secret' },
    stderr: 'ignore',
  }));
  return client;
}

async function call(client, name, args) {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content.map((part) => part.text).join('');
  assert.ok(!result.isError, `${name} falhou: ${text}`);
  return text.trim();
}

async function assertUnknownHostRefused() {
  const client = await connect('/dev/null');
  const outcome = await client.callTool({ name: 'exec', arguments: { command: 'true' } })
    .then((r) => ({ failed: !!r.isError, text: JSON.stringify(r.content) }))
    .catch((err) => ({ failed: true, text: String(err.message) }));
  await client.close();
  assert.ok(outcome.failed, `host desconhecido foi aceito: ${outcome.text}`);
}

await assertUnknownHostRefused();

execSync('ssh-keyscan -p 2222 127.0.0.1 > /tmp/known_hosts 2>/dev/null');
const client = await connect('/tmp/known_hosts');

await call(client, 'exec', { command: 'mkdir -p /tmp/verify && cd /tmp/verify && export V=ok' });
assert.equal(await call(client, 'exec', { command: 'echo "$PWD $V"' }), '/tmp/verify ok');
assert.equal(await call(client, 'sudo-exec', { command: 'id -u' }), '0');

const launched = await call(client, 'exec', { command: 'sleep 1; echo done', detach: true });
const jobId = /jobId=(\w+)/.exec(launched)?.[1];
assert.ok(jobId, `sem jobId em: ${launched}`);
assert.equal(await call(client, 'job_status', { jobId, wait: 30 }), 'done');

await client.close();
console.log('fluxo: host desconhecido recusado, sessão persistente, sudo e job em background ok');
