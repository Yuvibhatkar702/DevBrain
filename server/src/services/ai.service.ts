export class AiService {
  static async generateSyllabus(subjectName: string) {
    const apiKey = 'HgmHxLG5xLUeqsyS7tSgddynPsZBmONm';
    const prompt = `You are an expert curriculum designer. Generate a structured JSON syllabus for learning "${subjectName}". The JSON must match this exact array format: [{ "module": "Phase 1: Basics", "topics": ["Introduction", "Setup"] }]. Generate 4 to 6 phases. Only return raw JSON, no markdown.`;

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model: 'mistral-small-latest', messages: [{ role: 'user', content: prompt }], temperature: 0.3 })
    });

    if (!response.ok) throw new Error('Mistral AI API Error');
    const data = await response.json();
    const content = data.choices[0].message.content;
    const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  }
}
