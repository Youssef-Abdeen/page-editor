import type { StripeProduct } from '@/types/api';

// The sample campaigns: between them they reach every state the list, the editor and the public page have.

type Inline = { type: 'text'; text: string; styles: Record<string, boolean | string> } | { type: 'link'; href: string; content: Inline[] };
type Block = { type: string; props?: Record<string, unknown>; content?: unknown; children?: Block[] };

const t = (text: string, styles: Record<string, boolean | string> = {}): Inline => ({ type: 'text', text, styles });
const h = (level: number, text: string, props = {}): Block => ({ type: 'heading', props: { level, ...props }, content: [t(text)] });
const p = (...content: (string | Inline)[]): Block => ({ type: 'paragraph', content: content.map((c) => (typeof c === 'string' ? t(c) : c)) });
const item = (type: string, text: string, props = {}, children: Block[] = []): Block => ({ type, props, content: [t(text)], children });
const image = (file: string, name: string, previewWidth = 700): Block => ({
  type: 'image',
  props: { url: `/media/seed/${file}`, name, caption: '', showPreview: true, previewWidth, textAlignment: 'center' },
});
const column = (...children: Block[]): Block => ({ type: 'column', props: { width: 1 }, children });
const row = (...cells: string[]) => ({ cells: cells.map((c) => [t(c)]) });

/** Uses every block type and text style, so the editor and the renderer can be compared side by side. */
const SHOWCASE: Block[] = [
  h(1, 'Warm meals for every family'),
  p('Each week our volunteers pack baskets for families who need a little help. This page uses ', t('every kind of block', { bold: true }), ' the editor offers. Change anything on the left and watch the preview follow.'),
  image('food-baskets.svg', 'A basket of food'),
  h(2, 'Where your gift goes'),
  {
    type: 'columnList',
    children: [
      column(h(3, '$25'), p('Fresh produce for one family for a week.')),
      column(h(3, '$50'), p('A full basket, delivered to the door.')),
      column(h(3, '$100'), p('A month of staples for a family of four.')),
    ],
  },
  {
    type: 'table',
    props: { textColor: 'default' },
    content: {
      type: 'tableContent',
      headerRows: 1,
      columnWidths: [undefined, undefined, undefined],
      rows: [row('Item', 'Per basket', 'Cost'), row('Rice and lentils', '4 kg', '$9'), row('Vegetables', '3 kg', '$8'), row('Oil, tea and dates', '1 each', '$8')],
    },
  },
  h(2, 'How it works'),
  item('numberedListItem', 'You give online.'),
  item('numberedListItem', 'We buy from local shops.'),
  item('numberedListItem', 'Volunteers pack and deliver.'),
  { type: 'quote', content: [t('The basket came the week I lost my job. I will never forget it.')] },
  h(2, 'This season'),
  item('checkListItem', 'Find a bigger packing space', { checked: true }),
  item('checkListItem', 'Add a second delivery day', { checked: false }),
  item('bulletListItem', 'What volunteers bring', {}, [item('bulletListItem', 'A warm coat'), item('bulletListItem', 'A car, if you have one')]),
  { type: 'divider' },
  item('toggleListItem', 'Can I choose which family I help?', {}, [p('No. The coordinator matches baskets to families, and their names stay private.')]),
  p(t('Italic', { italic: true }), ', ', t('underlined', { underline: true }), ', ', t('struck out', { strike: true }), ', ', t('coloured', { textColor: 'blue' }), ', ', t('highlighted', { backgroundColor: 'yellow' }), ' and ', { type: 'link', href: 'https://example.org', content: [t('a link')] }, '.'),
  { type: 'codeBlock', props: { language: 'text' }, content: [t('Reference: WINTER-FOOD')] },
  p(t('Thank you for sharing your table.', { bold: true })),
];

const base: Omit<StripeProduct, 'id' | 'name'> = {
  product_type: 'stripe',
  account_name: 'Demo account',
  description: null,
  banner_image_key: null,
  long_description: null,
  category: null,
  featured: false,
  visibility: 'public',
  status: 'active',
  goal: null,
  close_on_goal_completion: false,
  partner_ids: null,
  price_in_cents: 2500,
  mode: 'payment',
  currency: 'cad',
  interval: null,
  default_price_id: 'price_demo',
  total_raised: 0,
  donor_count: 0,
  highest_donation: 0,
};

export const SEED_PRODUCTS: StripeProduct[] = [
  {
    ...base,
    id: 'winter-food-baskets',
    name: 'Winter Food Baskets',
    description: 'Groceries for local families, all winter long.',
    banner_image_key: 'seed/banner-winter.svg',
    long_description: JSON.stringify(SHOWCASE),
    category: 'Relief',
    featured: true,
    goal: 2_500_000,
    total_raised: 1_642_500,
    donor_count: 312,
    highest_donation: 100_000,
  },
  {
    ...base,
    id: 'spring-appeal',
    name: 'Spring Appeal',
    description: 'A draft with no page yet: the editor opens on the template picker.',
    category: 'General',
    status: 'draft',
    mode: 'subscription',
    interval: 'month',
  },
  {
    ...base,
    id: 'community-garden',
    name: 'Community Garden',
    description: 'Written before the block editor: its page is HTML, which the public page still shows.',
    banner_image_key: 'seed/banner-garden.svg',
    long_description:
      '<h1>A garden for everyone</h1><p>We are turning an empty lot into <strong>forty shared beds</strong>.</p><ul><li>Seeds and tools</li><li>Raised beds people can reach from a wheelchair</li></ul><script>alert("removed by the sanitiser")</script>',
    category: 'Community',
    donor_count: 48,
    total_raised: 384_000,
  },
  {
    ...base,
    id: 'library-shelves',
    name: 'Library Shelves',
    description: 'Its saved content is damaged on purpose: the editor keeps it and asks before replacing it.',
    long_description: '[{"type":"paragraph","content":[{"type":"te',
    category: 'Community',
    status: 'draft',
  },
  {
    ...base,
    id: 'summer-camp-2025',
    name: 'Summer Camp 2025',
    description: 'Finished. Shown under the Inactive filter, where it can be reactivated.',
    category: 'Youth',
    status: 'inactive',
    goal: 800_000,
    total_raised: 812_000,
    donor_count: 97,
    highest_donation: 50_000,
  },
];
