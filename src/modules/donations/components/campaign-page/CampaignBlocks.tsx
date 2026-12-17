import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';
import { InsertDriveFileOutlined } from '@mui/icons-material';
import { grey } from '@mui/material/colors';
import type { StoredBlock } from '@/modules/donations/model/adminCampaignBlocks';
import {
  blockChildren,
  blockColours,
  blockProps,
  blockRuns,
  headingLevel,
  inlineItems,
  safeUrl,
  tableView,
  type BlockRun,
  type HeadingLevel,
  type InlineItem,
  type StyledText,
} from '@/modules/donations/model/campaignContent';
import { contentBackgroundColour, contentTextColour, isContentBackgroundColour, isContentTextColour } from './contentColours';

type Sx = SystemStyleObject<Theme>;

function colourSx(textColor: string | undefined, backgroundColor: string | undefined): Sx {
  return {
    ...(isContentTextColour(textColor) && { color: (t: Theme) => contentTextColour(t, textColor) }),
    ...(isContentBackgroundColour(backgroundColor) && { bgcolor: (t: Theme) => contentBackgroundColour(t, backgroundColor) }),
  };
}

const TEXT_ALIGN: Record<string, 'left' | 'center' | 'right' | 'justify'> = { left: 'left', center: 'center', right: 'right', justify: 'justify' };
const FLEX_ALIGN: Record<string, 'flex-start' | 'center' | 'flex-end'> = { left: 'flex-start', center: 'center', right: 'flex-end', justify: 'flex-start' };

/** Text alignment, colours: the props every text block shares. */
function textBlockSx(block: StoredBlock): Sx {
  const { textColor, backgroundColor } = blockColours(block);
  const align = TEXT_ALIGN[String(blockProps(block).textAlignment)];
  return { ...colourSx(textColor, backgroundColor), ...(align && { textAlign: align }) };
}

// ---------------------------------------------------------------------------
// Inline content

function Text({ text, styles }: StyledText) {
  let node: ReactNode = text;
  if (styles.code) node = <Box component="code" sx={{ fontFamily: 'monospace' }}>{node}</Box>;
  if (styles.bold) node = <strong>{node}</strong>;
  if (styles.italic) node = <em>{node}</em>;
  if (styles.underline) node = <u>{node}</u>;
  if (styles.strike) node = <s>{node}</s>;
  if (styles.textColor || styles.backgroundColor) node = <Box component="span" sx={colourSx(styles.textColor, styles.backgroundColor)}>{node}</Box>;
  return <>{node}</>;
}

function Inline({ items }: { items: InlineItem[] }) {
  return (
    <>
      {items.map((item, i) => {
        if (item.kind === 'text') return <Text key={i} text={item.text} styles={item.styles} />;
        const content = item.content.map((t, j) => <Text key={j} text={t.text} styles={t.styles} />);
        if (!item.href) return <span key={i}>{content}</span>;
        // A link to another site opens in a new tab, so the visitor keeps the campaign page.
        const external = /^https?:/i.test(item.href);
        return (
          <a key={i} href={item.href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
            {content}
          </a>
        );
      })}
    </>
  );
}

const plainText = (items: InlineItem[]) => items.map((i) => (i.kind === 'text' ? i.text : i.content.map((t) => t.text).join(''))).join('');

// ---------------------------------------------------------------------------
// Blocks

/**
 * Content headings sit one level below the page title, the page's only h1 (variant h3): a level 1
 * heading is an h2, and so on (6 stays h6).
 */
const HEADING_VARIANT: Record<HeadingLevel, 'h4' | 'h5' | 'h6' | 'subtitle1'> = { 1: 'h4', 2: 'h5', 3: 'h6', 4: 'subtitle1', 5: 'subtitle1', 6: 'subtitle1' };
const HEADING_TAG: Record<HeadingLevel, 'h2' | 'h3' | 'h4' | 'h5' | 'h6'> = { 1: 'h2', 2: 'h3', 3: 'h4', 4: 'h5', 5: 'h6', 6: 'h6' };

const BODY: Sx = { typography: 'body1', m: 0 };
/** The space BlockNote's blocks had (as it was), as padding so it does not collapse. */
const BLOCK_Y: Sx = { py: 0.5 };
const PARAGRAPH: Sx = { ...BODY, py: 0.75, '&:empty::before': { content: '"\\00a0"' } };
const HEADING: Sx = { m: 0, pt: 2, pb: 0.5, color: 'text.primary' };
const QUOTE: Sx = {
  ...BODY,
  ...BLOCK_Y,
  my: 0.5,
  borderInlineStart: (t: Theme) => `4px solid ${t.palette.primary.main}`,
  paddingInlineStart: 2,
  marginInline: 0,
  color: 'text.secondary',
  fontStyle: 'italic',
};
const CODE: Sx = {
  m: 0,
  my: 0.5,
  p: 3,
  bgcolor: grey[900],
  color: 'common.white',
  borderRadius: (t: Theme) => t.radius.sm,
  overflowX: 'auto',
  whiteSpace: 'pre',
  tabSize: 2,
  fontFamily: 'monospace',
};
const DIVIDER: Sx = { border: 'none', borderTop: 1, borderColor: 'divider', my: 1 };
/** Children of a block that is not a list item: indented as in BlockNote (24px), on the reading side. */
const NESTED: Sx = { paddingInlineStart: 3 };

const LIST: Record<'ul' | 'ol' | 'check', Sx> = {
  ul: { m: 0, paddingInlineStart: 3 },
  ol: { m: 0, paddingInlineStart: 3 },
  check: { m: 0, p: 0, listStyle: 'none' },
};
const ITEM: Sx = { ...BODY, ...BLOCK_Y };

const MEDIA_BOX: Sx = { py: 1.5, display: 'flex', minWidth: 0 };
const MEDIA: Sx = { maxWidth: '100%', height: 'auto', display: 'block', borderRadius: (t: Theme) => t.radius.md };

const keyOf = (block: StoredBlock, i: number) => (typeof block.id === 'string' ? block.id : `#${i}`);
const width = (v: unknown) => (typeof v === 'number' && v > 0 ? v : undefined);

function Children({ block }: { block: StoredBlock }) {
  const children = blockChildren(block);
  if (!children.length) return null;
  return (
    <Box sx={NESTED}>
      <Blocks blocks={children} />
    </Box>
  );
}

function ListRun({ run }: { run: Extract<BlockRun, { kind: 'list' }> }) {
  const check = run.type === 'checkListItem';
  const tag = run.type === 'numberedListItem' ? 'ol' : 'ul';
  return (
    <Box component={tag} data-block-list={run.type} sx={LIST[check ? 'check' : tag]} {...(run.start !== undefined && run.start !== 1 && { start: run.start })}>
      {run.blocks.map((block, i) => {
        const items = inlineItems(block.content);
        const children = blockChildren(block);
        const nested = children.length ? <Blocks blocks={children} /> : null;
        if (!check) {
          return (
            <Box component="li" key={keyOf(block, i)} data-block={block.type} sx={[ITEM, textBlockSx(block)]}>
              <Inline items={items} />
              {nested}
            </Box>
          );
        }
        const checked = blockProps(block).checked === true;
        return (
          <Box component="li" key={keyOf(block, i)} data-block={block.type} sx={[ITEM, textBlockSx(block)]}>
            <Box component="label" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <Box component="input" type="checkbox" checked={checked} disabled readOnly sx={{ m: 0, mt: '0.3em', flexShrink: 0 }} />
              <Box component="span" sx={checked ? { textDecoration: 'line-through' } : undefined}>
                <Inline items={items} />
              </Box>
            </Box>
            {nested && <Box sx={NESTED}>{nested}</Box>}
          </Box>
        );
      })}
    </Box>
  );
}

function MediaBlock({ block }: { block: StoredBlock }) {
  const props = blockProps(block);
  const url = safeUrl(props.url, 'media');
  if (!url) return null;
  const name = typeof props.name === 'string' ? props.name : '';
  const justify = FLEX_ALIGN[String(props.textAlignment)] ?? 'flex-start';
  if (props.showPreview !== false && block.type === 'image') {
    return (
      <Box data-block="image" sx={{ ...MEDIA_BOX, justifyContent: justify }}>
        <Box component="img" src={url} alt={name} loading="lazy" sx={{ ...MEDIA, width: width(props.previewWidth) ?? 'auto' }} />
      </Box>
    );
  }
  if (props.showPreview !== false && block.type === 'video') {
    return (
      <Box data-block="video" sx={{ ...MEDIA_BOX, justifyContent: justify }}>
        <Box component="video" src={url} controls preload="metadata" aria-label={name || undefined} sx={{ ...MEDIA, width: width(props.previewWidth) ?? '100%' }} />
      </Box>
    );
  }
  if (props.showPreview !== false && block.type === 'audio') {
    return (
      <Box data-block="audio" sx={MEDIA_BOX}>
        <Box component="audio" src={url} controls preload="metadata" aria-label={name || undefined} sx={{ width: '100%' }} />
      </Box>
    );
  }
  return (
    <Box data-block={block.type} sx={MEDIA_BOX}>
      <Box
        component="a"
        href={url}
        download={name || true}
        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, p: 0.5, typography: 'body1', minWidth: 0 }}
      >
        <InsertDriveFileOutlined fontSize="small" aria-hidden />
        {name || 'File'}
      </Box>
    </Box>
  );
}

/**
 * A table scrolls inside its own box. Fades at the edges show there is more to the side: the covers
 * (background-attachment local) scroll with the table and hide the shadows (scroll) when an edge is
 * reached, so a table that fits shows none. Symmetric, so it works in either direction.
 */
const TABLE_SCROLL: Sx = {
  my: 1,
  maxWidth: '100%',
  overflowX: 'auto',
  scrollbarWidth: 'thin',
  background: (t: Theme) => {
    const page = t.palette.background.default;
    const shadow = alpha(t.palette.text.primary, 0.24);
    return [
      `linear-gradient(to right, ${page} 30%, ${alpha(page, 0)}) left center / 40px 100% no-repeat local`,
      `linear-gradient(to left, ${page} 30%, ${alpha(page, 0)}) right center / 40px 100% no-repeat local`,
      `radial-gradient(farthest-side at 0 50%, ${shadow}, ${alpha(shadow, 0)}) left center / 14px 100% no-repeat scroll`,
      `radial-gradient(farthest-side at 100% 50%, ${shadow}, ${alpha(shadow, 0)}) right center / 14px 100% no-repeat scroll`,
    ].join(', ');
  },
  '&:focus-visible': { outline: (t: Theme) => `2px solid ${t.palette.primary.main}`, outlineOffset: 2 },
};
/**
 * Separate borders, each inside its cell: a collapsed border lies half outside the table, and the
 * scroll box cut its outer edge off. The table draws the top and start edges, each cell its end and
 * bottom.
 */
const line = (t: Theme) => `1px solid ${t.palette.divider}`;
const TABLE: Sx = { borderCollapse: 'separate', borderSpacing: 0, minWidth: '100%', borderTop: line, borderInlineStart: line };
/** Cells keep a readable width on a phone; past that the box scrolls. */
const CELL: Sx = {
  ...BODY,
  minWidth: (t: Theme) => t.spacing(14),
  borderInlineEnd: line,
  borderBottom: line,
  py: 0.625,
  px: 1.25,
  verticalAlign: 'top',
  overflowWrap: 'break-word',
};

function TableBlock({ block }: { block: StoredBlock }) {
  const table = tableView(block.content);
  if (!table) return null;
  const { textColor } = blockColours(block);
  return (
    // Focusable, so a keyboard can scroll it.
    <Box data-block="table" role="region" aria-label="Table" tabIndex={0} sx={TABLE_SCROLL}>
      <Box component="table" sx={{ ...TABLE, ...colourSx(textColor, undefined) }}>
        {table.columnWidths.some((w) => w !== undefined) && (
          <colgroup>
            {table.columnWidths.map((w, i) => <col key={i} style={w ? { width: w } : undefined} />)}
          </colgroup>
        )}
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <Box
                  component={cell.header ? 'th' : 'td'}
                  key={c}
                  colSpan={cell.colSpan}
                  rowSpan={cell.rowSpan}
                  sx={{
                    ...CELL,
                    textAlign: TEXT_ALIGN[cell.textAlignment ?? ''] ?? 'start',
                    ...(cell.header && { fontWeight: 'fontWeightBold' }),
                    ...colourSx(cell.textColor, cell.backgroundColor),
                  }}
                >
                  <Inline items={cell.content} />
                </Box>
              ))}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}

function Block({ block }: { block: StoredBlock }) {
  const items = () => inlineItems(block.content);
  switch (block.type) {
    case 'paragraph':
      return (
        <>
          <Box component="p" data-block="paragraph" sx={[PARAGRAPH, textBlockSx(block)]}>
            <Inline items={items()} />
          </Box>
          <Children block={block} />
        </>
      );
    case 'heading': {
      const level = headingLevel(block);
      const heading = (
        <Typography variant={HEADING_VARIANT[level]} component={HEADING_TAG[level]} data-block="heading" sx={[HEADING, textBlockSx(block)]}>
          <Inline items={items()} />
        </Typography>
      );
      // A toggleable heading folds its children; the page shows it open (nothing saved says otherwise).
      if (blockProps(block).isToggleable === true) {
        return (
          <Box component="details" open data-block="toggleHeading">
            {/* The heading flows after the marker instead of under it. */}
            <Box component="summary" sx={{ cursor: 'pointer', '& > [data-block="heading"]': { display: 'inline-block' } }}>
              {heading}
            </Box>
            <Children block={block} />
          </Box>
        );
      }
      return (
        <>
          {heading}
          <Children block={block} />
        </>
      );
    }
    case 'quote':
      return (
        <>
          <Box component="blockquote" data-block="quote" sx={[QUOTE, textBlockSx(block)]}>
            <Inline items={items()} />
          </Box>
          <Children block={block} />
        </>
      );
    case 'codeBlock':
      return (
        <Box component="pre" data-block="codeBlock" sx={CODE}>
          <code>{plainText(items())}</code>
        </Box>
      );
    case 'divider':
      return <Box component="hr" data-block="divider" sx={DIVIDER} />;
    case 'toggleListItem':
      return (
        <Box component="details" data-block="toggleListItem" sx={[ITEM, textBlockSx(block)]}>
          <Box component="summary" sx={{ cursor: 'pointer' }}>
            <Inline items={items()} />
          </Box>
          <Children block={block} />
        </Box>
      );
    case 'image':
    case 'video':
    case 'audio':
    case 'file':
      return <MediaBlock block={block} />;
    case 'table':
      return <TableBlock block={block} />;
    case 'columnList':
      return (
        <Box data-block="columnList" sx={{ display: 'flex', gap: 3, py: 1 }}>
          {blockChildren(block).map((column, i) => (
            <Box key={keyOf(column, i)} data-block="column" sx={{ flex: `${width(blockProps(column).width) ?? 1} 1 0%`, minWidth: 0 }}>
              <Blocks blocks={blockChildren(column)} />
            </Box>
          ))}
        </Box>
      );
    case 'column':
      // Only inside a columnList; on its own, its blocks.
      return <Blocks blocks={blockChildren(block)} />;
    default:
      return null;
  }
}

function Blocks({ blocks }: { blocks: StoredBlock[] }) {
  return (
    <>
      {blockRuns(blocks).map((run, i) =>
        run.kind === 'list' ? <ListRun key={keyOf(run.blocks[0], i)} run={run} /> : <Block key={keyOf(run.block, i)} block={run.block} />,
      )}
    </>
  );
}

/**
 * Root: a size container, so columns stack when the content itself is narrow (a phone, or a narrow
 * left column), whatever the viewport. Text keeps its line breaks and wraps anywhere; each text block
 * takes its direction from its own text.
 */
const ROOT: Sx = {
  containerType: 'inline-size',
  width: '100%',
  minWidth: 0,
  color: 'text.primary',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  '& p, & li, & h1, & h2, & h3, & h4, & h5, & h6, & blockquote, & summary, & td, & th': { unicodeBidi: 'plaintext' },
  '& > [data-block="heading"]:first-of-type:first-child': { pt: 0 },
  '& a': { color: 'primary.dark', textDecoration: 'underline' },
  // The global reset removes list markers; BlockNote's are a disc, a circle, then a square by depth.
  '& ul': { listStyleType: 'disc' },
  '& ul ul': { listStyleType: 'circle' },
  '& ul ul ul': { listStyleType: 'square' },
  '& ol': { listStyleType: 'decimal' },
  '& ul[data-block-list="checkListItem"]': { listStyleType: 'none' },
  '@container (max-width: 599.95px)': {
    '& [data-block="columnList"]': { flexDirection: 'column', gap: 1 },
  },
};

/**
 * Saved blocks (already filtered by `contentBlocks`) as plain HTML: no editor code on the page.
 * Covers every type in `CONTENT_BLOCK_TYPES`.
 */
export default function CampaignBlocks({ blocks }: { blocks: StoredBlock[] }) {
  return (
    <Box sx={ROOT}>
      <Blocks blocks={blocks} />
    </Box>
  );
}
