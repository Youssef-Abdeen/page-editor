import { describe, expect, it } from 'vitest';
import {
  blockColours,
  blockRuns,
  contentBlocks,
  demoteHeadings,
  editorBlocks,
  headingLevel,
  inlineItems,
  pageContentSummary,
  readCampaignContent,
  safeUrl,
  tableView,
} from './campaignContent';

const table = {
  type: 'table',
  props: {},
  content: { type: 'tableContent', columnWidths: [null], rows: [{ cells: [[{ type: 'text', text: 'A', styles: {} }]] }] },
};

describe('contentBlocks', () => {
  it('keeps quotes, code, dividers and toggle lists', () => {
    const out = contentBlocks(['quote', 'codeBlock', 'divider', 'toggleListItem'].map((type) => ({ type, content: [] })));
    expect(out.map((b) => b.type)).toEqual(['quote', 'codeBlock', 'divider', 'toggleListItem']);
  });

  it("keeps a table's content object", () => {
    expect(contentBlocks([table])[0].content).toEqual(table.content);
  });

  it('drops content that is neither a list nor a table', () => {
    expect(contentBlocks([{ type: 'paragraph', content: 'text' }])[0].content).toBeUndefined();
    expect(contentBlocks([{ type: 'table', content: { type: 'tableContent' } }])[0].content).toBeUndefined();
  });

  it('drops unknown types with their children, recursively, and gives [] for anything not a list', () => {
    const out = contentBlocks([
      { type: 'columnList', children: [{ type: 'column', children: [{ type: 'mystery' }, { type: 'image' }] }] },
      { type: 'mystery', children: [{ type: 'paragraph' }] },
      null,
      { type: 4 },
    ]);
    expect(out).toEqual([
      { type: 'columnList', content: undefined, children: [{ type: 'column', content: undefined, children: [{ type: 'image', content: undefined, children: [] }] }] },
    ]);
    expect(contentBlocks('[]')).toEqual([]);
    expect(contentBlocks(null)).toEqual([]);
  });
});

describe('readCampaignContent', () => {
  it('a non-empty JSON list is blocks, even when none is known', () => {
    expect(readCampaignContent(JSON.stringify([{ type: 'paragraph' }]))).toEqual({ kind: 'blocks', blocks: [{ type: 'paragraph', content: undefined, children: [] }] });
    expect(readCampaignContent(JSON.stringify([{ type: 'mystery' }]))).toEqual({ kind: 'blocks', blocks: [] });
  });

  it('HTML, other JSON and an empty list are HTML', () => {
    expect(readCampaignContent('<p>Hi</p>')).toEqual({ kind: 'html', html: '<p>Hi</p>' });
    expect(readCampaignContent('{"not":"blocks"}')).toEqual({ kind: 'html', html: '{"not":"blocks"}' });
    expect(readCampaignContent('[]')).toEqual({ kind: 'html', html: '[]' });
  });
});

describe('editorBlocks', () => {
  it('gives the blocks, or [] for a blank or unreadable value', () => {
    expect(editorBlocks(JSON.stringify([table]))).toHaveLength(1);
    expect(editorBlocks('')).toEqual([]);
    expect(editorBlocks(null)).toEqual([]);
    expect(editorBlocks('[]')).toEqual([]);
    expect(editorBlocks('{not json')).toEqual([]);
    expect(editorBlocks('{"type":"paragraph"}')).toEqual([]);
  });
});

describe('demoteHeadings', () => {
  it('moves every heading one level down, h6 staying h6, and leaves other tags alone', () => {
    expect(demoteHeadings('<h1 class="x">A</h1><H2>B</H2><h6>C</h6><hr><header>D</header>')).toBe('<h2 class="x">A</h2><h3>B</h3><h6>C</h6><hr><header>D</header>');
  });
});

describe('inlineItems', () => {
  it('keeps text runs with their style flags and colours, without defaults', () => {
    expect(
      inlineItems([
        { type: 'text', text: 'Bold', styles: { bold: true, italic: false, textColor: 'red', backgroundColor: 'default' } },
        { type: 'text', text: ' plain', styles: {} },
      ]),
    ).toEqual([
      { kind: 'text', text: 'Bold', styles: { bold: true, textColor: 'red' } },
      { kind: 'text', text: ' plain', styles: {} },
    ]);
  });

  it('a string is one plain run; other values and unknown items are skipped', () => {
    expect(inlineItems('Hi')).toEqual([{ kind: 'text', text: 'Hi', styles: {} }]);
    expect(inlineItems(undefined)).toEqual([]);
    expect(inlineItems([{ type: 'mention', text: 'x' }, null, 3])).toEqual([]);
  });

  it('a link keeps its text, and its href only when it is safe', () => {
    expect(inlineItems([{ type: 'link', href: 'https://example.test', content: [{ type: 'text', text: 'site', styles: {} }] }])).toEqual([
      { kind: 'link', href: 'https://example.test', content: [{ text: 'site', styles: {} }] },
    ]);
    expect(inlineItems([{ type: 'link', href: 'javascript:alert(1)', content: 'bad' }])).toEqual([{ kind: 'link', href: undefined, content: [{ text: 'bad', styles: {} }] }]);
  });
});

describe('safeUrl', () => {
  it('allows relative URLs and the allowed schemes', () => {
    expect(safeUrl('/donate/c-1', 'link')).toBe('/donate/c-1');
    expect(safeUrl('#top', 'link')).toBe('#top');
    expect(safeUrl(' https://example.test ', 'link')).toBe('https://example.test');
    expect(safeUrl('mailto:a@example.test', 'link')).toBe('mailto:a@example.test');
    expect(safeUrl('data:image/png;base64,AAAA', 'media')).toBe('data:image/png;base64,AAAA');
    expect(safeUrl('blob:https://example.test/1', 'media')).toBe('blob:https://example.test/1');
  });

  it('refuses script schemes, also with whitespace or case tricks, and data: in a link', () => {
    for (const url of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\tscript:alert(1)', ' \njavascript:alert(1)', 'vbscript:x']) {
      expect(safeUrl(url, 'link')).toBeUndefined();
      expect(safeUrl(url, 'media')).toBeUndefined();
    }
    expect(safeUrl('data:text/html,<b>x</b>', 'link')).toBeUndefined();
    expect(safeUrl('', 'media')).toBeUndefined();
    expect(safeUrl(42, 'media')).toBeUndefined();
  });
});

describe('headingLevel', () => {
  it('reads 1 to 6, and 1 when the level is left out or out of range', () => {
    expect(headingLevel({ type: 'heading', props: { level: 3 } })).toBe(3);
    expect(headingLevel({ type: 'heading', props: {} })).toBe(1);
    expect(headingLevel({ type: 'heading' })).toBe(1);
    expect(headingLevel({ type: 'heading', props: { level: 9 } })).toBe(1);
  });
});

describe('blockColours', () => {
  it("leaves out BlockNote's default colour", () => {
    expect(blockColours({ type: 'paragraph', props: { textColor: 'blue', backgroundColor: 'default' } })).toEqual({ textColor: 'blue', backgroundColor: undefined });
  });
});

describe('blockRuns', () => {
  const b = (id: string, type: string, props: Record<string, unknown> = {}) => ({ id, type, props });

  it('gathers consecutive list items of one type, and leaves other blocks alone', () => {
    const runs = blockRuns([b('1', 'bulletListItem'), b('2', 'bulletListItem'), b('3', 'numberedListItem'), b('4', 'paragraph'), b('5', 'bulletListItem')]);
    expect(runs.map((r) => (r.kind === 'list' ? `${r.type}:${r.blocks.map((x) => x.id).join('')}` : `block:${r.block.id}`))).toEqual([
      'bulletListItem:12',
      'numberedListItem:3',
      'block:4',
      'bulletListItem:5',
    ]);
  });

  it('a numbered item with its own start begins a new list', () => {
    const runs = blockRuns([b('1', 'numberedListItem', { start: 3 }), b('2', 'numberedListItem'), b('3', 'numberedListItem', { start: 10 })]);
    expect(runs.map((r) => (r.kind === 'list' ? [r.start, r.blocks.length] : null))).toEqual([
      [3, 2],
      [10, 1],
    ]);
  });

  it('toggle list items stay single blocks', () => {
    expect(blockRuns([b('1', 'toggleListItem'), b('2', 'toggleListItem')]).every((r) => r.kind === 'block')).toBe(true);
  });
});

describe('tableView', () => {
  const t = (text: string) => [{ type: 'text', text, styles: {} }];

  it('reads rows of inline cells, with the header rows marked', () => {
    const view = tableView({ type: 'tableContent', headerRows: 1, columnWidths: [120, null], rows: [{ cells: [t('A'), t('B')] }, { cells: [t('1'), t('2')] }] });
    expect(view?.columnWidths).toEqual([120, undefined]);
    expect(view?.rows.map((row) => row.map((c) => `${c.header ? 'th' : 'td'}:${c.content.map((i) => (i.kind === 'text' ? i.text : '')).join('')}`))).toEqual([
      ['th:A', 'th:B'],
      ['td:1', 'td:2'],
    ]);
  });

  it('reads tableCell objects with their spans and colours, and header columns', () => {
    const view = tableView({
      type: 'tableContent',
      headerCols: 1,
      rows: [{ cells: [{ type: 'tableCell', content: t('X'), props: { colspan: 2, rowspan: 1, backgroundColor: 'yellow', textColor: 'default', textAlignment: 'center' } }, t('Y')] }],
    });
    expect(view?.rows[0][0]).toMatchObject({ header: true, colSpan: 2, rowSpan: undefined, backgroundColor: 'yellow', textColor: undefined, textAlignment: 'center' });
    expect(view?.rows[0][1].header).toBe(false);
  });

  it('is null for content that is not a table', () => {
    expect(tableView(undefined)).toBeNull();
    expect(tableView([])).toBeNull();
    expect(tableView({ type: 'tableContent' })).toBeNull();
  });
});

describe('pageContentSummary', () => {
  const para = (text: string, children: unknown[] = []) => ({ type: 'paragraph', content: [{ type: 'text', text, styles: {} }], children });

  it('is blank for nothing, an empty list or only empty paragraphs', () => {
    expect(pageContentSummary(null)).toEqual({ kind: 'blank' });
    expect(pageContentSummary('')).toEqual({ kind: 'blank' });
    expect(pageContentSummary('[]')).toEqual({ kind: 'blank' });
    expect(pageContentSummary(JSON.stringify([{ type: 'paragraph', content: [], children: [] }]))).toEqual({ kind: 'blank' });
  });

  it('is unreadable when the value is not a list of blocks', () => {
    expect(pageContentSummary('{not json')).toEqual({ kind: 'unreadable' });
    expect(pageContentSummary('{"a":1}')).toEqual({ kind: 'unreadable' });
  });

  it('gives the first heading or text, in reading order, with spaces collapsed', () => {
    const value = JSON.stringify([
      { type: 'paragraph', content: [], children: [] },
      { type: 'heading', props: { level: 2 }, content: [{ type: 'text', text: '  Why   this ', styles: {} }, { type: 'link', href: 'https://x.test', content: [{ type: 'text', text: 'matters', styles: {} }] }], children: [] },
      para('Later'),
    ]);
    expect(pageContentSummary(value)).toEqual({ kind: 'text', text: 'Why this matters' });
  });

  it('reads children after an empty parent', () => {
    const value = JSON.stringify([{ type: 'columnList', children: [{ type: 'column', children: [para('Inside')] }] }]);
    expect(pageContentSummary(value)).toEqual({ kind: 'text', text: 'Inside' });
  });

  it('is no-text for media without text', () => {
    expect(pageContentSummary(JSON.stringify([{ type: 'image', props: { url: 'https://x.test/a.png' }, children: [] }]))).toEqual({ kind: 'no-text' });
  });
});
