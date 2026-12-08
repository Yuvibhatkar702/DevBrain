import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { AiService } from '../src/services/ai.service.js';

describe('structured study responses', () => {
  afterEach(() => mock.restoreAll());

  it('rejects a quiz with an answer index outside the available options', async () => {
    const question = {
      question: 'Which planet is closest to the Sun?',
      options: ['Mars', 'Venus', 'Mercury', 'Earth'], correctIndex: 4, explanation: 'Mercury orbits closest.',
    };
    mock.method(globalThis, 'fetch', async () => Response.json({
      choices: [{ message: { content: JSON.stringify({ questions: Array(5).fill(question) }) } }],
    }));
    await assert.rejects(() => AiService.generateTopicQuiz({ topicTitle: 'Planets' }),
      (error: any) => error.statusCode === 502);
  });

  it('returns document-derived notes when generated JSON lacks required sections', async () => {
    mock.method(globalThis, 'fetch', async () => Response.json({
      choices: [{ message: { content: '{"title":"Water cycle"}' } }],
    }));
    const result = await AiService.generateSmartNotesFromDocument({
      title: 'Water cycle', rawText: 'Evaporation is the conversion of water from a liquid to a gas.',
    });
    assert.equal(result.sourceMode, 'local-extractor');
    assert.ok(result.flashcards.length);
    assert.ok(result.structuredNotes.includes('Evaporation'));
  });
});
