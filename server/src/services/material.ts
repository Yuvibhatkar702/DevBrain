// Stable passage numbers refer to extracted text, not PDF page numbers.
export function selectPassages(source: string, query: string) {
  const words = new Set(query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)?.slice(0, 100) || []);
  const text = source.slice(0, 1000000).replace(/\s+/g, ' ').trim();
  const passages = [];
  for (let start = 0; start < text.length;) {
    let end = Math.min(start + 740, text.length);
    if (end < text.length) {
      const sentence = text.lastIndexOf('. ', end - 1);
      const space = text.lastIndexOf(' ', end);
      if (sentence > start + 480) end = sentence + 1;
      else if (space > start + 500) end = space;
    }
    const content = text.slice(start, end).trim();
    const terms = new Set(content.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu));
    const score = [...words].filter(w => terms.has(w)).length;
    passages.push({ number: passages.length + 1, content, score });
    start = end;
  }
  return passages.sort((a,b) => b.score - a.score).slice(0, 3)
    .sort((a,b) => a.number - b.number).map(({number, content}) => ({number, content}));
}
