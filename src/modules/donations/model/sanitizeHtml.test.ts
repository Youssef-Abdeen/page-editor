import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from './sanitizeHtml';

/** The output parsed as a browser would, to look at what is really there. */
function parse(html: string): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = sanitizeHtml(html);
  return root;
}

describe('sanitizeHtml: kept', () => {
  it('keeps the tags the block renderer produces', () => {
    const html =
      '<h2>T</h2><p>A <strong>b</strong> <em>i</em> <u>u</u> <s>s</s><br></p><ul><li>x</li></ul><ol start="3"><li>y</li></ol>' +
      '<blockquote>q</blockquote><pre><code>c</code></pre><hr><table><tbody><tr><th colspan="2">h</th></tr><tr><td>d</td></tr></tbody></table>';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it('keeps a safe link and image, with attributes escaped', () => {
    const out = sanitizeHtml('<a href="https://x.test/a?b=1&c=2" title=\'t "q"\'>go</a><img src="/a.png" alt="A" width="40">');
    expect(out).toBe('<a href="https://x.test/a?b=1&amp;c=2" title="t &quot;q&quot;" target="_blank" rel="noopener noreferrer">go</a><img src="/a.png" alt="A" width="40">');
  });

  it('keeps mailto and tel links without a new tab', () => {
    expect(sanitizeHtml('<a href="mailto:a@b.test">m</a>')).toBe('<a href="mailto:a@b.test">m</a>');
  });

  it('keeps plain text, entities and stray angle brackets as text', () => {
    expect(sanitizeHtml('a &amp; b < c > d')).toBe('a &amp; b &lt; c &gt; d');
    expect(parse('1 < 2').textContent).toBe('1 < 2');
  });
});

describe('sanitizeHtml: hostile input', () => {
  it('drops script, style and their content', () => {
    expect(sanitizeHtml('<p>a</p><script>alert(1)</script><style>p{x:y}</style><p>b</p>')).toBe('<p>a</p><p>b</p>');
    expect(sanitizeHtml('<SCRIPT >alert(1)</SCRIPT ><p>b</p>')).toBe('<p>b</p>');
    expect(sanitizeHtml('<p>a</p><script>never closed')).toBe('<p>a</p>');
  });

  it('drops iframes, objects, embeds, svg and math with their content', () => {
    for (const tag of ['iframe', 'object', 'embed', 'svg', 'math', 'template', 'noscript']) {
      expect(sanitizeHtml(`<p>a</p><${tag} src="https://evil.test"><b>x</b></${tag}><p>b</p>`)).toBe('<p>a</p><p>b</p>');
    }
  });

  it('drops event handlers, style, class and id', () => {
    const el = parse('<p onclick="x()" style="color:red" class="c" id="i" onmouseover=x()>t</p><img src="/a.png" onerror="alert(1)" ONLOAD=1>');
    expect(el.querySelector('p')?.getAttributeNames()).toEqual([]);
    expect(el.querySelector('img')?.getAttributeNames()).toEqual(['src']);
    expect(el.innerHTML).not.toMatch(/on\w+=|style=|class=/i);
  });

  it('drops javascript: URLs, also hidden by case, whitespace and entities', () => {
    const urls = [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      ' java\nscript:alert(1)',
      'java&#115;cript:alert(1)',
      '&#106;avascript:alert(1)',
      '&#x6A;avascript:alert(1)',
      'javascript&colon;alert(1)',
      'java&Tab;script:alert(1)',
      'vbscript:x',
      'data:text/html,<script>alert(1)</script>',
    ];
    for (const url of urls) {
      const el = parse(`<a href="${url}">x</a><img src="${url}">`);
      const href = el.querySelector('a')?.getAttribute('href') ?? '';
      const src = el.querySelector('img')?.getAttribute('src') ?? '';
      expect(href.replace(/[\u0000- ]/g, '')).not.toMatch(/^(javascript|vbscript|data):/i);
      expect(src.replace(/[\u0000- ]/g, '')).not.toMatch(/^(javascript|vbscript)/i);
    }
    expect(sanitizeHtml('<a href="javascript:alert(1)">x</a>')).toBe('<a>x</a>');
  });

  it('turns a malformed or unterminated tag into text', () => {
    expect(parse('<img src=x onerror=alert(1)').querySelector('img')).toBeNull();
    expect(parse('<scr<script>ipt>alert(1)</script>').querySelector('script')).toBeNull();
    expect(parse('<a href="x" <b>').querySelectorAll('a').length).toBe(0);
  });

  it('drops comments, doctype and CDATA, so nothing hides in them', () => {
    expect(sanitizeHtml('a<!-- <script>x</script> -->b')).toBe('ab');
    expect(sanitizeHtml('a<!DOCTYPE html>b<![CDATA[<script>]]>c')).toBe('ab]]&gt;c');
    expect(sanitizeHtml('a<?php echo 1 ?>b')).toBe('ab');
  });

  it('unwraps tags that are not allowed and keeps their text', () => {
    expect(sanitizeHtml('<form action="/x"><input name="a"><button>Go</button></form><font color="red">hi</font>')).toBe('Gohi');
  });

  it('never lets an attribute value break out of its quotes', () => {
    const el = parse('<a href="https://x.test/&quot; onclick=&quot;alert(1)">x</a><img alt=\'" onerror="alert(1)\' src="/a.png">');
    expect(el.querySelector('a')?.hasAttribute('onclick')).toBe(false);
    expect(el.querySelector('img')?.hasAttribute('onerror')).toBe(false);
  });

  it('balances tags: a stray close does not end an outer element', () => {
    expect(sanitizeHtml('<div><p>a</div></p></p>b')).toBe('<div><p>a</p></div>b');
    expect(sanitizeHtml('<ul><li>a')).toBe('<ul><li>a</li></ul>');
  });

  it('produces no active content for a mixed sample', () => {
    const el = parse(
      '<h1 onclick=1>T</h1><svg onload=alert(1)><script>1</script></svg><a href="javascript:1" target="_self">l</a><iframe srcdoc="<script>1</script>"></iframe><p style="x">p</p>',
    );
    expect(el.querySelector('script, svg, iframe, [onclick], [style], [onload]')).toBeNull();
    expect(el.textContent).toBe('Tlp');
  });
});
