/**
 * Paste Sanitizer for DevBrain Rich Text Editor (Quill)
 * 
 * Automatically cleans pasted content from any source (ChatGPT, Claude, Gemini,
 * VS Code, Notion, Google Docs, Medium, Web articles) to:
 * - Strip unwanted background colors (especially dark/black backgrounds from AI tools)
 * - Strip hardcoded text colors (so content seamlessly inherits light/dark theme typography)
 * - Strip foreign font-families and inline font-sizes
 * - Strip foreign classes, IDs, and style wrappers
 * - PRESERVE all clean semantic formatting:
 *   - Headings (H1, H2, H3)
 *   - Bold (<strong>, <b>), Italic (<em>, <i>), Underline (<u>), Strikethrough (<s>)
 *   - Lists (ordered & bullet)
 *   - Code blocks (<pre>, <code>) and inline code
 *   - Blockquotes (<blockquote>)
 *   - Links (<a>) & Images (<img>)
 *   - Clean tables
 */

/**
 * Sanitizes an HTML string to remove unwanted styles, classes, and backgrounds
 * while preserving semantic markup.
 */
export function sanitizePastedHtml(html: string): string {
  if (!html || typeof html !== 'string') return '';

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const body = doc.body;

    // 1. Remove dangerous/forbidden tags
    const dangerousTags = ['script', 'style', 'link', 'meta', 'iframe', 'object', 'embed', 'form', 'input', 'button'];
    dangerousTags.forEach(tagName => {
      const elements = body.querySelectorAll(tagName);
      elements.forEach(el => el.remove());
    });

    // 2. Recursively clean all elements
    const cleanElement = (el: Element) => {
      // Clean child elements first
      Array.from(el.children).forEach(child => cleanElement(child));

      const tagName = el.tagName.toLowerCase();

      // Handle Google Docs / Notion / AI wrappers
      // Remove all class, id, data-* attributes
      Array.from(el.attributes).forEach(attr => {
        const name = attr.name.toLowerCase();
        if (name === 'class' || name === 'id' || name.startsWith('data-') || name.startsWith('aria-')) {
          el.removeAttribute(attr.name);
        }
      });

      // Clean style attribute
      if (el.hasAttribute('style')) {
        const style = (el as HTMLElement).style;

        // Check if element has bold/italic/underline before wiping styles
        const isBold = style.fontWeight === 'bold' || parseInt(style.fontWeight || '400', 10) >= 600;
        const isItalic = style.fontStyle === 'italic';
        const isUnderline = style.textDecoration && style.textDecoration.includes('underline');
        const isStrike = style.textDecoration && (style.textDecoration.includes('line-through') || style.textDecoration.includes('strike'));
        const textAlign = style.textAlign;

        // Strip ALL unwanted styling:
        style.removeProperty('background');
        style.removeProperty('background-color');
        style.removeProperty('background-image');
        style.removeProperty('color');
        style.removeProperty('font-family');
        style.removeProperty('font-size');
        style.removeProperty('line-height');
        style.removeProperty('letter-spacing');
        style.removeProperty('text-shadow');
        style.removeProperty('box-shadow');
        style.removeProperty('border');
        style.removeProperty('border-radius');
        style.removeProperty('margin');
        style.removeProperty('padding');
        style.removeProperty('width');
        style.removeProperty('height');

        // If it had semantic formatting in style, wrap or convert
        if (isBold && tagName !== 'strong' && tagName !== 'b' && tagName !== 'h1' && tagName !== 'h2' && tagName !== 'h3') {
          const strong = doc.createElement('strong');
          strong.innerHTML = el.innerHTML;
          el.innerHTML = '';
          el.appendChild(strong);
        }
        if (isItalic && tagName !== 'em' && tagName !== 'i') {
          const em = doc.createElement('em');
          em.innerHTML = el.innerHTML;
          el.innerHTML = '';
          el.appendChild(em);
        }
        if (isUnderline && tagName !== 'u') {
          const u = doc.createElement('u');
          u.innerHTML = el.innerHTML;
          el.innerHTML = '';
          el.appendChild(u);
        }
        if (isStrike && tagName !== 's' && tagName !== 'strike' && tagName !== 'del') {
          const s = doc.createElement('s');
          s.innerHTML = el.innerHTML;
          el.innerHTML = '';
          el.appendChild(s);
        }

        // Keep text-align if valid
        if (textAlign && ['left', 'center', 'right', 'justify'].includes(textAlign)) {
          style.textAlign = textAlign;
        } else {
          el.removeAttribute('style');
        }
      }

      // Unwrap redundant or empty span/div tags that have no attributes
      if (tagName === 'span' || tagName === 'div') {
        const hasAttributes = el.attributes.length > 0;
        const hasOnlyTextOrInline = Array.from(el.children).every(c => ['span', 'b', 'strong', 'i', 'em', 'u', 's', 'a', 'code'].includes(c.tagName.toLowerCase()));

        if (!hasAttributes && tagName === 'span') {
          // Unwrap span
          const parent = el.parentNode;
          if (parent) {
            while (el.firstChild) {
              parent.insertBefore(el.firstChild, el);
            }
            parent.removeChild(el);
          }
        } else if (tagName === 'div' && hasOnlyTextOrInline && el.parentElement?.tagName.toLowerCase() !== 'pre') {
          // Convert block-level div to p for standard paragraph flow
          const p = doc.createElement('p');
          p.innerHTML = el.innerHTML;
          el.replaceWith(p);
        }
      }

      // Clean links
      if (tagName === 'a') {
        const href = el.getAttribute('href');
        if (href) {
          el.setAttribute('href', href);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      }

      // Clean images
      if (tagName === 'img') {
        const src = el.getAttribute('src');
        if (src) {
          el.setAttribute('src', src);
        }
      }
    };

    // Run clean on all top-level children
    Array.from(body.children).forEach(child => cleanElement(child));

    return body.innerHTML;
  } catch (err) {
    console.error('Failed to sanitize pasted HTML:', err);
    return html;
  }
}

/**
 * Quill Clipboard Delta Matcher
 * Strips unwanted delta attributes (background, color, font, size) from any inserted node
 */
export function cleanDeltaAttributes(_node: any, delta: any) {
  if (delta && Array.isArray(delta.ops)) {
    delta.ops.forEach((op: any) => {
      if (op && op.attributes) {
        // Strip unwanted styling from pasted delta
        delete op.attributes.background;
        delete op.attributes.color;
        delete op.attributes.font;
        delete op.attributes.size;
      }
    });
  }
  return delta;
}

/**
 * Registers the paste sanitizer on an active Quill editor instance.
 * Sets up both Delta attribute cleaning and native clipboard HTML sanitization.
 */
export function registerPasteSanitizer(quill: any): () => void {
  if (!quill || !quill.clipboard) return () => {};

  // 1. Add Delta matcher for all elements (Node.ELEMENT_NODE = 1)
  if (typeof Node !== 'undefined' && Node.ELEMENT_NODE) {
    quill.clipboard.addMatcher(Node.ELEMENT_NODE, cleanDeltaAttributes);
  }

  // 2. Intercept native paste event on editor root for deep HTML sanitization
  const handlePaste = (e: ClipboardEvent) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const html = clipboardData.getData('text/html');
    const text = clipboardData.getData('text/plain');

    // If HTML is present (from AI tools, web pages, Notion, Google Docs)
    if (html && html.trim()) {
      e.preventDefault();
      e.stopPropagation();

      const cleanHtml = sanitizePastedHtml(html);
      
      const selection = quill.getSelection(true);
      const index = selection ? selection.index : quill.getLength();

      // Convert clean HTML to Delta and clean its attributes
      const delta = quill.clipboard.convert({ html: cleanHtml, text });
      cleanDeltaAttributes(null, delta);

      // Insert clean content at cursor position
      const DeltaClass = quill.constructor.import('delta');
      quill.updateContents(
        new DeltaClass()
          .retain(index)
          .delete(selection ? selection.length : 0)
          .concat(delta),
        'user'
      );

      // Move cursor to end of pasted content
      const pastedLength = delta.length();
      quill.setSelection(index + pastedLength, 0, 'user');
      return;
    }
  };

  const rootElement = quill.root;
  if (rootElement) {
    rootElement.addEventListener('paste', handlePaste, true);
  }

  // Return cleanup function
  return () => {
    if (rootElement) {
      rootElement.removeEventListener('paste', handlePaste, true);
    }
  };
}
