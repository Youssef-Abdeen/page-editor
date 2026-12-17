// Reading a campaign's long description (BlockNote JSON, or HTML from before the editor) for display and
// for loading into the editor. No BlockNote import here, so the editor library stays out of any bundle
// that only needs these.

import { isBlankPageContent, isCorruptPageContent, type StoredBlock } from './adminCampaignBlocks';

/**
 * Every block type the editor can insert: BlockNote's default schema plus the multi-column blocks.
 */
export const CONTENT_BLOCK_TYPES: ReadonlySet<string> = new Set([
  'paragraph',
  'heading',
  'quote',
  'codeBlock',
  'divider',
  'bulletListItem',
  'numberedListItem',
  'checkListItem',
  'toggleListItem',
  'image',
  'video',
  'audio',
  'file',
  'table',
  'column',
  'columnList',
]);

/** A table's content is an object (`{ type: 'tableContent', rows }`), every other block's an array. */
function keptContent(content: unknown): unknown {
  if (Array.isArray(content)) return content;
  if (content && typeof content === 'object' && (content as { type?: unknown }).type === 'tableContent' && Array.isArray((content as { rows?: unknown }).rows)) {
    return content;
  }
  return undefined;
}

/**
 * Keeps blocks of a type the editor knows, recursively through `children`, and drops the rest (with their
 * children). `content` stays when it is an array or a table's content. Anything that is not an array gives [].
 */
export function contentBlocks(raw: unknown): StoredBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (b): b is StoredBlock =>
        !!b && typeof b === 'object' && typeof (b as Record<string, unknown>).type === 'string' && CONTENT_BLOCK_TYPES.has((b as StoredBlock).type)
    )
    .map((b) => ({
      ...b,
      content: keptContent(b.content),
      children: contentBlocks(Array.isArray(b.children) ? b.children : []),
    }));
}

export type CampaignContentValue = { kind: 'blocks'; blocks: StoredBlock[] } | { kind: 'html'; html: string };

/**
 * How to show a saved long description: a non-empty JSON list is blocks (possibly none left once unknown
 * types are dropped); anything else (HTML, other JSON, text) is shown as HTML.
 */
export function readCampaignContent(value: string): CampaignContentValue {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.length > 0) return { kind: 'blocks', blocks: contentBlocks(parsed) };
  } catch {
    // not JSON: HTML
  }
  return { kind: 'html', html: value };
}

/**
 * HTML content with every heading one level down (h1 to h2, ..., h5 and h6 to h6), so the page title
 * stays the page's only h1.
 */
export function demoteHeadings(html: string): string {
  return html.replace(/<(\/?)h([1-6])(?=[\s>/])/gi, (_, slash: string, n: string) => `<${slash}h${Math.min(Number(n) + 1, 6)}`);
}

/** The saved value as blocks for the editor, or [] when it is blank, not JSON, not a list or empty. */
export function editorBlocks(value: string | null | undefined): StoredBlock[] {
  if (!value) return [];
  const read = readCampaignContent(value);
  return read.kind === 'blocks' ? read.blocks : [];
}

// ---------------------------------------------------------------------------
// Saved blocks as plain values for display (CampaignBlocks renders them). The shapes are BlockNote's
// saved JSON (0.51): text runs with style flags, links, table content, list items as sibling blocks.

/** BlockNote's inline style flags; colours are its colour names ('red', 'blue', ...). */
export interface TextStyles {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
  textColor?: string;
  backgroundColor?: string;
}

export interface StyledText {
  text: string;
  styles: TextStyles;
}

export type InlineItem = ({ kind: 'text' } & StyledText) | { kind: 'link'; href: string | undefined; content: StyledText[] };

const FLAGS = ['bold', 'italic', 'underline', 'strike', 'code'] as const;

/** A colour name, or undefined for none or BlockNote's 'default'. */
const colourName = (v: unknown) => (typeof v === 'string' && v !== '' && v !== 'default' ? v : undefined);

function textStyles(raw: unknown): TextStyles {
  const out: TextStyles = {};
  if (!raw || typeof raw !== 'object') return out;
  const s = raw as Record<string, unknown>;
  for (const flag of FLAGS) if (s[flag] === true) out[flag] = true;
  const textColor = colourName(s.textColor);
  const backgroundColor = colourName(s.backgroundColor);
  if (textColor) out.textColor = textColor;
  if (backgroundColor) out.backgroundColor = backgroundColor;
  return out;
}

function styledText(raw: unknown): StyledText | null {
  if (typeof raw === 'string') return { text: raw, styles: {} };
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.type !== 'text' || typeof r.text !== 'string') return null;
  return { text: r.text, styles: textStyles(r.styles) };
}

/**
 * A block's inline content as text runs and links. A string is one plain run; a link's href goes
 * through `safeUrl` (undefined when refused: the text stays, without the link); anything else is skipped.
 */
export function inlineItems(content: unknown): InlineItem[] {
  if (typeof content === 'string') return content ? [{ kind: 'text', text: content, styles: {} }] : [];
  if (!Array.isArray(content)) return [];
  const out: InlineItem[] = [];
  for (const item of content) {
    if (item && typeof item === 'object' && (item as { type?: unknown }).type === 'link') {
      const link = item as { href?: unknown; content?: unknown };
      const inner: unknown[] = typeof link.content === 'string' ? [link.content] : Array.isArray(link.content) ? link.content : [];
      out.push({ kind: 'link', href: safeUrl(link.href, 'link'), content: inner.map(styledText).filter((t): t is StyledText => t !== null) });
      continue;
    }
    const text = styledText(item);
    if (text) out.push({ kind: 'text', ...text });
  }
  return out;
}

const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
const LINK_SCHEMES: ReadonlySet<string> = new Set(['http', 'https', 'mailto', 'tel']);
const MEDIA_SCHEMES: ReadonlySet<string> = new Set(['http', 'https', 'data', 'blob']);

/**
 * A saved URL when it is safe in an `href` (`link`) or in a media `src` or file link (`media`):
 * relative, or an allowed scheme (links: http, https, mailto, tel; media: http, https, data, blob).
 * Anything else (javascript:, vbscript:, ...) gives undefined. Browsers ignore tabs, newlines and
 * spaces inside a scheme, so the check does too.
 */
export function safeUrl(value: unknown, use: 'link' | 'media'): string | undefined {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  if (!url) return undefined;
  const scheme = SCHEME.exec(url.replace(/[\u0000- ]/g, ''))?.[1]?.toLowerCase();
  if (scheme === undefined) return url;
  return (use === 'link' ? LINK_SCHEMES : MEDIA_SCHEMES).has(scheme) ? url : undefined;
}

/** A block's props, or {} when there are none. */
export function blockProps(block: StoredBlock): Record<string, unknown> {
  const props = block.props;
  return props && typeof props === 'object' ? (props as Record<string, unknown>) : {};
}

/** A block's children (already filtered by `contentBlocks`). */
export function blockChildren(block: StoredBlock): StoredBlock[] {
  return Array.isArray(block.children) ? (block.children as StoredBlock[]) : [];
}

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** A heading's level, 1 to 6; BlockNote leaves out a level at its default (1). */
export function headingLevel(block: StoredBlock): HeadingLevel {
  const level = Number(blockProps(block).level);
  return (Number.isInteger(level) && level >= 1 && level <= 6 ? level : 1) as HeadingLevel;
}

/** A block's text and background colour names, without BlockNote's 'default'. */
export function blockColours(block: StoredBlock): { textColor: string | undefined; backgroundColor: string | undefined } {
  const props = blockProps(block);
  return { textColor: colourName(props.textColor), backgroundColor: colourName(props.backgroundColor) };
}

export type ListType = 'bulletListItem' | 'numberedListItem' | 'checkListItem';
const LIST_TYPES: ReadonlySet<string> = new Set<ListType>(['bulletListItem', 'numberedListItem', 'checkListItem']);

export type BlockRun = { kind: 'list'; type: ListType; start: number | undefined; blocks: StoredBlock[] } | { kind: 'block'; block: StoredBlock };

/**
 * Sibling blocks, with consecutive list items of one type gathered into one list. As in BlockNote, a
 * numbered item with its own `start` begins a new list numbered from there.
 */
export function blockRuns(blocks: StoredBlock[]): BlockRun[] {
  const runs: BlockRun[] = [];
  for (const block of blocks) {
    if (!LIST_TYPES.has(block.type)) {
      runs.push({ kind: 'block', block });
      continue;
    }
    const type = block.type as ListType;
    const ownStart = blockProps(block).start;
    const start = type === 'numberedListItem' && typeof ownStart === 'number' && Number.isInteger(ownStart) ? ownStart : undefined;
    const last = runs[runs.length - 1];
    if (last?.kind === 'list' && last.type === type && start === undefined) last.blocks.push(block);
    else runs.push({ kind: 'list', type, start, blocks: [block] });
  }
  return runs;
}

export interface TableCellView {
  content: InlineItem[];
  header: boolean;
  colSpan: number | undefined;
  rowSpan: number | undefined;
  textColor: string | undefined;
  backgroundColor: string | undefined;
  textAlignment: string | undefined;
}

export interface TableView {
  rows: TableCellView[][];
  /** Saved column widths in px (undefined: the column takes what it needs). */
  columnWidths: (number | undefined)[];
}

const span = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 1 ? v : undefined);

/**
 * A table's content as rows of cells. A cell is inline content (older saves) or a `tableCell` with its
 * own props; cells in the first `headerRows` rows or `headerCols` columns are header cells. Null when
 * the content is not a table's.
 */
export function tableView(content: unknown): TableView | null {
  if (!content || typeof content !== 'object') return null;
  const c = content as { type?: unknown; rows?: unknown; headerRows?: unknown; headerCols?: unknown; columnWidths?: unknown };
  if (c.type !== 'tableContent' || !Array.isArray(c.rows)) return null;
  const headerRows = typeof c.headerRows === 'number' ? c.headerRows : 0;
  const headerCols = typeof c.headerCols === 'number' ? c.headerCols : 0;
  const rows = c.rows.map((row: unknown, r: number) => {
    const cells = row && typeof row === 'object' && Array.isArray((row as { cells?: unknown }).cells) ? (row as { cells: unknown[] }).cells : [];
    return cells.map((cell, col): TableCellView => {
      const isCell = !!cell && typeof cell === 'object' && !Array.isArray(cell) && (cell as { type?: unknown }).type === 'tableCell';
      const rawProps = isCell ? (cell as { props?: unknown }).props : undefined;
      const props = rawProps && typeof rawProps === 'object' ? (rawProps as Record<string, unknown>) : {};
      return {
        content: inlineItems(isCell ? (cell as { content?: unknown }).content : cell),
        header: r < headerRows || col < headerCols,
        colSpan: span(props.colspan),
        rowSpan: span(props.rowspan),
        textColor: colourName(props.textColor),
        backgroundColor: colourName(props.backgroundColor),
        textAlignment: typeof props.textAlignment === 'string' ? props.textAlignment : undefined,
      };
    });
  });
  const widths: unknown[] = Array.isArray(c.columnWidths) ? c.columnWidths : [];
  return { rows, columnWidths: widths.map((w) => (typeof w === 'number' && w > 0 ? w : undefined)) };
}

// ---------------------------------------------------------------------------
// A one-line summary of the saved page content, for the product dialog's "Page content" card.

export type PageContentSummary = { kind: 'blank' } | { kind: 'unreadable' } | { kind: 'text'; text: string } | { kind: 'no-text' };

const MEDIA_BLOCK_TYPES: ReadonlySet<string> = new Set(['image', 'video', 'audio', 'file', 'table']);

/** The first block, in reading order (children after their parent), that has text. */
function firstText(blocks: StoredBlock[]): string | null {
  for (const block of blocks) {
    const text = inlineItems(block.content)
      .map((item) => (item.kind === 'link' ? item.content.map((c) => c.text).join('') : item.text))
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    if (text) return text;
    const inner = firstText(blockChildren(block));
    if (inner) return inner;
  }
  return null;
}

function hasMedia(blocks: StoredBlock[]): boolean {
  return blocks.some((b) => MEDIA_BLOCK_TYPES.has(b.type) || hasMedia(blockChildren(b)));
}

/**
 * What the saved long description holds: blank (nothing, or only empty blocks), unreadable (the editor's
 * corrupt-content guard applies), the first heading or text, or content with no text (media only).
 */
export function pageContentSummary(value: string | null | undefined): PageContentSummary {
  if (isBlankPageContent(value)) return { kind: 'blank' };
  if (isCorruptPageContent(value)) return { kind: 'unreadable' };
  const blocks = editorBlocks(value);
  const text = firstText(blocks);
  if (text) return { kind: 'text', text };
  return hasMedia(blocks) ? { kind: 'no-text' } : { kind: 'blank' };
}
