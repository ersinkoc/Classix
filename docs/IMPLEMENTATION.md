# @oxog/classix Implementation

## Architecture Overview

The package uses a modular subpath export architecture where each feature is independently importable and tree-shakeable.

```
src/
├── index.ts                # cx() only export
├── types.ts                # Shared type definitions
├── core/
│   ├── cx.ts              # Conditional class builder (~200B)
│   └── utils.ts           # Internal utilities
├── merge/
│   ├── index.ts           # merge(), createMerge() exports
│   ├── merge.ts           # Main merge logic
│   ├── config.ts          # Default Tailwind class groups
│   ├── parse.ts           # Class string parsing
│   └── groups.ts          # Class group definitions
├── tailwind/
│   └── index.ts           # cn() export
├── variants/
│   ├── index.ts           # variants(), slots() exports
│   ├── variants.ts        # Core variant logic
│   ├── slots.ts           # Slot-based variants
│   ├── responsive.ts      # Responsive variant handling
│   └── types.ts           # Variant-specific types
└── full/
    └── index.ts           # All exports combined
```

## Module Implementations

### 1. Core Module (cx)

#### File: `src/types.ts`

```typescript
export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { [key: string]: unknown };
```

#### File: `src/core/cx.ts`

Ultra-minimal implementation targeting ~200B gzipped:

```typescript
import type { ClassValue } from '../types.js';

export function cx(...inputs: ClassValue[]): string {
  let result = '';
  let i = 0;
  let value: ClassValue;
  let key: string;

  for (; i < inputs.length; i++) {
    if ((value = inputs[i])) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
        result && (result += ' ');
        result += value;
      } else if (Array.isArray(value)) {
        const nested = cx(...value);
        if (nested) {
          result && (result += ' ');
          result += nested;
        }
      } else if (typeof value === 'object') {
        for (key in value) {
          if (value[key]) {
            result && (result += ' ');
            result += key;
          }
        }
      }
    }
  }

  return result;
}
```

**Optimizations**:
- Single loop, minimal branching
- String concatenation instead of array join (faster for small inputs)
- No temporary arrays, inline recursion
- Typeof checks ordered by probability (most common first)
- Short variable names for minification

---

### 2. Merge Module

#### File: `src/merge/groups.ts`

Define Tailwind class groups and their conflicts:

```typescript
export const CLASS_GROUPS: Record<string, string[]> = {
  // Spacing
  p: ['p-', 'px-', 'py-', 'pt-', 'pr-', 'pb-', 'pl-', 'ps-', 'pe-'],
  px: ['px-', 'pl-', 'pr-', 'ps-', 'pe-'],
  py: ['py-', 'pt-', 'pb-'],
  pt: ['pt-'],
  pr: ['pr-'],
  pb: ['pb-'],
  pl: ['pl-', 'ps-'],
  ps: ['ps-'],
  pe: ['pe-'],
  
  // Margin
  m: ['m-', 'mx-', 'my-', 'mt-', 'mr-', 'mb-', 'ml-', 'ms-', 'me-'],
  mx: ['mx-', 'ml-', 'mr-', 'ms-', 'me-'],
  my: ['my-', 'mt-', 'mb-'],
  mt: ['mt-'],
  mr: ['mr-'],
  mb: ['mb-'],
  ml: ['ml-', 'ms-'],
  ms: ['ms-'],
  me: ['me-'],
  
  // Gap
  gap: ['gap-'],
  gapX: ['gap-x-'],
  gapY: ['gap-y-'],
  
  // Space
  spaceX: ['space-x-'],
  spaceY: ['space-y-'],
  
  // Typography
  fontSize: [
    'text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl',
    'text-2xl', 'text-3xl', 'text-4xl', 'text-5xl', 'text-6xl',
    'text-7xl', 'text-8xl', 'text-9xl',
  ],
  fontWeight: [
    'font-thin', 'font-extralight', 'font-light', 'font-normal',
    'font-medium', 'font-semibold', 'font-bold', 'font-extrabold',
    'font-black',
  ],
  leading: [
    'leading-none', 'leading-tight', 'leading-snug', 'leading-normal',
    'leading-relaxed', 'leading-loose',
  ],
  tracking: [
    'tracking-tighter', 'tracking-tight', 'tracking-normal',
    'tracking-wide', 'tracking-wider', 'tracking-widest',
  ],
  align: [
    'text-left', 'text-center', 'text-right', 'text-justify',
  ],
  
  // Colors (dynamic)
  textColor: ['text-'],
  bgColor: ['bg-'],
  borderColor: ['border-'],
  ringColor: ['ring-'],
  ringOffsetColor: ['ring-offset-'],
  
  // Borders
  borderWidth: ['border', 'border-0', 'border-2', 'border-4', 'border-8'],
  borderStyle: ['border-solid', 'border-dashed', 'border-dotted', 'border-double', 'border-none'],
  borderRadius: [
    'rounded', 'rounded-none', 'rounded-sm', 'rounded', 'rounded-md',
    'rounded-lg', 'rounded-xl', 'rounded-2xl', 'rounded-3xl', 'rounded-full',
  ],
  
  // Sizing
  width: ['w-'],
  minWidth: ['min-w-'],
  maxWidth: ['max-w-'],
  height: ['h-'],
  minHeight: ['min-h-'],
  maxHeight: ['max-h-'],
  
  // Layout
  display: [
    'block', 'inline-block', 'inline', 'flex', 'inline-flex',
    'grid', 'inline-grid', 'table', 'hidden',
  ],
  position: ['static', 'fixed', 'absolute', 'relative', 'sticky'],
  
  // Flexbox
  flexDirection: ['flex-row', 'flex-row-reverse', 'flex-col', 'flex-col-reverse'],
  flexWrap: ['flex-wrap', 'flex-wrap-reverse', 'flex-nowrap'],
  justifyContent: [
    'justify-start', 'justify-end', 'justify-center', 'justify-between',
    'justify-around', 'justify-evenly',
  ],
  alignItems: [
    'items-start', 'items-end', 'items-center', 'items-baseline', 'items-stretch',
  ],
  alignContent: [
    'content-start', 'content-end', 'content-center', 'content-between',
    'content-around', 'content-evenly',
  ],
  
  // Grid
  gridTemplateColumns: ['grid-cols-'],
  gridTemplateRows: ['grid-rows-'],
  gridColumn: ['col-'],
  gridRow: ['row-'],
  
  // Background
  bgAttachment: ['bg-fixed', 'bg-local', 'bg-scroll'],
  bgClip: ['bg-clip-border', 'bg-clip-padding', 'bg-clip-content', 'bg-clip-text'],
  bgPosition: [
    'bg-bottom', 'bg-center', 'bg-left', 'bg-left-bottom', 'bg-left-top',
    'bg-right', 'bg-right-bottom', 'bg-right-top', 'bg-top',
  ],
  bgRepeat: ['bg-repeat', 'bg-no-repeat', 'bg-repeat-x', 'bg-repeat-y'],
  bgSize: ['bg-auto', 'bg-cover', 'bg-contain'],
  
  // Effects
  opacity: ['opacity-'],
  shadow: ['shadow-', 'shadow-sm', 'shadow', 'shadow-md', 'shadow-lg', 'shadow-xl', 'shadow-2xl', 'shadow-none'],
  blur: ['blur-', 'blur-none', 'blur-sm', 'blur', 'blur-md', 'blur-lg', 'blur-xl', 'blur-2xl', 'blur-3xl'],
  
  // Transforms
  scale: ['scale-', 'scale-x-', 'scale-y-'],
  rotate: ['rotate-', '-rotate-'],
  translate: ['translate-x-', '-translate-x-', 'translate-y-', '-translate-y-'],
  
  // Transitions
  transition: ['transition-', 'transition-all', 'transition-none', 'transition-colors', 'transition-opacity', 'transition-shadow', 'transition-transform'],
  duration: ['duration-'],
  ease: ['ease-', 'ease-linear', 'ease-in', 'ease-out', 'ease-in-out'],
  
  // Overflow
  overflow: ['overflow-auto', 'overflow-hidden', 'overflow-visible', 'overflow-scroll'],
  overflowX: ['overflow-x-auto', 'overflow-x-hidden', 'overflow-x-visible', 'overflow-x-scroll'],
  overflowY: ['overflow-y-auto', 'overflow-y-hidden', 'overflow-y-visible', 'overflow-y-scroll'],
  
  // Cursor
  cursor: ['cursor-auto', 'cursor-default', 'cursor-pointer', 'cursor-wait', 'cursor-text', 'cursor-move', 'cursor-not-allowed'],
  
  // Pointer Events
  pointerEvents: ['pointer-events-none', 'pointer-events-auto'],
  
  // User Select
  userSelect: ['select-none', 'select-text', 'select-all', 'select-auto'],
};

export const CONFLICTING_GROUPS: Record<string, string[]> = {
  p: ['px', 'py', 'pt', 'pr', 'pb', 'pl', 'ps', 'pe'],
  px: ['pl', 'pr', 'ps', 'pe'],
  py: ['pt', 'pb'],
  m: ['mx', 'my', 'mt', 'mr', 'mb', 'ml', 'ms', 'me'],
  mx: ['ml', 'mr', 'ms', 'me'],
  my: ['mt', 'mb'],
  gap: ['gapX', 'gapY'],
};
```

#### File: `src/merge/parse.ts`

Parse class strings into tokens and identify their groups:

```typescript
import { CLASS_GROUPS, CONFLICTING_GROUPS } from './groups.js';

export interface ClassToken {
  original: string;
  class: string;
  modifier?: string;
  groupId?: string;
}

export function parseClasses(
  classString: string,
  config: { prefix?: string; separator?: string } = {}
): ClassToken[] {
  const { prefix = '', separator = ':' } = config;
  const tokens: ClassToken[] = [];
  const classes = classString.split(/\s+/).filter(Boolean);

  for (const original of classes) {
    let classValue = original;
    let modifier: string | undefined;

    // Extract modifier (e.g., 'hover:bg-red-500' -> 'hover', 'bg-red-500')
    const modifierIndex = original.indexOf(separator);
    if (modifierIndex > 0) {
      modifier = original.slice(0, modifierIndex);
      classValue = original.slice(modifierIndex + 1);
    }

    // Remove custom prefix
    if (prefix && classValue.startsWith(prefix)) {
      classValue = classValue.slice(prefix.length);
    }

    // Identify group
    const groupId = identifyGroup(classValue);

    tokens.push({
      original,
      class: classValue,
      modifier,
      groupId,
    });
  }

  return tokens;
}

function identifyGroup(classValue: string): string | undefined {
  for (const [groupId, prefixes] of Object.entries(CLASS_GROUPS)) {
    for (const prefix of prefixes) {
      if (prefix.endsWith('-')) {
        if (classValue === prefix.slice(0, -1) || classValue.startsWith(prefix)) {
          return groupId;
        }
      } else {
        if (classValue === prefix) {
          return groupId;
        }
      }
    }
  }
  return undefined;
}
```

#### File: `src/merge/merge.ts`

Main merge logic with conflict resolution:

```typescript
import { cx } from '../core/cx.js';
import type { ClassValue } from '../types.js';
import { parseClasses } from './parse.js';

export function merge(...inputs: ClassValue[]): string {
  const config = { prefix: undefined, separator: ':' };
  return mergeWithConfig(config, inputs);
}

export function createMerge(config: { prefix?: string; separator?: string; extend?: any } = {}) {
  const mergedConfig = {
    prefix: config.prefix ?? '',
    separator: config.separator ?? ':',
  };

  return (...inputs: ClassValue[]) => mergeWithConfig(mergedConfig, inputs);
}

function mergeWithConfig(
  config: { prefix: string; separator: string },
  inputs: ClassValue[]
): string {
  // First, use cx to join and conditionally filter inputs
  const joined = cx(...inputs);

  if (!joined) return '';

  // Parse into tokens
  const tokens = parseClasses(joined, config);

  // Group tokens by (groupId, modifier)
  const groups = new Map<string, ClassToken[]>();

  for (const token of tokens) {
    const key = token.modifier ? `${token.modifier}:${token.groupId || 'none'}` : token.groupId || 'none';

    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(token);
  }

  // For each group, keep only the last token
  const result: ClassToken[] = [];
  for (const group of groups.values()) {
    result.push(group[group.length - 1]);
  }

  // Sort by original order (stable sort)
  const originalOrder = new Map<string, number>();
  tokens.forEach((token, index) => {
    originalOrder.set(token.original, index);
  });

  result.sort((a, b) => (originalOrder.get(a.original)! - originalOrder.get(b.original)!));

  return result.map(t => t.original).join(' ');
}
```

#### File: `src/merge/index.ts`

```typescript
export { merge, createMerge } from './merge.js';
export type { ClassValue } from '../types.js';
```

---

### 3. Tailwind Module

#### File: `src/tailwind/index.ts`

```typescript
import { cx } from '../core/cx.js';
import { merge } from '../merge/merge.js';
import type { ClassValue } from '../types.js';

export function cn(...inputs: ClassValue[]): string {
  return merge(cx(...inputs));
}

export type { ClassValue };
```

---

### 4. Variants Module

#### File: `src/variants/types.ts`

```typescript
export type VariantSchema = Record<string, Record<string, string | string[]>>;

export type DefaultVariants<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K];
};

export type VariantProps<T extends (...args: any) => any> =
  Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;

export type CompoundVariant<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K] | (keyof V[K])[];
} & { class?: string; className?: string };
```

#### File: `src/variants/responsive.ts`

Responsive variant handling:

```typescript
export type ResponsiveValue<T> = T | { base?: T; sm?: T; md?: T; lg?: T; xl?: T; '2xl'?: T };

export function isResponsiveValue<T>(value: unknown): value is ResponsiveValue<T> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function applyResponsive<T extends string>(
  value: ResponsiveValue<T>,
  classes: (val: T) => string
): string {
  if (!isResponsiveValue(value)) {
    return classes(value as T);
  }

  const parts: string[] = [];

  // Base (no prefix)
  if (value.base !== undefined) {
    parts.push(classes(value.base));
  }

  // Breakpoints
  const breakpoints: Array<'sm' | 'md' | 'lg' | 'xl' | '2xl'> = ['sm', 'md', 'lg', 'xl', '2xl'];
  for (const bp of breakpoints) {
    if (value[bp] !== undefined) {
      const bpClasses = classes(value[bp]);
      parts.push(
        ...bpClasses
          .split(' ')
          .filter(Boolean)
          .map(c => `${bp}:${c}`)
      );
    }
  }

  return parts.join(' ');
}
```

#### File: `src/variants/variants.ts`

Core variant logic:

```typescript
import { cx } from '../core/cx.js';
import type { ClassValue } from '../types.js';
import type {
  VariantSchema,
  DefaultVariants,
  CompoundVariant,
  VariantProps,
} from './types.js';
import { isResponsiveValue, applyResponsive } from './responsive.js';

export interface VariantConfig<V extends VariantSchema> {
  base?: string | string[];
  variants: V;
  compounds?: CompoundVariant<V>[];
  defaults?: DefaultVariants<V>;
  responsive?: boolean;
}

export function variants<V extends VariantSchema>(
  config: VariantConfig<V>
): (props?: VariantProps<V> & { class?: string; className?: string }) => string {
  return (props = {}) => {
    const { class: cls, className, ...variantProps } = props;
    const result: string[] = [];

    // Base classes
    if (config.base) {
      result.push(Array.isArray(config.base) ? config.base.join(' ') : config.base);
    }

    // Apply defaults
    const effectiveProps = { ...config.defaults, ...variantProps };

    // Apply variants
    for (const [key, value] of Object.entries(effectiveProps)) {
      if (value !== undefined && config.variants[key]) {
        const variantClasses = config.variants[key][value as keyof typeof config.variants[typeof key]];

        if (config.responsive && isResponsiveValue(value)) {
          // Handle responsive value
          const classesFn = (val: any) => Array.isArray(variantClasses)
            ? variantClasses.join(' ')
            : variantClasses;
          result.push(applyResponsive(value, classesFn));
        } else {
          // Static value
          if (Array.isArray(variantClasses)) {
            result.push(variantClasses.join(' '));
          } else if (variantClasses) {
            result.push(variantClasses);
          }
        }
      }
    }

    // Apply compound variants
    if (config.compounds) {
      for (const compound of config.compounds) {
        const { class: compoundClass, className: compoundClassName, ...conditions } = compound;

        let matches = true;
        for (const [key, expected] of Object.entries(conditions)) {
          const actual = effectiveProps[key];

          if (Array.isArray(expected)) {
            // OR logic: matches if actual is any of expected values
            if (!expected.includes(actual as any)) {
              matches = false;
              break;
            }
          } else {
            // Exact match required
            if (actual !== expected) {
              matches = false;
              break;
            }
          }
        }

        if (matches && (compoundClass || compoundClassName)) {
          result.push(compoundClass || compoundClassName!);
        }
      }
    }

    // User override
    if (cls || className) {
      result.push(cls || className!);
    }

    return cx(...result);
  };
}
```

#### File: `src/variants/slots.ts`

Slot-based variants:

```typescript
import { cx } from '../core/cx.js';
import type { ClassValue } from '../types.js';
import type { DefaultVariants, VariantProps } from './types.js';
import { isResponsiveValue, applyResponsive } from './responsive.js';

export type SlotSchema = Record<string, string | string[]>;

export type SlotVariants<S extends SlotSchema, V extends any> = {
  [VK in keyof V]?: {
    [VV in keyof V[VK]]?: Partial<Record<keyof S, string | string[]>>;
  };
};

export interface SlotConfig<S extends SlotSchema, V extends any> {
  slots: S;
  variants?: SlotVariants<S, V>;
  defaults?: DefaultVariants<V>;
}

export function slots<S extends SlotSchema, V extends any>(
  config: SlotConfig<S, V>
): (props?: VariantProps<V>) => { [K in keyof S]: (className?: string) => string } {
  return (props = {}) => {
    const effectiveProps = { ...config.defaults, ...props };

    const result = {} as { [K in keyof S]: (className?: string) => string };

    for (const slotName of Object.keys(config.slots)) {
      result[slotName as keyof S] = (className?: string) => {
        const classes: string[] = [];

        // Base slot classes
        const slotBase = config.slots[slotName];
        if (slotBase) {
          classes.push(Array.isArray(slotBase) ? slotBase.join(' ') : slotBase);
        }

        // Apply variant-specific classes to this slot
        if (config.variants) {
          for (const [variantKey, value] of Object.entries(effectiveProps)) {
            if (value !== undefined && config.variants[variantKey]) {
              const variantConfig = config.variants[variantKey];

              if (isResponsiveValue(value)) {
                // Handle responsive variant for slot
                const slotClasses = variantConfig[value as any]?.[slotName];
                if (slotClasses) {
                  const classesFn = (val: any) => Array.isArray(val) ? val.join(' ') : val;
                  classes.push(applyResponsive(value, classesFn));
                }
              } else {
                // Static variant for slot
                const slotClasses = variantConfig[value as any]?.[slotName];
                if (slotClasses) {
                  classes.push(Array.isArray(slotClasses) ? slotClasses.join(' ') : slotClasses);
                }
              }
            }
          }
        }

        // User override
        if (className) {
          classes.push(className);
        }

        return cx(...classes);
      };
    }

    return result;
  };
}

export type SlotProps<T extends (...args: any) => any> =
  Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;
```

#### File: `src/variants/index.ts`

```typescript
export { variants } from './variants.js';
export { slots } from './slots.js';
export type {
  VariantSchema,
  DefaultVariants,
  VariantProps,
  CompoundVariant,
} from './types.js';
export type { SlotSchema, SlotVariants, SlotProps } from './slots.js';
```

---

### 5. Full Module

#### File: `src/full/index.ts`

```typescript
// Core
export { cx } from '../core/cx.js';
export type { ClassValue } from '../types.js';

// Merge
export { merge, createMerge } from '../merge/merge.js';
export type { MergeConfig } from '../merge/merge.js';

// Tailwind
export { cn } from '../tailwind/index.js';

// Variants
export { variants, slots } from '../variants/index.js';
export type {
  VariantSchema,
  DefaultVariants,
  VariantProps,
  CompoundVariant,
  SlotSchema,
  SlotVariants,
  SlotProps,
} from '../variants/index.js';
```

#### File: `src/types.ts`

```typescript
export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { [key: string]: unknown };

export interface MergeConfig {
  prefix?: string;
  separator?: string;
  extend?: {
    classGroups?: Record<string, string[]>;
    conflictingClassGroups?: Record<string, string[]>;
  };
}
```

---

## Configuration Files

### tsup.config.ts

```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/merge/index.ts',
    'src/tailwind/index.ts',
    'src/variants/index.ts',
    'src/full/index.ts',
  ],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: true,
  external: [],
});
```

### vitest.config.ts

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'tests/', 'website/', 'examples/', '*.config.*'],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "declaration": true,
    "declarationMap": true,
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

---

## Implementation Notes

1. **Size Optimization**: The `cx` function is heavily optimized with minimal variable names and inline operations
2. **Performance**: Use of Map for O(1) lookups in merge operation
3. **Type Safety**: Full TypeScript inference throughout, especially in the variants system
4. **Tree-shaking**: Each module is independently importable
5. **Zero Dependencies**: All functionality implemented from scratch

---

## Next Steps

After reviewing this implementation document, proceed to TASKS.md for the ordered task list.
