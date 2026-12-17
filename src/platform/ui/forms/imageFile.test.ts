import { describe, expect, it } from 'vitest';
import {
  acceptAttribute,
  FIVE_MIB,
  formatFileSize,
  imageFileError,
  imageTypesLabel,
  WEB_IMAGE_TYPES,
  WEB_IMAGE_TYPES_WITH_GIF,
} from './imageFile';

const RULE = { maxBytes: FIVE_MIB, types: WEB_IMAGE_TYPES };
const file = (type: string, size: number, name = 'banner.png') => ({ name, type, size });

describe('formatFileSize', () => {
  it('uses MB from one MiB up and KB below', () => {
    expect(formatFileSize(6.2 * 1024 * 1024)).toBe('6.2 MB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB');
    expect(formatFileSize(340 * 1024)).toBe('340 KB');
    expect(formatFileSize(10)).toBe('1 KB');
  });
});

describe('imageTypesLabel', () => {
  it('joins the names', () => {
    expect(imageTypesLabel(WEB_IMAGE_TYPES)).toBe('JPG, PNG or WEBP');
    expect(imageTypesLabel(WEB_IMAGE_TYPES_WITH_GIF)).toBe('JPG, PNG, WEBP or GIF');
    expect(imageTypesLabel(['image/png'])).toBe('PNG');
  });
});

describe('acceptAttribute', () => {
  it('is the comma list', () => {
    expect(acceptAttribute(WEB_IMAGE_TYPES)).toBe('image/jpeg,image/png,image/webp');
  });
});

describe('imageFileError', () => {
  it('accepts a listed type within the limit, and exactly the limit', () => {
    expect(imageFileError(file('image/png', 1000), RULE)).toBeNull();
    expect(imageFileError(file('image/webp', FIVE_MIB), RULE)).toBeNull();
  });

  it('refuses a file over the limit with its size and the limit', () => {
    expect(imageFileError(file('image/png', FIVE_MIB + 1, 'big.png'), RULE)).toBe('big.png is too large (5.0 MB). The limit is 5.0 MB.');
    expect(imageFileError(file('image/jpeg', 7 * 1024 * 1024, 'big.jpg'), RULE)).toBe('big.jpg is too large (7.0 MB). The limit is 5.0 MB.');
  });

  it('refuses a type that is not listed', () => {
    expect(imageFileError(file('image/gif', 10, 'a.gif'), RULE)).toBe('a.gif is not a supported image. Use JPG, PNG or WEBP.');
    expect(imageFileError(file('application/pdf', 10, 'a.pdf'), RULE)).toBe('a.pdf is not a supported image. Use JPG, PNG or WEBP.');
    expect(imageFileError(file('', 10, 'a'), RULE)).toBe('a is not a supported image. Use JPG, PNG or WEBP.');
  });

  it('checks the type before the size', () => {
    expect(imageFileError(file('application/pdf', FIVE_MIB * 2, 'a.pdf'), RULE)).toContain('not a supported image');
  });

  it('accepts any image with image/*', () => {
    const any = { maxBytes: FIVE_MIB, types: ['image/*'] };
    expect(imageFileError(file('image/heic', 10), any)).toBeNull();
    expect(imageFileError(file('text/plain', 10, 'a.txt'), any)).toBe('a.txt is not an image. Choose an image file.');
  });
});
