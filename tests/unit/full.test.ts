import { describe, it, expect } from 'vitest';
import { cx, merge, createMerge, cn, variants, slots } from '../../src/full/index';

describe('full module exports', () => {
  it('should export cx function', () => {
    expect(typeof cx).toBe('function');
    expect(cx('foo', 'bar')).toBe('foo bar');
  });

  it('should export merge function', () => {
    expect(typeof merge).toBe('function');
    expect(merge('p-4', 'p-8')).toBe('p-8');
  });

  it('should export createMerge function', () => {
    expect(typeof createMerge).toBe('function');
    const customMerge = createMerge({ prefix: 'tw-' });
    expect(typeof customMerge).toBe('function');
  });

  it('should export cn function', () => {
    expect(typeof cn).toBe('function');
    expect(cn('p-4', 'p-8')).toBe('p-8');
  });

  it('should export variants function', () => {
    expect(typeof variants).toBe('function');
    const button = variants({
      base: 'btn',
      variants: {
        size: { sm: 'btn-sm', lg: 'btn-lg' },
      },
    });
    expect(button({ size: 'sm' })).toContain('btn-sm');
  });

  it('should export slots function', () => {
    expect(typeof slots).toBe('function');
    const card = slots({
      slots: {
        root: 'card',
        header: 'card-header',
      },
    });
    const { root, header } = card();
    expect(root()).toContain('card');
    expect(header()).toContain('card-header');
  });
});
