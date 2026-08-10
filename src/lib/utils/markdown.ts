import { marked } from 'marked';
import xss from 'xss';

marked.setOptions({ gfm: true, breaks: false });

/** Edge-safe markdown → HTML (xss is pure JS; no jsdom). */
export function renderMarkdown(source: string): string {
	const html = marked.parse(source, { async: false }) as string;
	return xss(html);
}
