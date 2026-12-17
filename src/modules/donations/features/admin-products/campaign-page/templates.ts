// The templates a campaign page can start from. Plain data, no BlockNote runtime. Text in square brackets
// is for the organisation to fill in.
import type { PartialBlock } from '@blocknote/core';

export interface PageTemplate {
  label: string;
  description: string;
  blocks: PartialBlock[];
}

// Short builders, so a template reads as an outline of its page.

type Run = { type: 'text'; text: string; styles: Record<string, boolean> };

const run = (text: string, bold = false): Run => ({ type: 'text', text, styles: bold ? { bold: true } : {} });
const colours = { textColor: 'default', backgroundColor: 'default' } as const;

const h1 = (text: string, textAlignment: 'left' | 'center' = 'left'): PartialBlock => ({
  type: 'heading',
  props: { level: 1, textAlignment, ...colours },
  content: [run(text)],
});
const h2 = (text: string): PartialBlock => ({ type: 'heading', props: { level: 2, textAlignment: 'left', ...colours }, content: [run(text)] });
const h3 = (text: string): PartialBlock => ({ type: 'heading', props: { level: 3, textAlignment: 'left', ...colours }, content: [run(text)] });
const p = (...content: (string | Run)[]): PartialBlock => ({
  type: 'paragraph',
  content: content.map((c) => (typeof c === 'string' ? run(c) : c)),
});
const closing = (text: string): PartialBlock => ({ type: 'paragraph', content: [run(text, true)] });
/** A bullet whose first part is bold ("[$X]: " then what it buys). */
const bullet = (lead: string, rest = ''): PartialBlock => ({
  type: 'bulletListItem',
  content: rest ? [run(lead, true), run(rest)] : [run(lead)],
});
const numbered = (text: string): PartialBlock => ({ type: 'numberedListItem', content: [run(text)] });
const check = (text: string, checked: boolean): PartialBlock => ({ type: 'checkListItem', props: { checked }, content: [run(text)] });
const quote = (text: string): PartialBlock => ({ type: 'quote', props: colours, content: [run(text)] });
const image = (caption: string): PartialBlock => ({
  type: 'image',
  props: { url: '', caption, textAlignment: 'center', backgroundColor: 'default', previewWidth: 700, showPreview: true, name: '' },
  content: undefined,
});
const table = (rows: string[][]): PartialBlock => ({
  type: 'table',
  props: { textColor: 'default' },
  content: {
    type: 'tableContent',
    headerRows: 1,
    columnWidths: rows[0].map(() => undefined),
    rows: rows.map((cells) => ({ cells: cells.map((cell) => [run(cell)]) })),
  },
});
/** Side-by-side columns (the multi-column blocks, which the default schema's PartialBlock does not type). */
const columns = (...cols: PartialBlock[][]): PartialBlock =>
  ({
    type: 'columnList',
    children: cols.map((children) => ({ type: 'column', props: { width: 1 }, children })),
  }) as unknown as PartialBlock;

const CLOSING_QUOTE = '[Add a short quote from someone your work has helped, with their permission]';

/** Every template by key, in the order the picker shows them. `blank` is an empty page. */
export const TEMPLATES: Record<string, PageTemplate> = {
  blank: { label: 'Blank', description: 'Start from scratch', blocks: [] },
  simple: {
    label: 'Simple Campaign',
    description: 'Heading, story, image, closing message',
    blocks: [
      h1('Our Campaign'),
      p('Tell us why this cause matters. Share your story and connect with donors on a personal level. The more authentic, the better.'),
      image('Add a meaningful photo here'),
      closing('Every donation, big or small, makes a real difference. Thank you for your generosity and support.'),
    ],
  },
  impact: {
    label: 'Impact Story',
    description: 'Goals, where money goes, call to action',
    blocks: [
      h1('Make a Lasting Impact', 'center'),
      { type: 'paragraph', props: { textAlignment: 'center' }, content: [run('Join thousands of supporters making a real difference in our community.')] },
      h2('Where Your Money Goes'),
      bullet('$25: ', 'feeds a family for a week'),
      bullet('$50: ', 'provides school supplies for a child'),
      bullet('$100: ', 'funds a month of medical care'),
      h2('Our Story'),
      p('Share the story of how this initiative came to be, who it helps, and why it matters. Real stories create real connections.'),
      image('Show your impact in action'),
      closing('Your generosity fuels our mission. Thank you for standing with us.'),
    ],
  },
  fundraiser: {
    label: 'Fundraiser',
    description: 'Goal-oriented with priorities and timeline',
    blocks: [
      h1('Help Us Reach Our Goal'),
      image(''),
      h2('Why We Need Your Help'),
      p('Explain the challenge you\'re trying to solve and why now is the right time to act. Be specific. Donors respond to clarity.'),
      h2('What Your Donation Will Fund'),
      numbered('First priority: describe it here'),
      numbered('Second priority: describe it here'),
      numbered('Third priority: describe it here'),
      h2('Our Timeline'),
      p('Share key milestones: when the campaign ends, when funds will be deployed, when you expect to see results.'),
      closing('Together we can make this happen. Thank you for your trust and your generosity.'),
    ],
  },
  building: {
    label: 'Building Fund',
    description: 'The project, phases, cost breakdown',
    blocks: [
      h1('Build With Us'),
      p('[Describe the building: what it will offer, who it will serve, and where the project stands today.]'),
      image('Add a photo or drawing of the planned building'),
      h2('Progress'),
      check('Phase 1: [for example, purchase of the land]', true),
      check('Phase 2: [for example, design and permits]', false),
      check('Phase 3: [for example, construction]', false),
      check('Phase 4: [for example, fit-out and opening]', false),
      h2('Cost breakdown'),
      table([
        ['Item', 'Cost'],
        ['[Item]', '[$X]'],
        ['[Item]', '[$X]'],
        ['Total', '[$X]'],
      ]),
      quote(CLOSING_QUOTE),
      closing('Thank you for building with us.'),
    ],
  },
  emergency: {
    label: 'Emergency Relief',
    description: 'The crisis, what each gift provides',
    blocks: [
      h1('Emergency Appeal: [the crisis]'),
      p('[Describe the crisis: what happened, where, and who needs help now.]'),
      image('Add a photo from the affected area'),
      h2('What your donation provides'),
      columns(
        [h3('[$X]'), p('[for example, a food parcel for a family]')],
        [h3('[$X]'), p('[for example, clean water for a week]')],
        [h3('[$X]'), p('[for example, emergency shelter]')],
      ),
      h2('Our partners on the ground'),
      p('[Name the partners who deliver the aid, and how you work with them.]'),
      h2('Accountability'),
      p('[Explain how donations are tracked, when donors will hear what was delivered, and where reports are published.]'),
      quote(CLOSING_QUOTE),
      closing('Please give now. Every gift helps.'),
    ],
  },
  sponsorship: {
    label: 'Sponsorship',
    description: 'Monthly giving, what it covers, updates',
    blocks: [
      h1('Become a Sponsor'),
      p('[Introduce your sponsorship programme: who is sponsored, where, and how they are chosen.]'),
      image('Add a photo, with permission'),
      h2('Monthly giving'),
      p(run('[$X] a month', true), run(' sponsors [a child, a student or a family]. [Say how long a sponsorship usually lasts.]')),
      h2('What a sponsorship covers'),
      bullet('Food: ', '[what is provided]'),
      bullet('Education: ', '[fees, books, uniform]'),
      bullet('Health: ', '[medical care]'),
      h2('How you hear back'),
      p('[Describe the updates sponsors receive, and how often.]'),
      quote(CLOSING_QUOTE),
      closing('Thank you for standing with them, month after month.'),
    ],
  },
};

/** A template's blocks by key ([] for 'blank' or an unknown key). */
export function templateBlocks(key: string): PartialBlock[] {
  return TEMPLATES[key]?.blocks ?? [];
}

/** A template as a stored long description: its blocks as JSON, or '' for the blank one. */
export function templateValue(key: string): string {
  const blocks = templateBlocks(key);
  return blocks.length ? JSON.stringify(blocks) : '';
}

/** The template a stored value came from, if it is one unchanged ('blank' for an empty value). */
export function templateKeyOf(value: string): string | undefined {
  return Object.keys(TEMPLATES).find((key) => templateValue(key) === value);
}
