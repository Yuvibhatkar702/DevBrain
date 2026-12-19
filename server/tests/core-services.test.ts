import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { TodoService } from '../src/services/todo.service.js';
import { AiService } from '../src/services/ai.service.js';
import { env } from '../src/config/env.js';

describe('TodoService', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('rejects creating a duplicate active task for the same topic', async () => {
    const service = new TodoService();
    const repo = (service as any).repo;
    mock.method(repo, 'findDuplicateTopic', async () => ({ _id: 'existing-id', title: 'Study React' }));

    await assert.rejects(
      () => service.create('user-1', { title: 'Study React', topic: 'topic-1' }),
      (err: any) => err.statusCode === 400 && /already in your active study plan/i.test(err.message)
    );
  });

  it('sets a default scheduledDate when creating a task without one', async () => {
    const service = new TodoService();
    const repo = (service as any).repo;
    let capturedPayload: any;
    mock.method(repo, 'findDuplicateTopic', async () => null);
    mock.method(repo, 'create', async (data: any) => {
      capturedPayload = data;
      return { _id: 'todo-1', ...data };
    });

    const created = await service.create('user-1', { title: 'Review Binary Search' });
    assert.equal(created.title, 'Review Binary Search');
    assert.ok(capturedPayload.scheduledDate instanceof Date);
  });

  it('delegates carryForward to todoRepo.carryForwardPastIncomplete', async () => {
    const service = new TodoService();
    const repo = (service as any).repo;
    mock.method(repo, 'carryForwardPastIncomplete', async () => 3);

    const modified = await service.carryForward('user-1');
    assert.equal(modified, 3);
  });
});

describe('AiService', () => {
  const originalFetch = globalThis.fetch;
  const originalProvider = env.AI_PROVIDER;
  const originalKey = env.AI_API_KEY;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    env.AI_PROVIDER = originalProvider;
    env.AI_API_KEY = originalKey;
    mock.restoreAll();
  });

  it('retries without response_format when jsonMode triggers a 400 and parses wrapped JSON', async () => {
    env.AI_PROVIDER = 'local';
    let callCount = 0;
    const bodies: any[] = [];

    globalThis.fetch = (async (_url: any, init: any) => {
      callCount += 1;
      bodies.push(JSON.parse(init.body));

      if (callCount === 1) {
        return new Response('response_format not supported', { status: 400 });
      }

      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  'Here is your plan:\n```json\n{"tasks":[{"title":"Practice Merge Sort","subjectName":"Java","priority":"high"}]}\n```',
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    const tasks = await AiService.generateStudyPlan({
      subjects: [{ name: 'Java', incompleteTopics: ['Merge Sort'] }],
      existingTasks: [],
    });

    assert.equal(callCount, 2);
    assert.equal(bodies[0].response_format.type, 'json_object');
    assert.equal(bodies[0].response_format.schema.type, 'object');
    assert.equal(bodies[1].response_format, undefined);
    assert.equal(tasks.length, 1);
    assert.equal(tasks[0].title, 'Practice Merge Sort');
    assert.equal(tasks[0].priority, 'high');
  });

  it('serves the tutor locally when a configured hosted account runs out of credit', async () => {
    env.AI_PROVIDER = 'mistral';
    env.AI_API_KEY = 'test-placeholder';
    const requests: { url: string; headers: Headers }[] = [];
    globalThis.fetch = async (url, init) => {
      requests.push({ url: String(url), headers: new Headers(init?.headers) });
      if (requests.length === 1) return new Response(null, { status: 402 });
      return Response.json({ choices: [{ message: { content: 'Local answer' } }] });
    };
    assert.equal(await AiService.chatWithTutor('Biology', '', [{ role: 'user', content: 'What is a cell?' }]), 'Local answer');
    assert.equal(new URL(requests[0].url).hostname, 'api.mistral.ai');
    assert.equal(requests[1].url, env.AI_LOCAL_URL + '/chat/completions');
    assert.equal(requests[1].headers.has('Authorization'), false);
  });

  it('finishes a tutor request interrupted by a local model restart', async () => {
    env.AI_PROVIDER = 'local';
    let attempts = 0;
    globalThis.fetch = async () => {
      if (++attempts === 1) throw new TypeError('fetch failed', { cause: { code: 'UND_ERR_SOCKET' } });
      return Response.json({ choices: [{ message: { content: 'Recovered' } }] });
    };
    assert.equal(await AiService.chatWithTutor('Math', '', [{ role: 'user', content: 'What is a prime?' }]), 'Recovered');
    assert.equal(attempts, 2);
  });

  it('falls back to extractive smart notes when AI provider returns 402 billing error', async () => {
    globalThis.fetch = (async () => {
      return new Response('billing_no_api_budget_configured', { status: 402 });
    }) as typeof fetch;

    const smartPack = await AiService.generateSmartNotesFromDocument({
      title: 'Operating Systems Unit 2',
      rawText: `Process Scheduling
Scheduling: Selecting which ready process runs next on the CPU.
Context Switch: Saving the state of a process so another process can run.
Deadlock refers to a state where two or more processes wait indefinitely for resources held by each other.`,
    });

    assert.equal(smartPack.sourceMode, 'local-extractor');
    assert.equal(smartPack.title, 'Operating Systems Unit 2');
    assert.ok(smartPack.summary.length > 20);
    assert.ok(smartPack.structuredNotes.includes('## Process Scheduling'));
    assert.ok(smartPack.importantQuestions.length >= 2);
    assert.ok(smartPack.flashcards.length >= 2);
  });
});
