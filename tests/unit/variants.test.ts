import { describe, it, expect } from 'vitest';
import { variants } from '../../src/variants/index';
import type { VariantProps } from '../../src/variants/index';

describe('variants', () => {
  const button = variants({
    base: 'inline-flex items-center justify-center rounded-md',
    variants: {
      intent: {
        primary: 'bg-blue-500 text-white hover:bg-blue-600 focus-visible:ring-2',
        secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
        danger: 'bg-red-500 text-white hover:bg-red-600',
        ghost: 'hover:bg-gray-100 hover:text-gray-900',
        link: 'text-blue-500 underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4',
        lg: 'h-12 px-6',
        icon: 'h-10 w-10',
      },
      disabled: {
        true: 'opacity-50',
        false: '',
      },
    },
    compounds: [
      { intent: 'primary', size: 'lg', class: 'shadow-lg shadow-blue-500/25' },
      { intent: 'danger', disabled: true, class: 'bg-red-300' },
      { intent: ['primary', 'danger'], size: 'sm', class: 'font-semibold' },
    ],
    defaults: {
      intent: 'primary',
      size: 'md',
    },
  });

  describe('basic functionality', () => {
    it('should apply base classes', () => {
      const result = button();
      expect(result).toContain('inline-flex');
      expect(result).toContain('items-center');
      expect(result).toContain('justify-center');
      expect(result).toContain('rounded-md');
    });

    it('should apply array base classes', () => {
      const arrayBase = variants({
        base: ['flex', 'items-center', 'gap-2'],
        variants: {
          size: {
            sm: 'text-sm',
            md: 'text-base',
          },
        },
      });
      const result = arrayBase({ size: 'sm' });
      expect(result).toContain('flex');
      expect(result).toContain('items-center');
      expect(result).toContain('gap-2');
      expect(result).toContain('text-sm');
    });

    it('should apply default values', () => {
      const result = button();
      expect(result).toContain('inline-flex');
      expect(result).toContain('items-center');
      expect(result).toContain('justify-center');
      expect(result).toContain('rounded-md');
      expect(result).toContain('bg-blue-500');
      expect(result).toContain('text-white');
      expect(result).toContain('h-10');
      expect(result).toContain('px-4');
    });

    it('should override intent', () => {
      expect(button({ intent: 'danger' })).toContain('bg-red-500');
      expect(button({ intent: 'danger' })).toContain('text-white');
    });

    it('should override size', () => {
      expect(button({ size: 'lg' })).toContain('h-12');
      expect(button({ size: 'lg' })).toContain('px-6');
    });

    it('should override multiple variants', () => {
      const result = button({ intent: 'secondary', size: 'sm' });
      expect(result).toContain('bg-gray-100');
      expect(result).toContain('text-gray-900');
      expect(result).toContain('hover:bg-gray-200');
      expect(result).toContain('h-8');
      expect(result).toContain('px-3');
      expect(result).toContain('text-sm');
    });



    it('should apply class override', () => {
      expect(button({ class: 'my-custom-class' })).toContain('my-custom-class');
    });

    it('should apply className override', () => {
      expect(button({ className: 'my-custom-class' })).toContain('my-custom-class');
    });
  });

  describe('compound variants', () => {
    it('should apply compound when all conditions match', () => {
      expect(button({ intent: 'primary', size: 'lg' })).toContain(
        'shadow-lg shadow-blue-500/25'
      );
    });

    it('should not apply compound when conditions do not match', () => {
      expect(button({ intent: 'primary', size: 'sm' })).not.toContain('shadow-lg');
    });

    it('should apply compound with disabled state', () => {
      expect(button({ intent: 'danger', disabled: true })).toContain('bg-red-300');
    });

    it('should apply compound with OR logic (array values)', () => {
      expect(button({ intent: 'primary', size: 'sm' })).toContain('font-semibold');
      expect(button({ intent: 'danger', size: 'sm' })).toContain('font-semibold');
    });

    it('should apply compound with className instead of class', () => {
      const component = variants({
        base: 'base',
        variants: {
          variant: {
            primary: 'primary',
            secondary: 'secondary',
          },
        },
        compounds: [
          { variant: 'primary', className: 'compound-classname' },
        ],
      });
      expect(component({ variant: 'primary' })).toContain('compound-classname');
    });
  });

  describe('responsive variants', () => {
    it('should handle responsive variant values', () => {
      const responsive = variants({
        base: 'base-class',
        variants: {
          size: {
            sm: 'size-sm',
            md: 'size-md',
            lg: 'size-lg',
          },
        },
        responsive: true,
      });

      const result = responsive({ size: { base: 'sm', md: 'md', lg: 'lg' } });
      expect(result).toContain('size-sm');
      expect(result).toContain('md:size-md');
      expect(result).toContain('lg:size-lg');
    });

    it('should handle responsive variant with array classes', () => {
      const responsive = variants({
        base: 'base-class',
        variants: {
          color: {
            red: ['bg-red-500', 'text-red-900'],
            blue: ['bg-blue-500', 'text-blue-900'],
          },
        },
        responsive: true,
      });

      const result = responsive({ color: { base: 'red', lg: 'blue' } });
      expect(result).toContain('bg-red-500');
      expect(result).toContain('text-red-900');
      expect(result).toContain('lg:bg-blue-500');
      expect(result).toContain('lg:text-blue-900');
    });

    it('should handle responsive variant with undefined breakpoint', () => {
      const responsive = variants({
        base: 'base-class',
        variants: {
          size: {
            sm: 'size-sm',
          },
        },
        responsive: true,
      });

      // @ts-expect-error -- 'md' is not a size; unknown values are ignored at runtime
      const result = responsive({ size: { base: 'sm', lg: 'md' } });
      expect(result).toContain('size-sm');
      expect(result).not.toContain('lg:');
    });

    it('should handle array variant classes', () => {
      const component = variants({
        base: 'base',
        variants: {
          color: {
            red: ['bg-red-500', 'text-red-900'],
            blue: ['bg-blue-500', 'text-blue-900'],
          },
        },
      });

      const result = component({ color: 'red' });
      expect(result).toContain('bg-red-500');
      expect(result).toContain('text-red-900');
    });
  });

  describe('TypeScript inference', () => {
    type ButtonProps = VariantProps<typeof button>;

    it('should infer variant props', () => {
      const props: ButtonProps = {
        intent: 'secondary',
        size: 'lg',
      };
      expect(button(props)).toBeDefined();
    });

    it('should make variants optional', () => {
      const props: ButtonProps = {};
      expect(button(props)).toBeDefined();
    });

    it('should include class and className props', () => {
      const props: ButtonProps = {
        intent: 'primary',
        class: 'my-custom-class',
      };
      expect(button(props)).toContain('my-custom-class');
    });
  });
});
