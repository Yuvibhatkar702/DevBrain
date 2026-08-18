export class AiService {
  static async generateSyllabus(subjectName: string) {
    const apiKey = 'HgmHxLG5xLUeqsyS7tSgddynPsZBmONm';
    const prompt = `You are an expert coding tutor. Create a comprehensive, structured syllabus for learning "${subjectName}".
    For each topic, you must write a highly detailed, 100% original tutorial/note (at least 200 words) explaining the concept clearly in HTML format, with real-world analogies, key takeaways, and a practical real-world code example.
    
    The JSON output must strictly match this structure:
    [
      {
        "module": "Phase 1: Basics",
        "topics": [
          {
            "title": "Topic Name",
            "notes": "<h2>Real Topic Name</h2><p>Analogies, explanation...</p>",
            "fileName": "index.html",
            "code": "..."
          }
        ]
      }
    ]
    
    Limit the syllabus to 3-4 phases, with 2-3 topics per phase (maximum 8-10 topics total) to ensure high-quality depth. Only return raw JSON, no markdown formatting.`;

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
