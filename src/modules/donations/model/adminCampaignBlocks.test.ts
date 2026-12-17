import { describe, expect, it } from 'vitest';

import { isBlankPageContent, isCorruptPageContent } from './adminCampaignBlocks';

describe('isBlankPageContent', () => {
  it('treats empty values and an empty list as blank', () => {
    expect(isBlankPageContent('')).toBe(true);
    expect(isBlankPageContent(null)).toBe(true);
    expect(isBlankPageContent(undefined)).toBe(true);
    expect(isBlankPageContent('[]')).toBe(true);
  });

  it('treats other text as content', () => {
    expect(isBlankPageContent('[{"type":"paragraph"}]')).toBe(false);
    expect(isBlankPageContent(' [] ')).toBe(false);
  });
});

describe('isCorruptPageContent', () => {
  it('is false for blank content and for a list', () => {
    expect(isCorruptPageContent('')).toBe(false);
    expect(isCorruptPageContent(null)).toBe(false);
    expect(isCorruptPageContent('[]')).toBe(false);
    expect(isCorruptPageContent('[{"type":"paragraph"}]')).toBe(false);
  });

  it('is true for invalid JSON and for JSON that is not a list', () => {
    expect(isCorruptPageContent('{not json')).toBe(true);
    expect(isCorruptPageContent('{"type":"paragraph"}')).toBe(true);
    expect(isCorruptPageContent('"text"')).toBe(true);
  });
});
