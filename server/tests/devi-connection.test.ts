import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/config/env.js';
import { AiService } from '../src/services/ai.service.js';

const ask = () => AiService.chatWithTutor('React', '', [{ role: 'user', content: 'Explain React' }]);
const reply = (content: string) => Response.json({ choices: [{ message: { content } }] });
const original = { ...env };
const variables = { ...process.env };

describe('DEVI connections', () => {
  beforeEach(() => {
    for (const name of ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'AI_MODEL', 'AI_LOCAL_FALLBACK']) delete process.env[name];
    env.AI_PROVIDER = 'gemini';
    env.AI_API_KEY = 'test-key';
    env.AI_LOCAL_URL = 'http://127.0.0.1:8081/v1';
  });
  afterEach(() => {
    mock.restoreAll();
    Object.assign(env, original);
    process.env = { ...variables };
  });

  it('sends the latest question to Gemini with the provider key', async () => {
    process.env.GEMINI_API_KEY = 'specific';
    const fetchMock = mock.method(globalThis, 'fetch', async () => reply('A library'));
    assert.equal(await ask(), 'A library');
    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.match(String(url), /generativelanguage\.googleapis\.com/);
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer specific');
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, 'gemini-3.1-flash-lite');
    assert.equal(body.messages.at(-1).content, 'Explain React');
  });

  it('rejects missing credentials and unknown providers before sending notes', async () => {
    const fetchMock = mock.method(globalThis, 'fetch', async () => reply('unexpected'));
    env.AI_API_KEY = '';
    await assert.rejects(ask, /API key/);
    env.AI_PROVIDER = 'typo';
    await assert.rejects(ask, /unsupported/);
    assert.equal(fetchMock.mock.callCount(), 0);
  });

  it('does not mask an inaccessible hosted model with a localhost error', async () => {
    const fetchMock = mock.method(globalThis, 'fetch', async () => new Response('private', { status: 404 }));
    await assert.rejects(ask, /model access/);
    assert.equal(fetchMock.mock.callCount(), 1);
  });

  it('preserves quota errors if the optional fallback fails', async () => {
    process.env.AI_LOCAL_FALLBACK = 'true';
    let calls = 0;
    mock.method(globalThis, 'fetch', async () => new Response('', { status: ++calls === 1 ? 429 : 500 }));
    await assert.rejects(ask, { statusCode: 429 });
    assert.equal(calls, 2);
  });

  it('uses the local fallback without forwarding the hosted secret', async () => {
    process.env.AI_LOCAL_FALLBACK = 'true';
    let calls = 0;
    const fetchMock = mock.method(globalThis, 'fetch', async () => ++calls === 1 ? new Response('', { status: 503 }) : reply('local'));
    assert.equal(await ask(), 'local');
    const [url, init] = fetchMock.mock.calls[1].arguments;
    assert.equal(url, env.AI_LOCAL_URL + '/chat/completions');
    assert.equal(new Headers(init?.headers).has('authorization'), false);
  });

  it('keeps explicit local mode private even with hosted credentials', async () => {
    env.AI_PROVIDER = 'local';
    const fetchMock = mock.method(globalThis, 'fetch', async () => reply('local'));
    assert.equal(await ask(), 'local');
    assert.equal(fetchMock.mock.calls[0].arguments[0], env.AI_LOCAL_URL + '/chat/completions');
  });

  it('handles invalid responses and malformed history', async () => {
    mock.method(globalThis, 'fetch', async () => new Response('not JSON'));
    await assert.rejects(ask, { statusCode: 502 });
    await assert.rejects(() => AiService.chatWithTutor('React', '', [null]), { statusCode: 400 });
  });
});
