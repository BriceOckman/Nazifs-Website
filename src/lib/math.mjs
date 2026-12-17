// Server-side KaTeX rendering, shared by .tex/.docx conversion and CI validation.
import katex from 'katex';
import { katexOptions } from './site.mjs';

/**
 * Render one formula. Never throws: returns { html, error } where error is the
 * KaTeX message (CI turns any error into a failure; the page shows it in red).
 */
export function renderMath(tex, displayMode = false) {
  try {
    return { html: katex.renderToString(tex, katexOptions({ displayMode, throwOnError: true })), error: null };
  } catch (err) {
    const html = katex.renderToString(tex, katexOptions({ displayMode, throwOnError: false }));
    return { html, error: String(err.message || err).replace(/^KaTeX parse error: /, '') };
  }
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'" };
export function unescapeHtml(s) {
  return s.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (m) => ENTITIES[m]);
}
export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
