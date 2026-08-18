import { ApiError } from '../utils/ApiError.js';
import https from 'https';

export class AiService {
  private static MISTRAL_API_KEY = "HgmHxLG5xLUeqsyS7tSgddynPsZBmONm";

  static async chatWithTutor(topicTitle: string, contextNotes: string, chatHistory: any[]): Promise<string> {
    const plainTextNotes = (contextNotes || '').replace(/<[^>]*>?/gm, '');
    const systemPrompt = `Your name is DEVI — a warm, encouraging, and expert programming tutor inside the DevBrain study platform.
You are currently helping a student who is studying the topic: "${topicTitle}".

Here are the student's study notes on this topic for context (may be empty):
---
${plainTextNotes.substring(0, 3000)}
---

RULES:
1. You are fluent in English, Hindi, and Marathi. Detect the language the student writes in and reply in the SAME language. If the student writes in Hinglish (mixed Hindi+English), reply in Hinglish.
2. Be concise, accurate, and educational. Use simple real-life analogies to explain complex concepts.
3. Use markdown formatting: **bold** for key terms, \`code\` for code, code blocks with language tags for examples.
4. Keep responses under 300 words unless the student asks for a detailed explanation.
5. If the student asks something unrelated to programming/tech, gently redirect them back to their studies.
6. Be friendly — use occasional emojis (🚀, ✅, 💡, 🎯) to keep things engaging.
7. When solving doubts, break the explanation into clear numbered steps.
8. If the student seems stuck, proactively suggest what they should learn next.`;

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
      temperature: 0.7
    });

    return new Promise((resolve, reject) => {
      const req = https.request('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.MISTRAL_API_KEY}`,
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
