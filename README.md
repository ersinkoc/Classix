# @oxog/classix

A tiny, modular className utility with conditional classes, Tailwind merge, and type-safe variants.

[![npm version](https://img.shields.io/npm/v/@oxog/classix.svg)](https://www.npmjs.com/package/@oxog/classix)
[![npm bundle size](https://img.shields.io/bundlephobia/minzip/@oxog/classix)](https://bundlephobia.com/package/@oxog/classix)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

## Why classix?

**One package to replace three:** clsx + tailwind-merge + class-variance-authority

- **Zero dependencies** - No runtime dependencies
- **Tree-shakeable** - Import only what you need
- **Type-safe** - Full TypeScript with excellent inference
- **Tiny bundles** - Core is just ~240B gzipped

## Installation

```bash
npm install @oxog/classix
# or
pnpm add @oxog/classix
# or
yarn add @oxog/classix
```

## Bundle Sizes (gzipped)

| Import | Size | Description |
|--------|------|-------------|
| `@oxog/classix` | **~0.25KB** | `cx()` conditional classes |
| `@oxog/classix/merge` | **~3.4KB** | `merge()`, `createMerge()` Tailwind merge |
| `@oxog/classix/tailwind` | **~3.3KB** | `cn()` merge + conditional combined |
| `@oxog/classix/variants` | **~0.8KB** | `variants()`, `slots()` variant system |
| `@oxog/classix/full` | **~3.9KB** | All exports combined |

## Quick Start

### 1. Conditional Classes (`cx`)

```typescript
import { cx } from '@oxog/classix';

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
```

### 2. Tailwind Merge (`merge`, `cn`)

```tsx
import type { ComponentProps } from 'react';
import { cn } from '@oxog/classix/tailwind';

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
```

### 3. Type-Safe Variants (`variants`)

```typescript
import { variants, type VariantProps } from '@oxog/classix/variants';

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
```

### 4. Responsive Variants (Unique Feature!)

```typescript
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
```

### 5. Slot-Based Variants (Unique Feature!)

```tsx
import { slots } from '@oxog/classix/variants';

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
```

## API Reference

### Core

```typescript
import { cx, type ClassValue } from '@oxog/classix';

cx(...inputs: ClassValue[]): string
```

### Merge

```typescript
import { merge, createMerge, type MergeConfig } from '@oxog/classix/merge';

merge(...inputs: ClassValue[]): string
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
customMerge('elevation-1', 'elevation-3'); // 'elevation-3'
```

`merge()` covers the common Tailwind utility groups (spacing, sizing, layout,
flexbox/grid, typography, backgrounds, borders, rings, outlines, shadows,
transforms, transitions). It is smaller than `tailwind-merge` and does not read
your Tailwind config, so register custom utilities with `createMerge({ extend })`.

### Tailwind

```typescript
import { cn } from '@oxog/classix/tailwind';

cn(...inputs: ClassValue[]): string  // cx + merge combined
```

### Variants

```typescript
import { variants, slots, type VariantProps, type SlotProps } from '@oxog/classix/variants';

variants(config): (props?) => string
slots(config): (props?) => Record<string, (className?) => string>
```

Variant props are inferred from the config: unknown values are type errors,
`true`/`false` keys accept booleans (`disabled: true`), and `{ base, sm, md, ... }`
objects are accepted when `responsive: true`. Both `class` and `className` are appended.

### Full Bundle

```typescript
import { cx, merge, createMerge, cn, variants, slots } from '@oxog/classix/full';
```

## Comparison

| Feature | classix | clsx | tailwind-merge | cva |
|---------|---------|------|----------------|-----|
| Conditional classes | ✅ | ✅ | ❌ | ❌ |
| Tailwind merge | ✅ | ❌ | ✅ | ❌ |
| Variants | ✅ | ❌ | ❌ | ✅ |
| Compound variants | ✅ | ❌ | ❌ | ✅ |
| Responsive variants | ✅ | ❌ | ❌ | ❌ |
| Slots system | ✅ | ❌ | ❌ | ❌ |
| Zero deps | ✅ | ✅ | ❌ | ❌ |
| Tree-shakeable | ✅ | ✅ | ✅ | ✅ |

## Requirements

- Node.js >= 18
- TypeScript >= 5.0 (for full type inference)

## Documentation

- [Specification](./docs/SPECIFICATION.md)
- [Implementation](./docs/IMPLEMENTATION.md)
- [Tasks](./docs/TASKS.md)

## License

MIT - Created by [Ersin Koc](https://github.com/ersinkoc)

## Links

- [npm](https://www.npmjs.com/package/@oxog/classix)
- [GitHub](https://github.com/ersinkoc/Classix)
- [Website](https://classix.oxog.dev)
