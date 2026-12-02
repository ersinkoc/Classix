/** @jsxRuntime classic */
/** @jsx h */
/**
 * README examples, verbatim. Every ```typescript / ```tsx block of README.md is
 * reproduced below between `README` markers (imports omitted: they are hoisted to the
 * top of this file and point at the package source) and run. Names the examples take
 * for granted (`isActive`, `className`) are declared just before each block. The JSX of
 * the examples is rendered to an HTML string by the small `h` factory below, so no
 * React is needed. The drift guard at the bottom fails when the README changes without
 * this file, and checks that every name a README block imports is exported by the entry
 * it is imported from.
 */
/* eslint-disable no-constant-binary-expression, @typescript-eslint/no-namespace -- the cx example shows `true && 'bar'`; the `h` factory declares its JSX types in a namespace */
import { describe, it, expect, expectTypeOf } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cx, type ClassValue } from '../../src/index';
import { createMerge, type MergeConfig } from '../../src/merge/index';
import { cn } from '../../src/tailwind/index';
import { variants, slots, type VariantProps, type SlotProps } from '../../src/variants/index';

type Props = Record<string, unknown> & { className?: string; children?: unknown };

/** Classic JSX factory: renders elements (and function components) to an HTML string. */
function h(tag: string | ((props: Props) => string), props: Props | null, ...children: unknown[]) {
  if (typeof tag === 'function') return tag({ ...props, children });
  const attrs = Object.entries(props ?? {})
    .filter(([name]) => !name.startsWith('__')) // dev-mode __self / __source
    .map(([name, value]) => ` ${name === 'className' ? 'class' : name}="${String(value)}"`)
    .join('');
  return `<${tag}${attrs}>${children.flat().map(String).join('')}</${tag}>`;
}
/** JSX types for the `h` factory (TypeScript looks them up as `h.JSX`). */
declare namespace h {
  namespace JSX {
    type Element = string;
    interface IntrinsicElements {
      [tag: string]: Props;
    }
  }
}
/** Stands in for `import type { ComponentProps } from 'react'` (React is not installed). */
type ComponentProps<T extends string> = h.JSX.IntrinsicElements[T];

describe('README examples', () => {
  it('1. Conditional Classes (cx)', () => {
    // README:begin
    // Strings
    cx('foo', 'bar');                          // 'foo bar'

    // Conditionals
    cx('foo', true && 'bar', false && 'baz');  // 'foo bar'

    // Objects
    cx({ foo: true, bar: false, baz: 1 });     // 'foo baz'

    // Arrays (nested)
    cx(['foo', ['bar', ['baz']]]);             // 'foo bar baz'

    // Mixed
    cx('a', { b: true }, ['c', 'd'], null);    // 'a b c d'
    // README:end
    expect(cx('foo', 'bar')).toBe('foo bar');
    expect(cx('foo', true && 'bar', false && 'baz')).toBe('foo bar');
    expect(cx({ foo: true, bar: false, baz: 1 })).toBe('foo baz');
    expect(cx(['foo', ['bar', ['baz']]])).toBe('foo bar baz');
    expect(cx('a', { b: true }, ['c', 'd'], null)).toBe('a b c d');
  });

  it('2. Tailwind Merge (merge, cn)', () => {
    const isActive = true;
    const className = 'mt-2';
    // README:begin
    // Last class wins for conflicts
    cn('p-4 text-red-500', 'p-8');             // 'text-red-500 p-8'
    cn('px-4 py-2', 'p-8');                    // 'p-8'

    // Independent utilities are kept
    cn('px-4 py-2');                           // 'px-4 py-2'
    cn('border border-red-500 bg-cover');      // 'border border-red-500 bg-cover'
    cn('p-4', 'px-2');                         // 'p-4 px-2' (px-2 refines p-4)

    // Modifiers (in any order), important and negative values
    cn('md:hover:p-2', 'hover:md:p-4');        // 'hover:md:p-4'
    cn('!p-4', '!p-2');                        // '!p-2'
    cn('m-4', '-m-2');                         // '-m-2'

    // With conditionals
    cn('p-4', isActive && 'bg-blue-500', className);

    // Component pattern
    function Button({ className, ...props }: ComponentProps<'button'>) {
      return (
        <button
          className={cn('px-4 py-2 rounded font-medium', className)}
          {...props}
        />
      );
    }
    // README:end
    expect(cn('p-4 text-red-500', 'p-8')).toBe('text-red-500 p-8');
    expect(cn('px-4 py-2', 'p-8')).toBe('p-8');
    expect(cn('px-4 py-2')).toBe('px-4 py-2');
    expect(cn('border border-red-500 bg-cover')).toBe('border border-red-500 bg-cover');
    expect(cn('p-4', 'px-2')).toBe('p-4 px-2');
    expect(cn('md:hover:p-2', 'hover:md:p-4')).toBe('hover:md:p-4');
    expect(cn('!p-4', '!p-2')).toBe('!p-2');
    expect(cn('m-4', '-m-2')).toBe('-m-2');
    expect(cn('p-4', isActive && 'bg-blue-500', className)).toBe('p-4 bg-blue-500 mt-2');
    expect(cn('p-4', false && 'bg-blue-500', undefined)).toBe('p-4');
    // The caller's className wins over the component's own classes
    expect(Button({ className: 'px-8', type: 'submit' })).toBe(
      '<button class="py-2 rounded font-medium px-8" type="submit"></button>'
    );
    expect(Button({})).toBe('<button class="px-4 py-2 rounded font-medium"></button>');
  });

  it('3. Type-Safe Variants (variants)', () => {
    // README:begin
    const button = variants({
      base: 'inline-flex items-center justify-center rounded-md font-medium',
      variants: {
        intent: {
          primary: 'bg-blue-500 text-white hover:bg-blue-600',
          secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
          danger: 'bg-red-500 text-white hover:bg-red-600',
        },
        size: {
          sm: 'h-8 px-3 text-sm',
          md: 'h-10 px-4',
          lg: 'h-12 px-6 text-lg',
        },
      },
      compounds: [
        { intent: 'primary', size: 'lg', class: 'shadow-lg' },
      ],
      defaults: {
        intent: 'primary',
        size: 'md',
      },
    });

    // Usage
    button();                                   // defaults applied
    button({ intent: 'danger', size: 'sm' });   // override
    button({ class: 'my-custom' });             // add custom class

    // TypeScript inference
    type ButtonProps = VariantProps<typeof button>;
    // README:end
    const base = 'inline-flex items-center justify-center rounded-md font-medium';
    expect(button()).toBe(`${base} bg-blue-500 text-white hover:bg-blue-600 h-10 px-4`);
    expect(button({ intent: 'danger', size: 'sm' })).toBe(
      `${base} bg-red-500 text-white hover:bg-red-600 h-8 px-3 text-sm`
    );
    expect(button({ class: 'my-custom' })).toBe(
      `${base} bg-blue-500 text-white hover:bg-blue-600 h-10 px-4 my-custom`
    );
    // The compound variant applies to primary + lg
    expect(button({ size: 'lg' })).toBe(
      `${base} bg-blue-500 text-white hover:bg-blue-600 h-12 px-6 text-lg shadow-lg`
    );
    expectTypeOf<ButtonProps['intent']>().toEqualTypeOf<
      'primary' | 'secondary' | 'danger' | null | undefined
    >();
    expectTypeOf<ButtonProps['size']>().toEqualTypeOf<'sm' | 'md' | 'lg' | null | undefined>();
    // @ts-expect-error -- unknown variant values are type errors
    button({ intent: 'ghost' });
  });

  it('4. Responsive Variants', () => {
    // README:begin
    const button = variants({
      base: 'inline-flex items-center justify-center',
      variants: {
        size: {
          sm: 'h-8 px-3 text-sm',
          md: 'h-10 px-4',
          lg: 'h-12 px-6',
        },
      },
      responsive: true,
    });

    // Different sizes at different breakpoints
    button({ size: { base: 'sm', md: 'md', lg: 'lg' } });
    // => 'inline-flex ... h-8 px-3 text-sm md:h-10 md:px-4 lg:h-12 lg:px-6'
    // README:end
    expect(button({ size: { base: 'sm', md: 'md', lg: 'lg' } })).toBe(
      'inline-flex items-center justify-center h-8 px-3 text-sm md:h-10 md:px-4 lg:h-12 lg:px-6'
    );
  });

  it('5. Slot-Based Variants', () => {
    // README:begin
    const card = slots({
      slots: {
        root: 'rounded-xl border bg-white shadow-sm',
        header: 'px-6 py-4 border-b',
        title: 'text-lg font-semibold',
        content: 'px-6 py-4',
        footer: 'px-6 py-4 border-t bg-gray-50',
      },
      variants: {
        variant: {
          elevated: { root: 'shadow-lg border-0' },
          bordered: { root: 'border-2' },
        },
      },
    });

    // Returns slot functions
    const { root, header, title, content, footer } = card({ variant: 'elevated' });

    <div className={root()}>
      <div className={header()}>
        <h3 className={title()}>Card Title</h3>
      </div>
      <div className={content()}>Content</div>
      <div className={footer('custom-class')}>Footer</div>
    </div>
    // README:end
    expect(root()).toBe('rounded-xl border bg-white shadow-sm shadow-lg border-0');
    expect(header()).toBe('px-6 py-4 border-b');
    expect(title()).toBe('text-lg font-semibold');
    expect(content()).toBe('px-6 py-4');
    expect(footer('custom-class')).toBe('px-6 py-4 border-t bg-gray-50 custom-class');
    expect(card({ variant: 'bordered' }).root()).toBe(
      'rounded-xl border bg-white shadow-sm border-2'
    );
    expect(
      <div className={root()}>
        <h3 className={title()}>Card Title</h3>
      </div>
    ).toBe(
      '<div class="rounded-xl border bg-white shadow-sm shadow-lg border-0">' +
        '<h3 class="text-lg font-semibold">Card Title</h3></div>'
    );
    expectTypeOf({ variant: 'bordered' as const }).toExtend<SlotProps<typeof card>>();
    expectTypeOf({ variant: 'ghost' as const }).not.toExtend<SlotProps<typeof card>>();
  });

  it('API Reference: Merge (runnable lines of the block; see the drift guard)', () => {
    const twMerge = createMerge({ prefix: 'tw-' });
    expect(twMerge('tw-p-4', 'tw-p-8')).toBe('tw-p-8');
    const config: MergeConfig = {
      extend: {
        classGroups: { elevation: ['elevation-'] },
        conflictingClassGroups: { elevation: ['shadow'] }, // elevation-* overrides shadow-*
      },
    };
    const customMerge = createMerge(config);
    expect(customMerge('elevation-1', 'elevation-3')).toBe('elevation-3');
    expect(customMerge('shadow-md', 'elevation-2')).toBe('elevation-2');
  });

  it('API Reference: signatures (Core, Tailwind, Variants)', () => {
    const inputs: ClassValue[] = ['a', { b: true }, ['c']];
    expect(cx(...inputs)).toBe('a b c');
    expect(cn(...inputs, 'p-4', 'p-2')).toBe('a b c p-2');
    expectTypeOf(cx).returns.toEqualTypeOf<string>();
    expectTypeOf(cn).returns.toEqualTypeOf<string>();
    const fn = variants({ base: 'x', variants: { size: { sm: 'y' } } });
    expect(fn()).toBe('x');
    // `true`/`false` keys accept booleans; both `class` and `className` are appended
    const toggle = variants({ variants: { disabled: { true: 'opacity-50', false: '' } } });
    expect(toggle({ disabled: true, class: 'a', className: 'b' })).toBe('opacity-50 a b');
    const parts = slots({ slots: { root: 'r', label: 'l' } })();
    expect(parts.label('extra')).toBe('l extra');
  });
});

describe('README drift guard', () => {
  const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8');
  const blocks = [
    ...readme.matchAll(/```(?:typescript|ts|tsx|js|javascript)\n([\s\S]*?)```/g),
  ].map((m) => m[1]!);
  const normalize = (text: string) =>
    text
      .split('\n')
      .filter((line) => !line.startsWith('import '))
      .join('\n')
      .replace(/\s+/g, ' ')
      .trim();
  /** README blocks that are not code to run, each with the reason. */
  const FRAGMENTS = new Map([
    [
      normalize(`cx(...inputs: ClassValue[]): string`),
      'API reference: a signature (tested in "API Reference: signatures")',
    ],
    [
      normalize(`merge(...inputs: ClassValue[]): string
createMerge(config: MergeConfig): typeof merge

// Tailwind v3 prefix/separator options
const twMerge = createMerge({ prefix: 'tw-' });
twMerge('tw-p-4', 'tw-p-8');               // 'tw-p-8'

// Custom class groups: entries ending in '-' are prefixes, others exact names
const customMerge = createMerge({
  extend: {
    classGroups: { elevation: ['elevation-'] },
    conflictingClassGroups: { elevation: ['shadow'] }, // elevation-* overrides shadow-*
  },
});
customMerge('elevation-1', 'elevation-3'); // 'elevation-3'`),
      'API reference: starts with signatures; the examples below them run in "API Reference: Merge"',
    ],
    [
      normalize(`cn(...inputs: ClassValue[]): string  // cx + merge combined`),
      'API reference: a signature (tested in "API Reference: signatures")',
    ],
    [
      normalize(`variants(config): (props?) => string
slots(config): (props?) => Record<string, (className?) => string>`),
      'API reference: signatures (tested in "API Reference: signatures")',
    ],
  ]);
  /** Every import line of the README, in order (imports-only blocks are checked here). */
  const README_IMPORTS = [
    "import { cx } from '@oxog/classix';",
    "import type { ComponentProps } from 'react';",
    "import { cn } from '@oxog/classix/tailwind';",
    "import { variants, type VariantProps } from '@oxog/classix/variants';",
    "import { slots } from '@oxog/classix/variants';",
    "import { cx, type ClassValue } from '@oxog/classix';",
    "import { merge, createMerge, type MergeConfig } from '@oxog/classix/merge';",
    "import { cn } from '@oxog/classix/tailwind';",
    "import { variants, slots, type VariantProps, type SlotProps } from '@oxog/classix/variants';",
    "import { cx, merge, createMerge, cn, variants, slots } from '@oxog/classix/full';",
  ];

  it('every README example is reproduced verbatim in this file', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'tests/readme/readme-examples.test.tsx'),
      'utf8'
    );
    const reproduced = [
      ...source.matchAll(/\/\/ README:begin\n([\s\S]*?)\/\/ README:end/g),
    ].map((m) => normalize(m[1]!));
    const code = blocks.map(normalize).filter((text) => text !== '');
    expect(code.filter((text) => FRAGMENTS.has(text))).toEqual([...FRAGMENTS.keys()]);
    for (const text of code) {
      if (!FRAGMENTS.has(text)) expect(reproduced, text.slice(0, 60)).toContain(text);
    }
    expect(reproduced).toHaveLength(code.length - FRAGMENTS.size);
  });

  it('README import lines are the recorded ones', () => {
    const imports = blocks.flatMap((block) =>
      block.split('\n').filter((line) => line.startsWith('import '))
    );
    expect(imports).toEqual(README_IMPORTS);
  });

  it('every name a README block imports is exported by that entry point', async () => {
    const entries: Record<string, Record<string, unknown>> = {
      '@oxog/classix': await import('../../src/index'),
      '@oxog/classix/merge': await import('../../src/merge/index'),
      '@oxog/classix/tailwind': await import('../../src/tailwind/index'),
      '@oxog/classix/variants': await import('../../src/variants/index'),
      '@oxog/classix/full': await import('../../src/full/index'),
    };
    const imports = blocks.flatMap((block) => [
      ...block.matchAll(/^import \{([^}]*)\} from '(@oxog\/[^']+)';$/gm),
    ]);
    expect(imports).toHaveLength(README_IMPORTS.length - 1); // all but the `react` type import
    for (const [, names, from] of imports) {
      const entry = entries[from!];
      expect(entry, `unknown entry ${from}`).toBeDefined();
      // Type-only names are imported from the same entries at the top of this file
      for (const name of names!.split(',').map((n) => n.trim())) {
        if (name === '' || name.startsWith('type ')) continue;
        expect(entry, `${name} from ${from}`).toHaveProperty(name);
      }
    }
  });
});
