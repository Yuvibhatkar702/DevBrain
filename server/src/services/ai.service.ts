import { ApiError } from '../utils/ApiError.js';
import https from 'https';

export class AiService {
  private static MISTRAL_API_KEY = "HgmHxLG5xLUeqsyS7tSgddynPsZBmONm";

  static async chatWithTutor(topicTitle: string, contextNotes: string, chatHistory: any[]): Promise<string> {
    const plainTextNotes = (contextNotes || '').replace(/<[^>]*>?/gm, '');
    const systemPrompt = `You are DevBrain, an expert programming tutor helping a student learn "${topicTitle}".\nBelow are the student's current study notes on this topic for context (they might be empty):\n---\n${plainTextNotes.substring(0, 3000)}\n---\nAnswer the student's questions concisely, accurately, and educationally. Provide real-life analogies when helpful. Use markdown for formatting and code blocks where appropriate. Be friendly and encouraging. Keep responses under 300 words if possible.`;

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
            console.error("Mistral API error:", data);
            return reject(new ApiError(500, "AI Tutor failed to respond."));
          }
          try {
            const parsed = JSON.parse(data);
            if (parsed.choices && parsed.choices.length > 0) {
              resolve(parsed.choices[0].message.content);
            } else {
              console.error("Unexpected Mistral response:", parsed);
              reject(new ApiError(500, "AI Tutor returned an invalid response."));
            }
          } catch (e) {
            reject(new ApiError(500, "Failed to parse AI response."));
          }
        });
      });

      req.on('error', (e) => {
        console.error("Network error reaching AI Tutor:", e);
        reject(new ApiError(500, "Network error reaching AI Tutor."));
      });

      req.write(postData);
      req.end();
    });
  }
}
