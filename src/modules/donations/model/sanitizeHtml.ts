// Allow-list sanitiser for an admin-authored HTML story (the pre-editor description format). A small
// tokenizer that re-emits only allowed tags and attributes, with no DOM, so it gives the same result on the
// server render and in the browser. Anything it cannot read as a tag becomes text.

import { safeUrl } from './campaignContent';

const VOID = new Set(['br', 'hr', 'img', 'col']);

const ALLOWED = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'div', 'span', 'br', 'hr',
  'ul', 'ol', 'li',
  'a', 'img',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'colgroup', 'col',
  'blockquote', 'pre', 'code',
  'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'del', 'sub', 'sup',
]);

/** Dropped together with everything inside them. Any other tag that is not allowed is unwrapped (its text stays). */
const DROP_WITH_CONTENT = new Set(['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'noscript', 'template', 'title', 'textarea', 'select', 'svg', 'math', 'head']);

const NAMED_ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", colon: ':', tab: '\t', newline: '\n', nbsp: ' ', lpar: '(', rpar: ')' };

/** What a browser reads out of an attribute value; unknown named entities stay literal. */
function decodeEntities(value: string): string {
  return value.replace(/&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([a-zA-Z]+));?/g, (whole, dec: string | undefined, hex: string | undefined, name: string | undefined) => {
    if (dec !== undefined || hex !== undefined) {
      const code = dec !== undefined ? Number(dec) : parseInt(hex as string, 16);
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : '�';
    }
    const named = NAMED_ENTITIES[(name as string).toLowerCase()];
    return named !== undefined && (name as string) === (name as string).toLowerCase() ? named : whole;
  });
}

const escapeAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (v: string) => v.replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TAG = /^<([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/;
const CLOSE = /^<\/([a-zA-Z][a-zA-Z0-9]*)\s*>/;
const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

const digits = (v: string) => (/^\d{1,5}$/.test(v.trim()) ? v.trim() : undefined);

/** The attributes kept for a tag, as ` name="value"` text. */
function keptAttributes(tag: string, raw: string): string {
  const out: Record<string, string> = {};
  for (const m of raw.matchAll(ATTR)) {
    const name = m[1].toLowerCase();
    if (name in out) continue;
    const value = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
    if (tag === 'a' && name === 'href') {
      const href = safeUrl(value, 'link');
      if (href) out.href = href;
    } else if (tag === 'a' && name === 'title') out.title = value;
    else if (tag === 'img' && name === 'src') {
      const src = safeUrl(value, 'media');
      if (src) out.src = src;
    } else if (tag === 'img' && (name === 'alt' || name === 'title')) out[name] = value;
    else if (tag === 'img' && (name === 'width' || name === 'height')) {
      const n = digits(value);
      if (n) out[name] = n;
    } else if ((tag === 'td' || tag === 'th') && (name === 'colspan' || name === 'rowspan')) {
      const n = digits(value);
      if (n) out[name] = n;
    } else if (tag === 'ol' && name === 'start') {
      const n = digits(value);
      if (n) out[name] = n;
    }
  }
  // A link to another site opens in a new tab, as in the block renderer.
  if (tag === 'a' && out.href && /^https?:/i.test(out.href)) {
    out.target = '_blank';
    out.rel = 'noopener noreferrer';
  }
  return Object.entries(out)
    .map(([k, v]) => ` ${k}="${escapeAttr(v)}"`)
    .join('');
}

/**
 * HTML reduced to the tags and attributes the block renderer also produces: headings, paragraphs, lists,
 * links (`href` through `safeUrl`), images (`src` through `safeUrl`), tables, quotes, code and rules. Scripts,
 * styles, frames, event handlers, `style` and `class` attributes and unsafe URLs are removed; output tags
 * are balanced. Pure string work: the server render and the browser agree.
 */
export function sanitizeHtml(html: string): string {
  let out = '';
  const stack: string[] = [];
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      out += escapeText(html.slice(i));
      break;
    }
    out += escapeText(html.slice(i, lt));
    i = lt;
    const rest = html.slice(i);
    if (rest.startsWith('<!--')) {
      const end = html.indexOf('-->', i + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (rest.startsWith('<!') || rest.startsWith('<?')) {
      const end = html.indexOf('>', i);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    const close = CLOSE.exec(rest);
    if (close) {
      i += close[0].length;
      const name = close[1].toLowerCase();
      const at = stack.lastIndexOf(name);
      if (at !== -1) {
        while (stack.length > at) out += `</${stack.pop()}>`;
      }
      continue;
    }
    const open = TAG.exec(rest);
    if (!open) {
      out += '&lt;';
      i += 1;
      continue;
    }
    i += open[0].length;
    const name = open[1].toLowerCase();
    if (DROP_WITH_CONTENT.has(name)) {
      const end = new RegExp(`</${name}[\\s>/]`, 'i').exec(html.slice(i));
      if (!end) {
        i = html.length;
      } else {
        const gt = html.indexOf('>', i + end.index);
        i = gt === -1 ? html.length : gt + 1;
      }
      continue;
    }
    if (!ALLOWED.has(name)) continue;
    out += `<${name}${keptAttributes(name, open[2])}>`;
    if (!VOID.has(name)) stack.push(name);
  }
  while (stack.length) out += `</${stack.pop()}>`;
  return out;
}
