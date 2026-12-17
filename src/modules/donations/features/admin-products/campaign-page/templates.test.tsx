import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { BlockNoteEditor, type PartialBlock } from '@blocknote/core';
import { renderWithTheme } from '@/platform/ui/testing';
import { editorBlocks } from '@/modules/donations/model/campaignContent';
import CampaignContent from '@/modules/donations/components/campaign-page/CampaignContent';
import { templateBlocks, templateKeyOf, templateValue, TEMPLATES } from './templates';
import { multiColumnSchema } from './schema';
import TemplatePicker from './TemplatePicker';

const allKeys = Object.keys(TEMPLATES).filter((key) => key !== 'blank');

/** Block types anywhere in a list, through children (columns hold their blocks there). */
function typesIn(blocks: { type?: string; children?: unknown[] }[]): string[] {
  return blocks.flatMap((b) => [b.type ?? '', ...typesIn((b.children ?? []) as { type?: string; children?: unknown[] }[])]);
}

describe('templates', () => {
  it('Blank is an empty value, and an unknown key gives no blocks', () => {
    expect(templateValue('blank')).toBe('');
    expect(templateKeyOf('')).toBe('blank');
    expect(templateBlocks('nope')).toEqual([]);
  });
});

describe.each(allKeys)('template %s', (key) => {
  const value = templateValue(key);

  it('round-trips through templateValue and editorBlocks, keeping every block', () => {
    expect(templateKeyOf(value)).toBe(key);
    const blocks = editorBlocks(value);
    expect(blocks.length).toBe(templateBlocks(key).length);
    expect(typesIn(blocks)).toEqual(typesIn(templateBlocks(key) as { type?: string; children?: unknown[] }[]));
  });

  it('the editor loads it', () => {
    const editor = BlockNoteEditor.create({ schema: multiColumnSchema });
    editor.replaceBlocks(editor.document, editorBlocks(value) as unknown as PartialBlock[]);
    expect(editor.document.length).toBeGreaterThanOrEqual(templateBlocks(key).length);
    expect(typesIn(editor.document)).toEqual(expect.arrayContaining(typesIn(templateBlocks(key) as { type?: string }[])));
  });

  it('the public page renders it, with its first heading one level down', () => {
    const { container } = renderWithTheme(<CampaignContent content={value} />);
    const first = templateBlocks(key)[0] as { type: string; content: { text: string }[] };
    expect(first.type).toBe('heading');
    expect(screen.getByRole('heading', { level: 2, name: first.content[0].text })).toBeInTheDocument();
    expect(container.querySelector('h1')).toBeNull();
  });
});

describe('TemplatePicker', () => {
  it('shows every template but Blank as a card, and passes the chosen key on', () => {
    const onSelect = vi.fn();
    renderWithTheme(<TemplatePicker onSelect={onSelect} />);
    for (const key of allKeys) expect(screen.getByRole('button', { name: new RegExp(`^${TEMPLATES[key].label}`) })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Building Fund/ }));
    expect(onSelect).toHaveBeenCalledWith('building');
    fireEvent.click(screen.getByRole('button', { name: 'Skip and start blank' }));
    expect(onSelect).toHaveBeenLastCalledWith('blank');
  });
});
