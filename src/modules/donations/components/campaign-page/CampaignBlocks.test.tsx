import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithTheme } from '@/platform/ui/testing';
import CampaignContent from './CampaignContent';

const t = (text: string, styles: Record<string, unknown> = {}) => ({ type: 'text', text, styles });
const block = (id: string, type: string, props: Record<string, unknown>, content?: unknown, children: unknown[] = []) => ({ id, type, props, content, children });

const show = (blocks: unknown[]) => renderWithTheme(<CampaignContent content={JSON.stringify(blocks)} />);

describe('CampaignBlocks', () => {
  it('renders plain HTML, not an editor', () => {
    const { container } = show([block('p', 'paragraph', {}, [t('Hello')])]);
    expect(screen.getByText('Hello').tagName).toBe('P');
    expect(container.querySelector('[contenteditable], [role="textbox"], .bn-root')).toBeNull();
  });

  it('headings sit one level below the page title: never a second h1', () => {
    const { container } = show([1, 2, 3, 4, 5, 6].map((level) => block(`h${level}`, 'heading', { level }, [t(`Level ${level}`)])));
    expect(container.querySelector('h1')).toBeNull();
    expect([1, 2, 3, 4, 5, 6].map((level) => screen.getByRole('heading', { name: `Level ${level}` }).tagName)).toEqual(['H2', 'H3', 'H4', 'H5', 'H6', 'H6']);
    expect(screen.getByRole('heading', { name: 'Level 1' })).toHaveClass('MuiTypography-h4');
  });

  it('an HTML story keeps no h1 either', () => {
    const { container } = renderWithTheme(<CampaignContent content="<h1>Story</h1><p>Text</p>" />);
    expect(container.querySelector('h1')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Story' }).tagName).toBe('H2');
  });

  it('inline styles, colours and a safe link', () => {
    show([
      block('p', 'paragraph', {}, [
        t('B', { bold: true }),
        t('I', { italic: true }),
        t('U', { underline: true }),
        t('S', { strike: true }),
        t('C', { code: true }),
        { type: 'link', href: 'https://example.test/report', content: [t('report')] },
        { type: 'link', href: 'javascript:alert(1)', content: [t('unsafe')] },
      ]),
    ]);
    expect(screen.getByText('B').tagName).toBe('STRONG');
    expect(screen.getByText('I').tagName).toBe('EM');
    expect(screen.getByText('U').tagName).toBe('U');
    expect(screen.getByText('S').tagName).toBe('S');
    expect(screen.getByText('C').tagName).toBe('CODE');
    const link = screen.getByRole('link', { name: 'report' });
    expect(link).toHaveAttribute('href', 'https://example.test/report');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByRole('link', { name: 'unsafe' })).toBeNull();
    expect(screen.getByText('unsafe')).toBeInTheDocument();
  });

  it('lists: bullets nest, numbers keep their start, check items show their state', () => {
    show([
      block('a', 'bulletListItem', {}, [t('One')], [block('a1', 'bulletListItem', {}, [t('Nested')])]),
      block('b', 'bulletListItem', {}, [t('Two')]),
      block('n', 'numberedListItem', { start: 4 }, [t('Fourth')]),
      block('c1', 'checkListItem', { checked: true }, [t('Done')]),
      block('c2', 'checkListItem', { checked: false }, [t('Open')]),
    ]);
    const lists = screen.getAllByRole('list');
    const outer = lists[0];
    expect(within(outer).getAllByRole('listitem')).toHaveLength(3);
    expect(within(outer).getByText('Nested').closest('ul')).not.toBe(outer);
    expect(screen.getByText('Fourth').closest('ol')).toHaveAttribute('start', '4');
    expect(screen.getByRole('checkbox', { name: 'Done' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Open' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Done' })).toBeDisabled();
  });

  it('indents are logical (they follow the reading direction): nested lists, nested blocks, quotes', () => {
    const { container } = show([
      block('a', 'bulletListItem', {}, [t('One')], [block('a1', 'bulletListItem', {}, [t('Nested')])]),
      block('p', 'paragraph', {}, [t('Parent')], [block('p1', 'paragraph', {}, [t('Child')])]),
      block('q', 'quote', {}, [t('Quoted')]),
    ]);
    const css = Array.from(document.querySelectorAll('style')).map((s) => s.textContent ?? '').join('\n');
    const rulesFor = (el: Element | null) => {
      const classes = Array.from(el?.classList ?? []).filter((c) => /^(mui|css)-/.test(c));
      return classes.flatMap((c) => css.match(new RegExp(`\\.${c}\\{[^}]*\\}`, 'g')) ?? []).join('');
    };
    const nestedList = screen.getByText('Nested').closest('ul');
    const nestedBlock = screen.getByText('Child').parentElement;
    for (const el of [nestedList, nestedBlock, screen.getByText('Quoted')]) {
      const rules = rulesFor(el);
      expect(rules).toMatch(/padding-inline-start/);
      expect(rules).not.toMatch(/(padding|margin|border)-(left|right)/);
    }
    expect(container.innerHTML).not.toMatch(/margin-left|padding-left/);
  });

  it('quote, code, divider and a toggle that starts closed', () => {
    const { container } = show([
      block('q', 'quote', {}, [t('Quoted')]),
      block('code', 'codeBlock', { language: 'text' }, [t('REF-1')]),
      block('hr', 'divider', {}),
      block('tg', 'toggleListItem', {}, [t('More')], [block('tg1', 'paragraph', {}, [t('Hidden')])]),
    ]);
    expect(screen.getByText('Quoted').tagName).toBe('BLOCKQUOTE');
    expect(screen.getByText('REF-1').closest('pre')).not.toBeNull();
    expect(container.querySelector('hr')).not.toBeNull();
    const details = screen.getByText('More').closest('details');
    expect(details).not.toHaveAttribute('open');
    expect(within(details as HTMLElement).getByText('Hidden')).toBeInTheDocument();
  });

  it('a toggleable heading renders open, with its children inside; a plain heading is no details', () => {
    const { container } = show([
      block('h', 'heading', { level: 2, isToggleable: true }, [t('Folded')], [block('hp', 'paragraph', {}, [t('Under it')])]),
      block('h2', 'heading', { level: 2 }, [t('Plain')]),
    ]);
    const details = screen.getByRole('heading', { name: 'Folded' }).closest('details') as HTMLElement;
    expect(details).toHaveAttribute('open');
    expect(within(details).getByText('Under it')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Plain' }).closest('details')).toBeNull();
    expect(container.querySelectorAll('details')).toHaveLength(1);
  });

  it('media: an image with its name as alt text, video, audio and a file link; unsafe URLs are left out', () => {
    const { container } = show([
      block('img', 'image', { url: 'https://media.example.test/a.webp', name: 'Volunteers', previewWidth: 300, caption: 'prompt' }),
      block('bad', 'image', { url: 'javascript:alert(1)', name: 'Bad' }),
      block('vid', 'video', { url: 'https://media.example.test/v.mp4', name: 'tour.mp4' }),
      block('aud', 'audio', { url: 'https://media.example.test/a.mp3', name: 'message.mp3' }),
      block('file', 'file', { url: 'https://media.example.test/b.pdf', name: 'budget.pdf' }),
    ]);
    expect(screen.getByRole('img', { name: 'Volunteers' })).toHaveAttribute('src', 'https://media.example.test/a.webp');
    expect(screen.queryByRole('img', { name: 'Bad' })).toBeNull();
    expect(screen.queryByText('prompt')).toBeNull();
    expect(container.querySelector('video')).toHaveAttribute('src', 'https://media.example.test/v.mp4');
    expect(container.querySelector('audio')).toHaveAttribute('src', 'https://media.example.test/a.mp3');
    expect(screen.getByRole('link', { name: 'budget.pdf' })).toHaveAttribute('href', 'https://media.example.test/b.pdf');
  });

  it('a table with a header row', () => {
    show([
      block('tbl', 'table', {}, {
        type: 'tableContent',
        headerRows: 1,
        rows: [{ cells: [[t('Item')], [t('Cost')]] }, { cells: [[t('Basket')], [t('$25')]] }],
      }),
    ]);
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Item', 'Cost']);
    expect(within(table).getAllByRole('cell').map((c) => c.textContent)).toEqual(['Basket', '$25']);
    // Scrolls in its own focusable box; borders inside the cells (a collapsed edge was cut off); cells keep a width.
    const box = screen.getByRole('region', { name: 'Table' });
    expect(box).toHaveAttribute('tabindex', '0');
    expect(getComputedStyle(box).overflowX).toBe('auto');
    expect(getComputedStyle(table).borderCollapse).toBe('separate');
    expect(getComputedStyle(within(table).getAllByRole('cell')[0]).minWidth).not.toBe('');
    // Each cell draws its end and bottom edge (a bare number is not a border: it was dropped once).
    const css = Array.from(document.querySelectorAll('style')).map((st) => st.textContent ?? '').join('\n');
    expect(css).toMatch(/border-inline-end:1px solid/);
    expect(css).toMatch(/border-inline-start:1px solid/);
  });

  it('columns keep their blocks side by side in one row box', () => {
    const { container } = show([
      block('cols', 'columnList', {}, undefined, [
        block('c1', 'column', { width: 1 }, undefined, [block('p1', 'paragraph', {}, [t('Left')])]),
        block('c2', 'column', { width: 2 }, undefined, [block('p2', 'paragraph', {}, [t('Right')])]),
      ]),
    ]);
    const columns = container.querySelectorAll('[data-block="column"]');
    expect(columns).toHaveLength(2);
    expect(columns[0]).toHaveTextContent('Left');
    expect(columns[1]).toHaveTextContent('Right');
  });
});
