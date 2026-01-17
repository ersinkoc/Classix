import { describe, it, expect, bench } from 'vitest';
import { isResponsiveValue, applyResponsive } from '../../src/variants/responsive';

describe('responsive', () => {
  describe('isResponsiveValue', () => {
    it('should identify responsive objects', () => {
      expect(isResponsiveValue({ base: 'sm', md: 'md' })).toBe(true);
      expect(isResponsiveValue({ lg: 'lg' })).toBe(true);
      expect(
        isResponsiveValue({ base: 'sm', sm: 'sm', md: 'md', lg: 'lg', xl: 'xl', '2xl': '2xl' })
      ).toBe(true);
    });

    it('should identify non-responsive values', () => {
      expect(isResponsiveValue('sm')).toBe(false);
      expect(isResponsiveValue(123)).toBe(false);
      expect(isResponsiveValue(null)).toBe(false);
      expect(isResponsiveValue(undefined)).toBe(false);
      expect(isResponsiveValue(['sm', 'md'])).toBe(false);
    });
  });

  describe('applyResponsive', () => {
    it('should handle static values', () => {
      const result = applyResponsive('sm', (val) => `class-${val}`);
      expect(result).toBe('class-sm');
    });

    it('should handle base breakpoint', () => {
      const result = applyResponsive({ base: 'sm' }, (val) => `class-${val}`);
      expect(result).toBe('class-sm');
    });

    it('should handle single breakpoint', () => {
      const result = applyResponsive({ md: 'md' }, (val) => `class-${val}`);
      expect(result).toBe('md:class-md');
    });

    it('should handle multiple breakpoints', () => {
      const result = applyResponsive(
        { base: 'sm', md: 'md', lg: 'lg' },
        (val) => `class-${val}`
      );
      expect(result).toBe('class-sm md:class-md lg:class-lg');
    });

    it('should handle all breakpoints', () => {
      const result = applyResponsive(
        { base: 'xs', sm: 'sm', md: 'md', lg: 'lg', xl: 'xl', '2xl': '2xl' },
        (val) => `class-${val}`
      );
      expect(result).toBe(
        'class-xs sm:class-sm md:class-md lg:class-lg xl:class-xl 2xl:class-2xl'
      );
    });

    it('should handle multi-word classes', () => {
      const result = applyResponsive(
        { base: 'sm', md: 'lg' },
        (val) => `h-8 px-3 text-${val}`
      );
      expect(result).toBe('h-8 px-3 text-sm md:h-8 md:px-3 md:text-lg');
    });

    it('should handle array-like classes from function', () => {
      const result = applyResponsive({ base: 'sm', md: 'md' }, (val) =>
        `h-8 px-3 text-${val} font-bold`.split(' ').join(' ')
      );
      expect(result).toContain('h-8');
      expect(result).toContain('md:h-8');
    });

    it('should handle undefined breakpoints', () => {
      const result = applyResponsive(
        { base: 'sm', lg: 'lg' },
        (val) => `class-${val}`
      );
      expect(result).toBe('class-sm lg:class-lg');
    });

    it('should handle only base', () => {
      const result = applyResponsive({ base: 'sm' }, (val) => `class-${val}`);
      expect(result).toBe('class-sm');
    });

    it('should handle empty breakpoints (skip undefined)', () => {
      const result = applyResponsive(
        { base: 'sm', md: undefined, lg: 'lg' },
        (val) => (val ? `class-${val}` : '')
      );
      expect(result).toContain('class-sm');
      expect(result).toContain('lg:class-lg');
    });
  });

  describe('with variants integration', () => {
    it('should work with variant classes', () => {
      const variantClasses = {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4',
        lg: 'h-12 px-6',
      };

      const result = applyResponsive(
        { base: 'sm', md: 'md', lg: 'lg' },
        (val) => variantClasses[val as keyof typeof variantClasses]
      );

      expect(result).toContain('h-8');
      expect(result).toContain('md:h-10');
      expect(result).toContain('lg:h-12');
    });

    it('should work with array variant classes', () => {
      const variantClasses = {
        sm: ['h-8', 'px-3', 'text-sm'],
        md: ['h-10', 'px-4'],
        lg: ['h-12', 'px-6'],
      };

      const result = applyResponsive(
        { base: 'sm', lg: 'lg' },
        (val) => variantClasses[val as keyof typeof variantClasses].join(' ')
      );

      expect(result).toContain('h-8');
      expect(result).toContain('lg:h-12');
    });
  });
});

