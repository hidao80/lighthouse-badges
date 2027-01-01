import { describe, expect, it } from 'vitest';
import { parseCategories, urlSchema } from '../../src/schemas.js';

describe('urlSchema', () => {
  it.each([
    ['https://example.com'],
    ['HTTPS://example.com/path?q=1#hash'],
    ['http://localhost:3000'],
    ['http://127.0.0.1:8080'],
    ['http://[::1]:8080'],
    ['https://日本語.jp/'],
  ])('accepts %s', (url) => {
    expect(urlSchema.safeParse(url).success).toBe(true);
  });

  it.each([
    ['ftp://example.com'],
    ['file:///etc/passwd'],
    ['javascript:alert(1)'],
    ['example.com'],
    [''],
  ])('rejects %j', (url) => {
    expect(urlSchema.safeParse(url).success).toBe(false);
  });
});

describe('parseCategories', () => {
  it('accepts boundary, null and missing scores', () => {
    const categories = {
      performance: { score: 0 },
      accessibility: { score: 1 },
      seo: { score: null },
    };

    expect(parseCategories(categories)).toEqual(categories);
  });

  it.each([['0.9'], [1.5], [-0.1], [Number.NaN]])(
    'throws a readable error for score %j',
    (score) => {
      expect(() => parseCategories({ seo: { score } })).toThrow(
        /^Unexpected Lighthouse result: .*\n.*seo\.score/,
      );
    },
  );

  it('throws when categories is missing', () => {
    expect(() => parseCategories(undefined)).toThrow(
      'Unexpected Lighthouse result',
    );
  });
});
