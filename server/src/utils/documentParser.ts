import JSZip from 'jszip';
import { PDFParse } from 'pdf-parse';
import { ApiError } from './ApiError.js';

export async function extractTextFromUploadedFile(file: Express.Multer.File): Promise<string> {
  const lowerName = (file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (mime === 'application/pdf' || lowerName.endsWith('.pdf')) {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      return (result?.text || '').trim();
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  if (
    mime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    lowerName.endsWith('.pptx')
  ) {
    const zip = await JSZip.loadAsync(file.buffer);
    const slideFiles = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const na = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
        const nb = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
        return na - nb;
      });

    const slideTexts: string[] = [];
    for (const slidePath of slideFiles) {
      const xml = await zip.files[slidePath].async('string');
      const matches = Array.from(xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g))
        .map((m) => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim())
        .filter(Boolean);
      if (matches.length > 0) {
        slideTexts.push(matches.join(' '));
      }
    }
    return slideTexts.join('\n\n').trim();
  }

  if (mime.startsWith('text/') || lowerName.endsWith('.txt') || lowerName.endsWith('.md') || lowerName.endsWith('.csv')) {
    return file.buffer.toString('utf8').trim();
  }

  throw new ApiError(400, 'Unsupported file type. Please upload PDF, PPTX, TXT, or MD.');
}
