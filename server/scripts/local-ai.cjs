// Preloaded by the API process in development and production.
const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');
const { config } = require('dotenv');

for (const source of ['../.env', '../../.env']) {
  config({ path: path.resolve(__dirname, source) });
}

function supervise() {
  const endpoint = 'http://127.0.0.1:8081/v1';
  if ((process.env.AI_LOCAL_URL || endpoint).replace(/\/+$/, '') !== endpoint) return;
  const install = process.platform === 'win32' && process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'YuviStack') : null;
  const binary = process.env.AI_LLAMA_SERVER || (install && path.join(install, 'runtime', 'llama-server.exe'));
  const model = process.env.AI_GGUF_PATH || (install && path.join(install, 'qwen.gguf'));
  if (!binary || !model || !existsSync(binary) || !existsSync(model)) return;

  process.env.AI_LLAMA_MANAGED = 'true';
  const alias = process.env.AI_LOCAL_MODEL || 'devi-local';
  let child;
  let checking = false;
  async function ensureRunning() {
    if (child || checking) return;
    checking = true;
    try {
      // Reuse an existing service, including one still loading its model.
      await fetch(endpoint + '/models', { signal: AbortSignal.timeout(2500), redirect: 'error' });
    } catch (error) {
      if (error.cause?.code !== 'ECONNREFUSED') return;
      child = spawn(binary, ['-m', model, '--alias', alias, '--host', '127.0.0.1', '--port', '8081',
        '-c', '16384', '-np', '1', '--no-webui', '--cors-origins', 'http://127.0.0.1:8081', '--offline'],
        { windowsHide: true, stdio: 'ignore' });
      child.unref();
      child.on('error', err => console.warn('[local AI] Could not launch llama-server:', err.message));
      child.once('close', () => { child = undefined; });
    } finally {
      checking = false;
    }
  }
  void ensureRunning();
  setInterval(ensureRunning, 30_000).unref();
  process.once('exit', () => child?.kill());
}
supervise();
