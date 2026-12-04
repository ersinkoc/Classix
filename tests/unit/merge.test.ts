import { describe, it, expect } from 'vitest';
import { merge, createMerge } from '../../src/merge/index';

describe('merge', () => {
  describe('basic functionality', () => {
    it('should merge non-conflicting classes', () => {
      expect(merge('p-4 text-red-500', 'bg-blue-500')).toBe('p-4 text-red-500 bg-blue-500');
    });

    it('should resolve padding conflicts (last wins)', () => {
      expect(merge('p-4', 'p-8')).toBe('p-8');
      expect(merge('p-4', 'p-8', 'p-2')).toBe('p-2');
    });

    it('should resolve horizontal padding conflicts', () => {
      expect(merge('px-4', 'px-8')).toBe('px-8');
    });

    it('should resolve vertical padding conflicts', () => {
      expect(merge('py-2', 'py-4')).toBe('py-4');
    });

    it('should resolve margin conflicts', () => {
      expect(merge('m-4', 'm-8')).toBe('m-8');
    });

    it('should resolve font size conflicts', () => {
      expect(merge('text-sm', 'text-lg')).toBe('text-lg');
    });

    it('should resolve font weight conflicts', () => {
      expect(merge('font-normal', 'font-bold')).toBe('font-bold');
    });

    it('should resolve color conflicts', () => {
      expect(merge('text-red-500', 'text-blue-500')).toBe('text-blue-500');
      expect(merge('bg-gray-100', 'bg-white')).toBe('bg-white');
    });
  });

  describe('nested conflicts', () => {
    it('p- should override px- and py-', () => {
      expect(merge('px-4 py-2', 'p-8')).toBe('p-8');
    });

    it('px- should override pl- and pr-', () => {
      expect(merge('pl-4 pr-4', 'px-8')).toBe('px-8');
    });

    it('py- should override pt- and pb-', () => {
      expect(merge('pt-2 pb-2', 'py-4')).toBe('py-4');
    });

    it('m- should override mx- and my-', () => {
      expect(merge('mx-4 my-2', 'm-8')).toBe('m-8');
    });

    it('mx- should override ml- and mr-', () => {
      expect(merge('ml-4 mr-4', 'mx-8')).toBe('mx-8');
    });

    it('my- should override mt- and mb-', () => {
      expect(merge('mt-2 mb-2', 'my-4')).toBe('my-4');
    });
  });

  describe('conditional classes', () => {
    it('should handle boolean conditions', () => {
      const isActive = true;
      expect(merge('base-class', isActive && 'active-class')).toBe('base-class active-class');
    });

    it('should filter falsy conditions', () => {
      const isActive = false;
      expect(merge('base-class', isActive && 'active-class')).toBe('base-class');
    });

    it('should handle objects', () => {
      expect(merge('base-class', { 'active-class': true, 'disabled-class': false })).toBe(
        'base-class active-class'
      );
    });

    it('should handle arrays', () => {
      expect(merge('base-class', ['class1', 'class2'])).toBe('base-class class1 class2');
    });
  });

  describe('modifiers', () => {
    it('should handle hover modifier', () => {
      expect(merge('hover:bg-red-500', 'hover:bg-blue-500')).toBe('hover:bg-blue-500');
    });

    it('should handle focus modifier', () => {
      expect(merge('focus:ring-2', 'focus:ring-4')).toBe('focus:ring-4');
    });

    it('should handle different modifiers separately', () => {
      expect(merge('hover:bg-red-500', 'focus:bg-blue-500')).toBe(
        'hover:bg-red-500 focus:bg-blue-500'
      );
    });

    it('should handle multiple modifiers', () => {
      expect(merge('hover:bg-red-500 focus:ring-2', 'hover:bg-blue-500 focus:ring-4')).toBe(
        'hover:bg-blue-500 focus:ring-4'
      );
    });

    it('should keep base and modified versions separate', () => {
      expect(merge('bg-red-500', 'hover:bg-blue-500')).toBe('bg-red-500 hover:bg-blue-500');
    });
  });

  describe('custom config', () => {
    it('should support custom prefix', () => {
      const twMerge = createMerge({ prefix: 'tw-' });
      expect(twMerge('tw-p-4', 'tw-p-8')).toBe('tw-p-8');
    });

    it('should handle mixed prefix and no prefix', () => {
      const twMerge = createMerge({ prefix: 'tw-' });
      expect(twMerge('tw-p-4 tw-text-red', 'tw-p-8')).toBe('tw-text-red tw-p-8');
    });

    it('should support custom separator', () => {
      const merge = createMerge({ separator: '_' });
      expect(merge('hover_bg-red-500', 'hover_bg-blue-500')).toBe('hover_bg-blue-500');
    });
  });

  describe('edge cases', () => {
    it('should handle empty inputs', () => {
      expect(merge()).toBe('');
      expect(merge('')).toBe('');
      expect(merge('   ')).toBe('');
    });

    it('should handle single class', () => {
      expect(merge('p-4')).toBe('p-4');
    });

    it('should handle duplicates', () => {
      expect(merge('p-4', 'p-4')).toBe('p-4');
    });

    it('should handle whitespace', () => {
      expect(merge('  p-4  text-red  ', '  bg-blue  ')).toBe('p-4 text-red bg-blue');
    });

    it('should handle non-Tailwind classes', () => {
      expect(merge('custom-class another-class', 'third-class')).toBe(
        'custom-class another-class third-class'
      );
    });

    it('should handle mixed Tailwind and non-Tailwind', () => {
      expect(merge('p-4 custom-class', 'p-8')).toBe('custom-class p-8');
    });

    it('should handle long class strings', () => {
      const long = 'p-4 text-red-500 font-bold bg-blue-500 rounded-lg shadow-md';
      expect(merge(long, 'p-8')).toBe(
        'text-red-500 font-bold bg-blue-500 rounded-lg shadow-md p-8'
      );
    });
  });

  describe('border and layout', () => {
    it('should resolve border width conflicts', () => {
      expect(merge('border-2', 'border-4')).toBe('border-4');
    });

    it('should resolve border radius conflicts', () => {
      expect(merge('rounded-md', 'rounded-lg')).toBe('rounded-lg');
    });

    it('should resolve display conflicts', () => {
      expect(merge('block', 'flex')).toBe('flex');
    });

    it('should resolve position conflicts', () => {
      expect(merge('absolute', 'fixed')).toBe('fixed');
    });

    it('should resolve width conflicts', () => {
      expect(merge('w-1/2', 'w-full')).toBe('w-full');
    });

    it('should resolve height conflicts', () => {
      expect(merge('h-8', 'h-12')).toBe('h-12');
    });

    it('should resolve shadow conflicts', () => {
      expect(merge('shadow-md', 'shadow-lg')).toBe('shadow-lg');
    });
  });

  describe('flexbox and grid', () => {
    it('should resolve justify content conflicts', () => {
      expect(merge('justify-start', 'justify-center')).toBe('justify-center');
    });

    it('should resolve align items conflicts', () => {
      expect(merge('items-start', 'items-center')).toBe('items-center');
    });

    it('should resolve grid columns conflicts', () => {
      expect(merge('grid-cols-2', 'grid-cols-4')).toBe('grid-cols-4');
    });
  });

  describe('typography', () => {
    it('should resolve leading conflicts', () => {
      expect(merge('leading-tight', 'leading-normal')).toBe('leading-normal');
    });

    it('should resolve tracking conflicts', () => {
      expect(merge('tracking-tight', 'tracking-wide')).toBe('tracking-wide');
    });

    it('should resolve text align conflicts', () => {
      expect(merge('text-left', 'text-center')).toBe('text-center');
    });
  });

  describe('extension groups', () => {
    it('should let an extension group claim an exact class over the built-in group', () => {
      const custom = createMerge({ extend: { classGroups: { layoutFlex: ['flex'] } } });
      // `flex` now belongs to `layoutFlex`, so it no longer conflicts with `block`
      expect(custom('block flex')).toBe('block flex');
      expect(merge('block flex')).toBe('flex');
    });
  });
});

describe('merge: SVG, decoration and other utility groups', () => {
  it.each([
    ['fill-red-500 fill-blue-500', 'fill-blue-500'],
    ['stroke-red-500 stroke-blue-500', 'stroke-blue-500'],
    ['stroke-1 stroke-2', 'stroke-2'],
    ['line-clamp-2 line-clamp-3', 'line-clamp-3'],
    ['accent-red-500 accent-pink-500', 'accent-pink-500'],
    ['caret-red-500 caret-blue-500', 'caret-blue-500'],
    ['decoration-red-500 decoration-blue-500', 'decoration-blue-500'],
    ['decoration-2 decoration-4', 'decoration-4'],
    ['decoration-solid decoration-wavy', 'decoration-wavy'],
    ['columns-2 columns-3', 'columns-3'],
    ['indent-2 indent-4', 'indent-4'],
    ['align-top align-middle', 'align-middle'],
    ['will-change-auto will-change-transform', 'will-change-transform'],
    ['appearance-none appearance-auto', 'appearance-auto'],
    ['sr-only not-sr-only', 'not-sr-only'],
  ])('merge(%s) keeps the last class', (input, expected) => {
    expect(merge(input)).toBe(expected);
  });

  it('keeps classes of different groups that share a prefix', () => {
    expect(merge('stroke-2 stroke-red-500')).toBe('stroke-2 stroke-red-500');
    expect(merge('decoration-2 decoration-red-500 decoration-wavy')).toBe(
      'decoration-2 decoration-red-500 decoration-wavy'
    );
  });
});

describe('merge: utilities that share a prefix with another group', () => {
  it.each([
    'bg-red-500 bg-blend-multiply',
    'bg-red-500 bg-top-left',
    'inset-0 inset-shadow-sm',
    'inset-0 inset-ring-2',
    'text-red-500 text-shadow-lg',
    'rotate-45 rotate-x-12',
    'font-sans font-stretch-condensed',
    'transition-colors transition-discrete',
  ])('merge(%s) keeps both classes', (input) => {
    expect(merge(input)).toBe(input);
  });

  it.each([
    ['bg-blend-multiply bg-blend-screen', 'bg-blend-screen'],
    ['bg-center bg-top-left', 'bg-top-left'],
    ['inset-shadow-sm inset-shadow-none', 'inset-shadow-none'],
    ['inset-ring-red-500 inset-ring-blue-500', 'inset-ring-blue-500'],
    ['text-shadow-sm text-shadow-lg', 'text-shadow-lg'],
    ['rotate-x-12 rotate-x-45', 'rotate-x-45'],
    ['font-stretch-condensed font-stretch-expanded', 'font-stretch-expanded'],
    ['transition-normal transition-discrete', 'transition-discrete'],
  ])('merge(%s) keeps the last class', (input, expected) => {
    expect(merge(input)).toBe(expected);
  });
});
