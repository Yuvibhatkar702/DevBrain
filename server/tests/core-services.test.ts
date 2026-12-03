import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { TodoService } from '../src/services/todo.service.js';
import { AiService } from '../src/services/ai.service.js';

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

  afterEach(() => {
    globalThis.fetch = originalFetch;
    mock.restoreAll();
  });

  it('retries without response_format when jsonMode triggers a 400 and parses wrapped JSON', async () => {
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
    assert.deepEqual(bodies[0].response_format, { type: 'json_object' });
    assert.equal(bodies[1].response_format, undefined);
    assert.equal(tasks.length, 1);
    assert.equal(tasks[0].title, 'Practice Merge Sort');
    assert.equal(tasks[0].priority, 'high');
  });
});
