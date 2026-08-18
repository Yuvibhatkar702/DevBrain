import { ApiError } from '../utils/ApiError.js';

export class AiService {
  private static MISTRAL_API_KEY = "HgmHxLG5xLUeqsyS7tSgddynPsZBmONm";
  private static MISTRAL_URL = "https://api.mistral.ai/v1/chat/completions";

  static async chatWithTutor(topicTitle: string, contextNotes: string, chatHistory: any[]) {
    const plainTextNotes = (contextNotes || '').replace(/<[^>]*>?/gm, '');
    const systemPrompt = `You are DevBrain, an expert programming tutor helping a student learn "${topicTitle}".
Below are the student's current study notes on this topic for context (they might be empty):
---
${plainTextNotes.substring(0, 3000)}
---
Answer the student's questions concisely, accurately, and educationally. Provide real-life analogies when helpful. Use markdown for formatting and code blocks where appropriate. Be friendly and encouraging. Keep responses under 300 words if possible.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...chatHistory.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content
      }))
    ];

    try {
      const response = await fetch(this.MISTRAL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.MISTRAL_API_KEY}`
        },
        body: JSON.stringify({
          model: "mistral-small-latest",
          messages: messages,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Mistral error:", errText);
        throw new Error(`Mistral API Error`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error("Mistral API call failed:", error);
      throw new ApiError(500, "AI Tutor failed to respond.");
    }
  }
}
