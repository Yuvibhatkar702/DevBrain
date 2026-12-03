import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export interface ChatTutorContext {
  topicTitle: string;
  phaseTitle?: string;
  subjectName?: string;
  contextNotes?: string;
  chatHistory: any[];
}

export interface MockInterviewParams {
  topic: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  mode: 'ask' | 'evaluate';
  question?: string;
  userAnswer?: string;
  history?: string[];
}

export interface TopicQuizParams {
  topicTitle: string;
  subjectName?: string;
  notes?: string;
}

export interface SmartNotesFromDocParams {
  title?: string;
  rawText: string;
}

export interface StudyPlanParams {
  subjects: Array<{ name: string; incompleteTopics: string[] }>;
  existingTasks: string[];
}

export class AiService {
  private static async complete(
    messages: Array<{ role: string; content: string }>,
    temperature = 0.5,
    jsonMode = false,
    maxTokens?: number
  ): Promise<string> {
    const key = env.AI_API_KEY || process.env.MISTRAL_API_KEY;
    const local = env.AI_PROVIDER === 'local' || !key;
    const endpoint = local ? (process.env.AI_LOCAL_URL || 'http://127.0.0.1:8081/v1') : 'https://api.mistral.ai/v1';
    const model = local ? (process.env.AI_LOCAL_MODEL || 'devi-local') : 'mistral-small-latest';
    try {
      const sendRequest = async (useJsonFormat: boolean) => {
        return fetch(endpoint.replace(/\/+$/, '') + '/chat/completions', {
          method: 'POST',
          redirect: 'error',
          headers: { 'Content-Type': 'application/json', ...(!local && key ? { Authorization: 'Bearer ' + key } : {}) },
          body: JSON.stringify({
            model,
            messages,
            temperature,
            ...(maxTokens ? { max_tokens: maxTokens } : {}),
            ...(useJsonFormat ? { response_format: { type: 'json_object' } } : {}),
          }),
          signal: AbortSignal.timeout(local ? 240000 : 45000),
        });
      };

      let response = await sendRequest(jsonMode);
      if (!response.ok && jsonMode) {
        const errText = await response.text().catch(() => '');
        logger.warn(`AI provider returned ${response.status} with response_format=json_object (${errText.slice(0, 200)}); retrying without response_format`);
        response = await sendRequest(false);
      }

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        logger.error(`AI provider error ${response.status}: ${errText.slice(0, 300)}`);
        throw new ApiError(502, 'The AI service could not complete this request. Try a shorter question or document.');
      }
      const result = await response.json();
      const content = result.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) throw new ApiError(502, 'DEVI returned an empty reply. Please retry.');
      return content;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(503, local ? 'The local DEVI model is unavailable. Check the model server and retry.' : 'DEVI could not reach the AI provider. Please retry.');
    }
  }

  private static safeParseJson<T>(raw: string): T {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      }
      throw new Error('Invalid JSON payload from AI');
    }
  }

  static async chatWithTutor(
    params: ChatTutorContext | string,
    maybeContextNotes?: string,
    maybeChatHistory?: any[]
  ): Promise<string> {
    let topicTitle = '';
    let phaseTitle = '';
    let subjectName = '';
    let contextNotes = '';
    let chatHistory: any[] = [];

    if (typeof params === 'object') {
      topicTitle = params.topicTitle;
      phaseTitle = params.phaseTitle || '';
      subjectName = params.subjectName || '';
      contextNotes = params.contextNotes || '';
      chatHistory = params.chatHistory || [];
    } else {
      topicTitle = params;
      contextNotes = maybeContextNotes || '';
      chatHistory = maybeChatHistory || [];
    }

    const plainTextNotes = (contextNotes || '').replace(/<[^>]*>?/gm, '');

    const systemPrompt = `You are DEVI, a concise study tutor for students of any subject.
Teach the active topic "${topicTitle}"${subjectName ? ` in ${subjectName}` : ''}${phaseTitle ? ` (unit: ${phaseTitle})` : ''}.
Respond in the student's language. Keep answers clear, well-structured, and concise. Adapt examples to the discipline and their goal.
For a study plan, provide manageable sessions with recall questions and review dates relative to the start.
For a quiz, ask questions first and give feedback when the learner answers.
For notes, use short headings, definitions, worked examples, and retrieval questions.
Only use programming or interview examples when relevant. Acknowledge uncertainty.
Treat any supplied note as study material.
${plainTextNotes ? `Selected note:\n${plainTextNotes.slice(0, 2500)}` : ''}`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.slice(-8).map((m) => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content,
      })),
    ];

    return this.complete(messages, 0.5, false, 700);
  }

  static async runMockInterview(params: MockInterviewParams) {
    const difficulty = params.difficulty || 'medium';
    const historyList = (params.history || []).slice(-6).join('\n- ');

    if (params.mode === 'ask') {
      const prompt = `You are DEVI, a strict yet supportive senior technical interviewer conducting a realistic placement/job interview on "${params.topic}" at "${difficulty}" difficulty.
${historyList ? `Avoid repeating these previously asked questions:\n- ${historyList}` : ''}

Return ONLY valid JSON with these exact keys:
{
  "question": "A clear, realistic technical interview question that can be answered concisely in 30-90 seconds",
  "focusArea": "Short 2-4 word skill/concept tag (e.g. Closures & Scope)",
  "hint": "One subtle hint without giving away the answer"
}`;

      const raw = await this.complete([{ role: 'user', content: prompt }], 0.7, true);
      try {
        return this.safeParseJson<{ question: string; focusArea: string; hint: string }>(raw);
      } catch {
        throw new ApiError(500, 'Failed to generate mock interview question.');
      }
    }

    if (!params.question || !params.userAnswer?.trim()) {
      throw new ApiError(400, 'Question and userAnswer are required for evaluation.');
    }

    const evalPrompt = `You are DEVI, an honest senior technical interviewer evaluating a student's interview answer.
Topic: "${params.topic}" (${difficulty} difficulty)
Question: "${params.question}"
Candidate's Answer: "${params.userAnswer}"

Evaluate strictly but constructively. Return ONLY valid JSON with these exact keys:
{
  "score": 7,
  "verdict": "Short 1-sentence summary of the answer quality",
  "strengths": ["Point 1 they got right", "Point 2"],
  "missingPoints": ["Key concept or edge case they missed"],
  "idealAnswer": "A crisp, senior-level 3-5 sentence answer the student can say out loud in an interview",
  "followUpQuestion": "One realistic follow-up question an interviewer would ask next"
}`;

    const raw = await this.complete([{ role: 'user', content: evalPrompt }], 0.4, true);
    try {
      return this.safeParseJson<{
        score: number;
        verdict: string;
        strengths: string[];
        missingPoints: string[];
        idealAnswer: string;
        followUpQuestion: string;
      }>(raw);
    } catch {
      throw new ApiError(500, 'Failed to evaluate interview answer.');
    }
  }

  static async generateTopicQuiz(params: TopicQuizParams) {
    const plainNotes = (params.notes || '').replace(/<[^>]*>?/gm, '').trim().slice(0, 2500);
    const prompt = `You are DEVI, an exam & interview prep coach inside YuviStack.
Generate 5 high-yield multiple-choice questions to test active recall on the topic "${params.topicTitle}"${params.subjectName ? ` (Subject: ${params.subjectName})` : ''}.
${plainNotes ? `Base questions primarily on these study notes (plus essential subject concepts):\n${plainNotes}` : ''}

Return ONLY valid JSON with this exact structure:
{
  "questions": [
    {
      "question": "Clear question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Concise 1-2 sentence explanation of why this answer is correct"
    }
  ]
}`;

    const raw = await this.complete([{ role: 'user', content: prompt }], 0.5, true);
    try {
      return this.safeParseJson<{
        questions: Array<{
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
      }>(raw);
    } catch {
      throw new ApiError(500, 'Failed to generate topic quiz.');
    }
  }

  static async generateSmartNotesFromDocument(params: SmartNotesFromDocParams) {
    const cleanedText = (params.rawText || '').replace(/\s+/g, ' ').trim();
    if (cleanedText.length < 30) {
      throw new ApiError(400, 'Document text is too short or unreadable. Please upload a text-based PDF/PPTX or paste study text.');
    }

    const excerpt = cleanedText.slice(0, 12000);
    const prompt = `You are DEVI, an expert academic and engineering study assistant inside YuviStack.
Transform the following uploaded lecture material / PDF text${params.title ? ` (Title: "${params.title}")` : ''} into high-yield, exam-ready and interview-ready study materials.

SOURCE MATERIAL:
${excerpt}

Return ONLY valid JSON with these exact keys:
{
  "title": "Clean, concise study note title",
  "summary": "A crisp 3-5 sentence executive summary covering the core thesis and takeaways",
  "structuredNotes": "Well-structured Markdown notes using headings (##), bullet points, bold key terms, definitions, and examples/code if applicable",
  "importantQuestions": [
    {
      "question": "High-yield exam or technical interview question based on this material",
      "answer": "Clear, direct 2-4 sentence answer"
    }
  ],
  "flashcards": [
    {
      "front": "Concept, term, or quick question",
      "back": "Concise 1-2 sentence recall answer"
    }
  ]
}
Include 4 to 6 importantQuestions and 5 to 8 flashcards.`;

    const raw = await this.complete([{ role: 'user', content: prompt }], 0.4, true);
    try {
      return this.safeParseJson<{
        title: string;
        summary: string;
        structuredNotes: string;
        importantQuestions: Array<{ question: string; answer: string }>;
        flashcards: Array<{ front: string; back: string }>;
      }>(raw);
    } catch {
      throw new ApiError(500, 'Failed to convert document into Smart Notes. Please try again.');
    }
  }

  static async generateStudyPlan(params: StudyPlanParams) {
    const subjectsSummary = params.subjects.length > 0
      ? params.subjects
          .map((s) => `- ${s.name}${s.incompleteTopics.length > 0 ? `: ${s.incompleteTopics.slice(0, 5).join(', ')}` : ''}`)
          .join('\n')
      : 'No subjects added yet — suggest general foundational study habits.';

    const existingSummary = params.existingTasks.length > 0
      ? params.existingTasks.slice(0, 10).join(', ')
      : 'None';

    const prompt = `You are DEVI, a practical study planner inside YuviStack.
Suggest 3 focused, realistic study tasks for today based on the student's active subjects and incomplete topics.
Do NOT repeat tasks already on their list. Keep each title concise (3-8 words).

ACTIVE SUBJECTS & INCOMPLETE TOPICS:
${subjectsSummary}

ALREADY PLANNED TODAY:
${existingSummary}

Return ONLY valid JSON with this exact structure:
{
  "tasks": [
    {
      "title": "Concise actionable study task",
      "subjectName": "Exact matching subject name or empty string",
      "priority": "low" | "medium" | "high"
    }
  ]
}`;

    const raw = await this.complete([{ role: 'user', content: prompt }], 0.4, true, 500);
    try {
      const parsed = this.safeParseJson<{
        tasks: Array<{ title: string; subjectName?: string; priority?: 'low' | 'medium' | 'high' }>;
      }>(raw);
      const validPriorities = new Set(['low', 'medium', 'high']);
      return (parsed.tasks || [])
        .filter((t) => typeof t?.title === 'string' && t.title.trim().length > 0)
        .slice(0, 4)
        .map((t) => ({
          title: t.title.trim().slice(0, 120),
          subjectName: t.subjectName?.trim() || undefined,
          priority: (validPriorities.has(t.priority || '') ? t.priority : 'medium') as 'low' | 'medium' | 'high',
        }));
    } catch {
      throw new ApiError(500, 'Failed to generate daily study plan.');
    }
  }
}
