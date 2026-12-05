import React, { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

// Configure marked with GFM, line breaks, and sensible defaults
marked.setOptions({
  gfm: true,
  breaks: true
});

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  const sanitizedHtml = useMemo(() => {
    if (!content) return '';
    try {
      // 1. Convert markdown to HTML string
      const rawHtml = marked.parse(content) as string;
      
      // 2. Sanitize HTML strictly to prevent XSS attacks while allowing rich text tags
      const cleanHtml = DOMPurify.sanitize(rawHtml, {
        ALLOWED_TAGS: [
          'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
          'p', 'br', 'strong', 'em', 'u', 'b', 'i', 's', 'strike',
          'ul', 'ol', 'li',
          'table', 'thead', 'tbody', 'tr', 'th', 'td',
          'blockquote', 'code', 'pre', 'hr', 'span'
        ],
        ALLOWED_ATTR: ['class', 'style', 'align', 'colspan', 'rowspan']
      });

      return cleanHtml;
    } catch (err) {
      console.error('Error rendering markdown:', err);
      // Fallback: return escaped content
      return content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  }, [content]);

  return (
    <div
      className={`markdown-content prose prose-slate dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
};

export default MarkdownRenderer;
