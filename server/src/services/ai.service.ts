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

export class AiService {
  private static getApiKey(): string {
    const key = env.AI_API_KEY || process.env.MISTRAL_API_KEY || '';
    if (!key) {
      throw new ApiError(503, 'DEVI AI Tutor is not configured on the server. Please set AI_API_KEY.');
    }
    return key;
  }

  static async chatWithTutor(params: ChatTutorContext | string, maybeContextNotes?: string, maybeChatHistory?: any[]): Promise<string> {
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

    const systemPrompt = `You are DEVI — an elite technical AI mentor and interview coach inside YuviStack.
You are assisting a developer preparing for top tech company interviews on the active topic: "${topicTitle}"${phaseTitle ? ` in "${phaseTitle}"` : ''}${subjectName ? ` (Subject: ${subjectName})` : ''}.

CURRENT LEARNING CONTEXT:
- Active Topic: "${topicTitle}"
${phaseTitle ? `- Phase: "${phaseTitle}"` : ''}
${subjectName ? `- Subject: "${subjectName}"` : ''}
${plainTextNotes ? `- Existing Notes:\n${plainTextNotes.substring(0, 1500)}` : ''}

PRIMARY OBJECTIVES:
1. Make every explanation crystal-clear, intuitive, and easy to understand (no unnecessary academic jargon or rambly text).
2. Tailor all content specifically for **Technical Interviews** (high-yield concepts, core mechanisms, common traps, and concise answers candidates can say out loud in an interview).
3. Do NOT use numbers like "1.", "2.", "3.", "4." in section titles. Use clean markdown headings.
4. Never output broken ASCII pipe tables or long fictional stories. Always output clean, professional Markdown.

STANDARD STRUCTURE FOR COMPLETE NOTES:
### 📌 Definition
A crisp, 2-3 sentence elevator pitch: What is "${topicTitle}", how does it work under the hood, and what core problem does it solve in production?

### ⚡ Key Points
- **Core Mechanism**: How it executes under the hood.
- **When to Use**: Ideal use cases vs alternatives.
- **Performance & Edge Cases**: Time/Space complexity, memory impact, or common pitfalls.
- **Best Practices**: Golden rules and tips top engineers follow.

### 💡 Real-Life Example
A clean, minimal, production-ready code snippet demonstrating "${topicTitle}" with brief inline comments.

### 🎯 Interview Q&A
- **Q1: [Top Interview Question asked about ${topicTitle}]?**
  **A:** Direct, punchy answer that demonstrates deep senior-level understanding.
- **Q2: [Common Interview Trap or Edge Case about ${topicTitle}]?**
  **A:** Clear explanation of the pitfall and how to properly handle it.

INDIVIDUAL SECTION PROMPTS:
- If user requests "Definition": Output the "### 📌 Definition" section with an interview-ready summary.
- If user requests "Key Points": Output the "### ⚡ Key Points" section with high-yield bullet points.
- If user requests "Real-Life Example": Output the "### 💡 Real-Life Example" section with a working code snippet.
- If user requests "Interview Q&A": Output the "### 🎯 Interview Q&A" section with top interview questions & expert answers.
- If user requests "Write Complete Note": Output all 4 sections in the exact order above.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...chatHistory.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content
      }))
    ];

    const postData = JSON.stringify({
      model: "mistral-small-latest",
      messages: messages,
      temperature: 0.5
    });

    return new Promise((resolve, reject) => {
      const req = https.request('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getApiKey()}`,
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 400) {
            console.error("Mistral API error:", res.statusCode, data);
            return reject(new ApiError(500, "DEVI failed to respond. Please try again."));
          }
          try {
            const parsed = JSON.parse(data);
            if (parsed.choices && parsed.choices.length > 0) {
              resolve(parsed.choices[0].message.content);
            } else {
              console.error("Unexpected Mistral response:", parsed);
              reject(new ApiError(500, "DEVI returned an invalid response."));
            }
          } catch (e) {
            reject(new ApiError(500, "Failed to parse DEVI's response."));
          }
        });
      });

      req.on('error', (e) => {
        console.error("Network error reaching DEVI:", e);
        reject(new ApiError(500, "Network error reaching DEVI."));
      });

      req.write(postData);
      req.end();
    });
  }
}
