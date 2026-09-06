/**
 * Sanitizes an HTML string on the client side using the browser's native DOMParser.
 * Strips script tags, style/iframe execution blocks, inline event handlers, and javascript: links.
 * 
 * @param {string} html The raw unsanitized HTML string.
 * @returns {string} The safe, sanitized HTML string.
 */
export function sanitizeHtml(html) {
  if (!html) return '';
  
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // 1. Remove dangerous script, iframe, object, embed, and style tags
    const dangerousTags = ['script', 'iframe', 'object', 'embed', 'link', 'style', 'meta', 'applet'];
    dangerousTags.forEach(tag => {
      const elements = doc.querySelectorAll(tag);
      elements.forEach(el => el.remove());
    });
    
    // 2. Loop through all elements and strip dangerous attributes
    const allElements = doc.querySelectorAll('*');
    allElements.forEach(el => {
      // Collect attributes to remove to avoid mutation array traversal issues
      const attrsToRemove = [];
      
      Array.from(el.attributes).forEach(attr => {
        const name = attr.name.toLowerCase();
        const value = attr.value.trim().toLowerCase();
        
        // Remove event handlers (e.g. onclick, onload, onerror)
        if (name.startsWith('on')) {
          attrsToRemove.push(attr.name);
        }
        
        // Remove href or src containing javascript: or data: links
        if (name === 'href' || name === 'src') {
          if (value.startsWith('javascript:') || value.startsWith('data:') && !value.startsWith('data:image/')) {
            attrsToRemove.push(attr.name);
          }
        }
      });
      
      attrsToRemove.forEach(attrName => el.removeAttribute(attrName));
    });
    
    return doc.body.innerHTML;
  } catch (error) {
    console.error('HTML Sanitization error:', error);
    // Simple fallback string cleanup in case DOMParser is not supported/fails
    return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  }
}
