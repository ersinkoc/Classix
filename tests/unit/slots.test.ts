import { describe, it, expect } from 'vitest';
import { slots } from '../../src/variants/index';
import type { SlotProps } from '../../src/variants/index';

describe('slots', () => {
  describe('basic functionality', () => {
    const card = slots({
      slots: {
        root: 'rounded-xl border bg-white shadow-sm',
        header: 'px-6 py-4',
        title: 'text-lg font-semibold',
        description: 'text-sm text-gray-500',
        content: 'px-6 py-4',
        footer: 'px-6 py-4 border-t bg-gray-50',
      },
    });

    it('should return slot functions', () => {
      const { root, header, title, description, content, footer } = card();
      expect(typeof root).toBe('function');
      expect(typeof header).toBe('function');
      expect(typeof title).toBe('function');
      expect(typeof description).toBe('function');
      expect(typeof content).toBe('function');
      expect(typeof footer).toBe('function');
    });

    it('should apply base slot classes', () => {
      const { root, header } = card();
      expect(root()).toBe('rounded-xl border bg-white shadow-sm');
      expect(header()).toBe('px-6 py-4');
    });

    it('should allow className override per slot', () => {
      const { root, header } = card();
      expect(root('custom-root-class')).toBe(
        'rounded-xl border bg-white shadow-sm custom-root-class'
      );
      expect(header('custom-header-class')).toBe('px-6 py-4 custom-header-class');
    });
  });

  describe('slot variants', () => {
    const card = slots({
      slots: {
        root: 'rounded-xl border bg-white shadow-sm',
        header: 'px-6 py-4',
        title: 'text-lg font-semibold',
        content: 'px-6 py-4',
      },
      variants: {
        variant: {
          default: {},
          bordered: { root: 'border-2' },
          elevated: { root: 'shadow-lg border-0' },
        },
        padding: {
          none: { header: 'p-0', content: 'p-0' },
          sm: { header: 'px-4 py-2', content: 'px-4 py-2' },
          lg: { header: 'px-8 py-6', content: 'px-8 py-6' },
        },
      },
      defaults: { variant: 'default' },
    });

    it('should apply variant to specific slots', () => {
      const { root, header } = card({ variant: 'bordered' });
      expect(root()).toContain('border-2');
      expect(header()).toBe('px-6 py-4');
    });

    it('should apply elevated variant', () => {
      const { root } = card({ variant: 'elevated' });
      expect(root()).toContain('shadow-lg');
      expect(root()).toContain('border-0');
    });

    it('should apply padding variant to multiple slots', () => {
      const { header, content } = card({ padding: 'lg' });
      expect(header()).toContain('px-8 py-6');
      expect(content()).toContain('px-8 py-6');
    });

    it('should combine variants', () => {
      const { root, header } = card({ variant: 'elevated', padding: 'none' });
      expect(root()).toContain('shadow-lg');
      expect(root()).toContain('border-0');
      expect(header()).toContain('p-0');
    });

    it('should use defaults', () => {
      const { root } = card();
      expect(root()).toBe('rounded-xl border bg-white shadow-sm');
    });
  });

  describe('array slot classes', () => {
    const card = slots({
      slots: {
        root: ['rounded-xl', 'border', 'bg-white', 'shadow-sm'],
        header: ['px-6', 'py-4'],
      },
      variants: {
        variant: {
          elevated: { root: ['shadow-lg', 'border-0'] },
        },
      },
    });

    it('should handle array base classes', () => {
      const { root } = card();
      expect(root()).toBe('rounded-xl border bg-white shadow-sm');
    });

    it('should handle array variant classes', () => {
      const { root } = card({ variant: 'elevated' });
      expect(root()).toContain('shadow-lg');
      expect(root()).toContain('border-0');
    });
  });

  describe('edge cases', () => {
    it('should handle single slot', () => {
      const component = slots({
        slots: {
          root: 'root-class',
        },
      });
      const { root } = component();
      expect(root()).toBe('root-class');
    });

    it('should handle empty variant classes', () => {
      const component = slots({
        slots: {
          root: 'root-class',
        },
        variants: {
          variant: {
            a: { root: 'class-a' },
            b: {},
          },
        },
      });
      const { root } = component({ variant: 'b' });
      expect(root()).toBe('root-class');
    });

    it('should handle no variants', () => {
      const component = slots({
        slots: {
          root: 'root-class',
        },
      });
      const { root } = component();
      expect(root()).toBe('root-class');
    });

    it('should handle undefined variant props', () => {
      const component = slots({
        slots: {
          root: 'root-class',
        },
        variants: {
          variant: {
            a: { root: 'class-a' },
          },
        },
        defaults: { variant: 'a' },
      });
      const { root } = component();
      expect(root()).toContain('class-a');
    });
  });

  describe('TypeScript inference', () => {
    const card = slots({
      slots: {
        root: 'root-class',
        header: 'header-class',
      },
      variants: {
        variant: {
          default: {},
          elevated: { root: 'shadow-lg' },
        },
      },
    });

    type CardProps = SlotProps<typeof card>;

    it('should infer slot props', () => {
      const props: CardProps = { variant: 'elevated' };
      expect(card(props)).toBeDefined();
    });

    it('should make props optional', () => {
      const props: CardProps = {};
      expect(card(props)).toBeDefined();
    });

    it('should infer slot keys', () => {
      const { root, header } = card();
      expect(typeof root).toBe('function');
      expect(typeof header).toBe('function');
    });
  });

  describe('responsive slot variants', () => {
    const responsiveCard = slots({
      slots: {
        root: 'rounded-xl border bg-white',
        header: 'px-6 py-4',
      },
      variants: {
        padding: {
          sm: { header: 'px-4 py-2' },
          md: { header: 'px-6 py-3' },
          lg: { header: 'px-8 py-6' },
        },
      },
      defaults: { padding: 'sm' },
    });

    it('should handle responsive variant for slot', () => {
      const { header } = responsiveCard({ padding: { base: 'sm', lg: 'lg' } });
      const result = header();
      expect(result).toContain('px-4');
      expect(result).toContain('py-2');
      expect(result).toContain('lg:px-8');
      expect(result).toContain('lg:py-6');
    });

    it('should handle all breakpoints for slot', () => {
      const { header } = responsiveCard({
        padding: { sm: 'sm', md: 'md', lg: 'lg' },
      });
      const result = header();
      expect(result).toContain('md:px-6');
      expect(result).toContain('md:py-3');
      expect(result).toContain('lg:px-8');
      expect(result).toContain('lg:py-6');
    });

    it('should handle responsive variant with array classes', () => {
      const card = slots({
        slots: {
          root: 'base',
        },
        variants: {
          size: {
            sm: { root: ['class-sm-1', 'class-sm-2'] },
            md: { root: ['class-md-1', 'class-md-2'] },
          },
        },
      });
      const { root } = card({ size: { base: 'sm', lg: 'md' } });
      const result = root();
      expect(result).toContain('class-sm-1');
      expect(result).toContain('class-sm-2');
      expect(result).toContain('lg:class-md-1');
      expect(result).toContain('lg:class-md-2');
    });

    it('should handle responsive variant with missing breakpoint classes', () => {
      const card = slots({
        slots: {
          root: 'base',
        },
        variants: {
          size: {
            sm: { root: 'class-sm' },
          },
        },
      });
      const { root } = card({ size: { base: 'sm', lg: 'sm' } });
      const result = root();
      expect(result).toContain('class-sm');
    });

    it('should handle responsive variant with undefined breakpoint variant', () => {
      const card = slots({
        slots: {
          root: 'base',
        },
        variants: {
          size: {
            sm: { root: 'class-sm' },
          },
        },
      });
      // @ts-expect-error -- 'md' is not a size; unknown values are ignored at runtime
      const { root } = card({ size: { base: 'sm', lg: 'md' } });
      const result = root();
      expect(result).toContain('class-sm');
      expect(result).not.toContain('lg:');
    });
  });
});
