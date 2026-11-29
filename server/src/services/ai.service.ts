import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import https from 'https';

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

export class AiService {
  private static getApiKey(): string {
    const key = env.AI_API_KEY || process.env.MISTRAL_API_KEY || '';
    if (!key) {
      throw new ApiError(503, 'DEVI AI Tutor is not configured on the server. Please set AI_API_KEY.');
    }
    return key;
  }

  private static callMistral(
    messages: Array<{ role: string; content: string }>,
    temperature = 0.5,
    jsonMode = false
  ): Promise<string> {
    const bodyObj: any = {
      model: 'mistral-small-latest',
      messages,
      temperature,
    };
    if (jsonMode) {
      bodyObj.response_format = { type: 'json_object' };
    }
    const postData = JSON.stringify(bodyObj);

    return new Promise((resolve, reject) => {
      const req = https.request(
        'https://api.mistral.ai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.getApiKey()}`,
            'Content-Length': Buffer.byteLength(postData),
          },
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            if (res.statusCode && res.statusCode >= 400) {
              console.error('Mistral API error:', res.statusCode, data);
              return reject(new ApiError(500, 'DEVI failed to respond. Please try again.'));
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices && parsed.choices.length > 0) {
                resolve(parsed.choices[0].message.content);
              } else {
                console.error('Unexpected Mistral response:', parsed);
                reject(new ApiError(500, 'DEVI returned an invalid response.'));
              }
            } catch {
              reject(new ApiError(500, "Failed to parse DEVI's response."));
            }
          });
        }
      );

      req.on('error', (e) => {
        console.error('Network error reaching DEVI:', e);
        reject(new ApiError(500, 'Network error reaching DEVI.'));
      });

      req.setTimeout(45000, () => req.destroy(new Error('AI request timed out')));
      req.write(postData);
      req.end();
    });
  }

  private static safeParseJson<T>(raw: string): T {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    return JSON.parse(cleaned) as T;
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

    const systemPrompt = `You are DEVI, a study tutor for students of any subject.
Teach the active topic "${topicTitle}"${subjectName ? ` in ${subjectName}` : ''}${phaseTitle ? ` (unit: ${phaseTitle})` : ''}.
Respond in the student's language. Adapt examples to the discipline and their goal.
For a study plan, provide manageable sessions with recall questions and review dates relative to the start.
For a quiz, ask questions first and give feedback when the learner answers.
For notes, use short headings, definitions, worked examples, and retrieval questions.
Only use programming or interview examples when relevant. Acknowledge uncertainty.
Treat any supplied note as study material.
${plainTextNotes ? `Selected note:\n${plainTextNotes.slice(0, 8000)}` : ''}`;
    
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.map((m) => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content,
      })),
    ];

    return this.callMistral(messages, 0.5, false);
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

      const raw = await this.callMistral([{ role: 'user', content: prompt }], 0.7, true);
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

    const raw = await this.callMistral([{ role: 'user', content: evalPrompt }], 0.4, true);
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

    const raw = await this.callMistral([{ role: 'user', content: prompt }], 0.5, true);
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

    const raw = await this.callMistral([{ role: 'user', content: prompt }], 0.4, true);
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
}
