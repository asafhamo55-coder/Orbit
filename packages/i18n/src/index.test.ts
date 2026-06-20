import { describe, expect, it } from 'vitest';
import en from './messages/en.json';
import he from './messages/he.json';
import { getDirection, isRtl } from './index';

function keyPaths(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) =>
    keyPaths(v, prefix ? `${prefix}.${k}` : k),
  );
}

describe('i18n', () => {
  it('he is RTL, en is LTR', () => {
    expect(getDirection('he')).toBe('rtl');
    expect(isRtl('en')).toBe(false);
  });

  it('en and he catalogs have identical key sets', () => {
    expect(keyPaths(en).sort()).toEqual(keyPaths(he).sort());
  });
});
