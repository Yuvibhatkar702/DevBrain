export const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
export const formatDate = (date: any) => new Date(date).toLocaleDateString();

export const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner': return 'bg-green-500/20 text-green-500';
    case 'intermediate': return 'bg-yellow-500/20 text-yellow-500';
    case 'advanced': return 'bg-red-500/20 text-red-500';
    default: return 'bg-gray-500/20 text-gray-500';
  }
};

export const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'low': return 'bg-blue-500/20 text-blue-500';
    case 'medium': return 'bg-orange-500/20 text-orange-500';
    case 'high': return 'bg-red-500/20 text-red-500';
    default: return 'bg-gray-500/20 text-gray-500';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'not_started': return 'bg-gray-500/20 text-gray-500';
    case 'in_progress': return 'bg-blue-500/20 text-blue-500';
    case 'completed': return 'bg-green-500/20 text-green-500';
    default: return 'bg-gray-500/20 text-gray-500';
  }
};

export const markdownToCleanHtml = (markdown: string): string => {
  if (!markdown) return '';
  
  // Replace code blocks first with placeholders to protect contents
  const codeBlocks: string[] = [];
  let html = markdown.replace(/\r\n/g, '\n').replace(/```(?:[a-zA-Z0-9_-]+)?\n([\s\S]*?)```/g, (_, code) => {
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre class="ql-syntax" spellcheck="false"><code>${escaped}</code></pre>`);
    return `__CODE_BLOCK_${idx}__`;
  });

  html = html
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Headings
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    // Bold
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*([^\*]+)\*/g, '<em>$1</em>')
    // Bullet items
    .replace(/^\s*[-*+]\s+(.*)$/gim, '<li>$1</li>')
    // Numbered items
    .replace(/^\s*\d+\.\s+(.*)$/gim, '<li>$1</li>')
    // Blockquote
    .replace(/^\>\s+(.*)$/gim, '<blockquote>$1</blockquote>')
    // Horizontal Rule
    .replace(/^---$/gim, '<hr/>');

  // Wrap consecutive list items
  html = html.replace(/(<li>[\s\S]*?<\/li>)+/g, '<ul>$&</ul>');

  // Wrap remaining text paragraphs
  const lines = html.split('\n');
  const wrapped = lines.map(line => {
    const t = line.trim();
    if (!t) return '';
    if (t.startsWith('__CODE_BLOCK_') || /^<(h[1-6]|ul|ol|li|p|pre|blockquote|hr)/i.test(t)) {
      return t;
    }
    return `<p>${t}</p>`;
  }).filter(Boolean);

  let finalHtml = wrapped.join('');

  // Restore code blocks
  codeBlocks.forEach((block, idx) => {
    finalHtml = finalHtml.replace(`__CODE_BLOCK_${idx}__`, block);
  });

  return finalHtml;
};
