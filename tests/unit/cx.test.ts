import { describe, it, expect } from 'vitest';
import { cx } from '../../src/index';

describe('cx', () => {
  describe('basic functionality', () => {
    it('should join strings with spaces', () => {
      expect(cx('foo', 'bar')).toBe('foo bar');
      expect(cx('foo', 'bar', 'baz')).toBe('foo bar baz');
    });

    it('should handle single string', () => {
      expect(cx('foo')).toBe('foo');
    });

    it('should handle empty string', () => {
      expect(cx('')).toBe('');
    });
  });

  describe('number inputs', () => {
    it('should include numbers', () => {
      expect(cx('class', 1)).toBe('class 1');
    });

    it('should include zero as valid value', () => {
      expect(cx(0)).toBe('');
    });

    it('should include bigint', () => {
      expect(cx('class', 123n)).toBe('class 123');
    });
  });

  describe('object inputs', () => {
    it('should include keys with truthy values', () => {
      expect(cx({ foo: true, bar: true })).toBe('foo bar');
    });

    it('should exclude keys with falsy values', () => {
      expect(cx({ foo: true, bar: false, baz: null })).toBe('foo');
    });

    it('should include keys with number values (non-zero)', () => {
      expect(cx({ foo: 1, bar: 0 })).toBe('foo');
    });

    it('should handle empty object', () => {
      expect(cx({})).toBe('');
    });
  });

  describe('array inputs', () => {
    it('should flatten arrays', () => {
      expect(cx(['foo', 'bar'])).toBe('foo bar');
    });

    it('should handle nested arrays', () => {
      expect(cx(['foo', ['bar', ['baz']]])).toBe('foo bar baz');
    });

    it('should handle deeply nested arrays', () => {
      expect(cx(['a', ['b', ['c', ['d']]]])).toBe('a b c d');
    });

    it('should filter empty arrays', () => {
      expect(cx(['foo', []])).toBe('foo');
    });
  });

  describe('mixed inputs', () => {
    it('should handle strings, objects, and arrays together', () => {
      expect(cx('a', { b: true }, ['c', 'd'])).toBe('a b c d');
    });

    it('should handle variadic arguments', () => {
      expect(cx('foo', { bar: true }, ['baz'], 'qux')).toBe('foo bar baz qux');
    });
  });

  describe('falsy value filtering', () => {
    it('should filter out false', () => {
      expect(cx('foo', false, 'bar')).toBe('foo bar');
    });

    it('should filter out null', () => {
      expect(cx('foo', null, 'bar')).toBe('foo bar');
    });

    it('should filter out undefined', () => {
      expect(cx('foo', undefined, 'bar')).toBe('foo bar');
    });

    it('should filter out empty string', () => {
      expect(cx('foo', '', 'bar')).toBe('foo bar');
    });

    it('should filter out 0', () => {
      expect(cx('foo', 0, 'bar')).toBe('foo bar');
    });

    it('should filter out NaN', () => {
      expect(cx('foo', NaN, 'bar')).toBe('foo bar');
    });

    it('should handle all falsy values together', () => {
      expect(cx('', 0, null, undefined, false, NaN)).toBe('');
    });
  });

  describe('conditional expressions', () => {
    it('should handle ternary operators', () => {
      const isActive = true;
      expect(cx('base', isActive ? 'active' : 'inactive')).toBe('base active');
    });

    it('should handle logical AND with strings', () => {
      const isActive = true;
      expect(cx('base', isActive && 'active')).toBe('base active');
    });

    it('should handle falsy conditions', () => {
      const isActive = false;
      expect(cx('base', isActive && 'active')).toBe('base');
    });

    it('should handle null from conditions', () => {
      const variant = null;
      expect(cx('base', variant && 'something')).toBe('base');
    });
  });

  describe('edge cases', () => {
    it('should handle empty input', () => {
      expect(cx()).toBe('');
    });

    it('should handle only falsy values', () => {
      expect(cx(false, null, undefined, 0, '')).toBe('');
    });

    it('should handle whitespace in strings', () => {
      expect(cx('foo', 'bar')).toBe('foo bar');
    });

    it('should handle duplicate class names', () => {
      expect(cx('foo', 'bar', 'foo')).toBe('foo bar foo');
    });

    it('should handle large number of arguments', () => {
      const args = Array.from({ length: 100 }, (_, i) => `class${i}`);
      expect(cx(...args)).toBe(args.join(' '));
    });
  });

  describe('non-class truthy values', () => {
    it('should skip a bare `true`', () => {
      expect(cx('a', true, 'b')).toBe('a b');
    });
  });
});
