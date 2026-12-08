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
      const text = (result?.text || '').trim();
      if (!text) {
        throw new ApiError(
          400,
          'No selectable text found in this PDF (it may be scanned or image-only). Try a text-based PDF or paste the text.'
        );
      }
      return text;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(
        400,
        'Could not read this PDF. Make sure it is an unencrypted, valid PDF file.'
      );
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  if (
    mime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    lowerName.endsWith('.pptx')
  ) {
    try {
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
        const paragraphs = Array.from(xml.matchAll(/<a:p[^>]*>([\s\S]*?)<\/a:p>/g))
          .map((p) =>
            Array.from(p[1].matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g))
              .map((t) =>
                t[1]
                  .replace(/&amp;/g, '&')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&quot;/g, '"')
                  .replace(/&apos;/g, "'")
                  .trim()
              )
              .filter(Boolean)
              .join(' ')
          )
          .filter(Boolean);

        if (paragraphs.length > 0) {
          slideTexts.push(paragraphs.join('\n'));
        }
      }
      const combined = slideTexts.join('\n\n').trim();
      if (!combined) {
        throw new ApiError(400, 'No readable slide text found in this PPTX file.');
      }
      return combined;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(400, 'Could not read this PPTX file. Please check the file format.');
    }
  }

  if (
    mime.startsWith('text/') ||
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.csv')
  ) {
    return file.buffer.toString('utf8').trim();
  }

  throw new ApiError(400, 'Unsupported file type. Please upload PDF, PPTX, TXT, CSV, or MD.');
}
