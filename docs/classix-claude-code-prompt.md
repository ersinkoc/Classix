# classix - @oxog NPM Package

## Package Identity

| Field | Value |
|-------|-------|
| **npm** | `@oxog/classix` |
| **GitHub** | `https://github.com/ersinkoc/classix` |
| **Website** | `https://classix.oxog.dev` |
| **Author** | Ersin Koç |
| **License** | MIT |

> NO social media, Discord, email, or external links.

---

## Description

**One-line:** A tiny, modular className utility with conditional classes, Tailwind merge, and type-safe variants.

@oxog/classix is an all-in-one solution for className management in modern frontend applications. It replaces the need for three separate packages (clsx, tailwind-merge, class-variance-authority) with a single, modular, tree-shakeable library. Features include conditional class building (~200B), Tailwind CSS conflict resolution (~2KB), and a powerful variant system with support for compound variants, responsive variants, and slot-based styling (~1.5KB). Zero dependencies, 100% TypeScript, universal runtime support.

---

## @oxog Dependencies

This package has **zero dependencies** (not even @oxog packages). This is a Foundation layer package.

---

## NON-NEGOTIABLE RULES

### 1. DEPENDENCY POLICY

```json
{
  "dependencies": {}
}
```

- **ZERO runtime dependencies** - not even @oxog packages
- NO external packages (lodash, axios, etc.)
- Implement ALL functionality from scratch

**Allowed devDependencies:**
```json
{
  "devDependencies": {
    "typescript": "^5.7.0",
    "vitest": "^2.0.0",
    "@vitest/coverage-v8": "^2.0.0",
    "tsup": "^8.0.0",
    "@types/node": "^22.0.0",
    "prettier": "^3.0.0",
    "eslint": "^9.0.0"
  }
}
```

### 2. 100% TEST COVERAGE

- Every line, branch, function tested
- All tests must pass
- Use Vitest
- Thresholds enforced in config

### 3. MODULAR ARCHITECTURE (Not Traditional Micro-Kernel)

This package uses **modular subpath exports** instead of traditional plugin architecture:

```
@oxog/classix/
├── /             cx() only           ~200B   ← Core
├── /merge        merge(), createMerge()  ~2KB    ← Tailwind merge
├── /tailwind     cn()                ~2.5KB  ← cn = merge + cx
├── /variants     variants(), slots() ~1.5KB  ← Variant system
└── /full         All exports         ~4.5KB  ← Everything
```

Each subpath is independently importable and tree-shakeable.

### 4. DEVELOPMENT WORKFLOW

Create these documents FIRST:

1. **SPECIFICATION.md** - Complete spec
2. **IMPLEMENTATION.md** - Architecture
3. **TASKS.md** - Ordered task list

Only then implement code following TASKS.md.

### 5. TYPESCRIPT STRICT MODE

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler"
  }
}
```

### 6. LLM-NATIVE DESIGN

- `llms.txt` file (< 2000 tokens)
- Predictable API naming
- Rich JSDoc with @example
- Minimum 15 examples
- README optimized for LLMs

---

## CORE FEATURES

### 1. Conditional Class Builder - `cx()`

The core function for conditionally joining classNames. Drop-in replacement for clsx.

```typescript
import { cx } from '@oxog/classix';

// Strings (variadic)
cx('foo', 'bar');                          // 'foo bar'
cx('foo', true && 'bar', false && 'baz');  // 'foo bar'

// Objects
cx({ foo: true, bar: false, baz: 1 });     // 'foo baz'

// Arrays (nested)
cx(['foo', ['bar', ['baz']]]);             // 'foo bar baz'

// Mixed
cx('a', { b: true }, ['c', 'd'], null);    // 'a b c d'

// All falsy ignored
cx('', 0, null, undefined, false, NaN);    // ''
```

**Size budget: ~200B gzipped**

---

### 2. Tailwind Merge - `merge()`, `createMerge()`

Intelligent Tailwind CSS class merging. Last class wins for conflicting utilities.

```typescript
import { merge, createMerge } from '@oxog/classix/merge';

// Basic merge - last wins for conflicting classes
merge('p-4 text-red-500', 'p-8');          // 'text-red-500 p-8'
merge('px-4 py-2', 'p-8');                 // 'p-8'
merge('text-sm font-bold', 'text-lg');     // 'font-bold text-lg'

// With conditionals (merge accepts ClassValue)
merge('p-4', isActive && 'bg-blue-500');   // 'p-4 bg-blue-500'

// Custom configuration
const customMerge = createMerge({
  prefix: 'tw-',
  separator: ':',
  extend: {
    classGroups: {
      'custom-size': ['size-tiny', 'size-huge'],
    },
    conflictingClassGroups: {
      'custom-size': ['width', 'height'],
    },
  },
});

customMerge('tw-p-4', 'tw-p-8');  // 'tw-p-8'
```

**Size budget: ~2KB gzipped**

**CRITICAL: Implement Tailwind class group detection from scratch:**

The merge function must understand Tailwind CSS utility classes and their conflicts. Key class groups to implement:

```typescript
// Class groups that conflict with each other
const CLASS_GROUPS = {
  // Spacing
  p: ['p-', 'px-', 'py-', 'pt-', 'pr-', 'pb-', 'pl-', 'ps-', 'pe-'],
  px: ['px-', 'pl-', 'pr-', 'ps-', 'pe-'],
  py: ['py-', 'pt-', 'pb-'],
  m: ['m-', 'mx-', 'my-', 'mt-', 'mr-', 'mb-', 'ml-', 'ms-', 'me-'],
  mx: ['mx-', 'ml-', 'mr-', 'ms-', 'me-'],
  my: ['my-', 'mt-', 'mb-'],
  
  // Typography
  fontSize: ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', ...],
  fontWeight: ['font-thin', 'font-light', 'font-normal', 'font-medium', 'font-semibold', 'font-bold', ...],
  textColor: ['text-{color}'],
  
  // Layout
  display: ['block', 'inline-block', 'inline', 'flex', 'inline-flex', 'grid', 'inline-grid', 'hidden', ...],
  position: ['static', 'fixed', 'absolute', 'relative', 'sticky'],
  
  // Flexbox
  justifyContent: ['justify-start', 'justify-end', 'justify-center', 'justify-between', ...],
  alignItems: ['items-start', 'items-end', 'items-center', 'items-baseline', 'items-stretch'],
  
  // Background
  bgColor: ['bg-{color}'],
  bgOpacity: ['bg-opacity-'],
  
  // Border
  borderWidth: ['border', 'border-0', 'border-2', 'border-4', 'border-8'],
  borderColor: ['border-{color}'],
  borderRadius: ['rounded', 'rounded-none', 'rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', ...],
  
  // Width/Height
  width: ['w-'],
  height: ['h-'],
  
  // ... implement ALL Tailwind v3/v4 utility classes
};

// Conflict resolution: which groups override which
const CONFLICTS = {
  p: ['px', 'py', 'pt', 'pr', 'pb', 'pl', 'ps', 'pe'],
  px: ['pl', 'pr', 'ps', 'pe'],
  py: ['pt', 'pb'],
  m: ['mx', 'my', 'mt', 'mr', 'mb', 'ml', 'ms', 'me'],
  // ... etc
};
```

---

### 3. Tailwind cn() Helper - `cn()`

The popular "cn" pattern: conditional classes + merge combined.

```typescript
import { cn } from '@oxog/classix/tailwind';

// The pattern everyone uses
cn('p-4 text-red-500', 'p-8', isActive && 'bg-blue-500');
// => 'text-red-500 p-8 bg-blue-500'

// With objects and arrays
cn(
  'base-class',
  { 'active-class': isActive },
  ['array-class'],
  className  // passed from props
);

// Typical React component usage
function Button({ className, variant, ...props }) {
  return (
    <button 
      className={cn(
        'px-4 py-2 rounded font-medium',
        variant === 'primary' && 'bg-blue-500 text-white',
        variant === 'secondary' && 'bg-gray-200 text-gray-800',
        className
      )}
      {...props}
    />
  );
}
```

**Size budget: ~2.5KB gzipped (includes merge + cx)**

---

### 4. Variant System - `variants()`

Type-safe variant-based styling. Replacement for class-variance-authority (cva).

```typescript
import { variants, type VariantProps } from '@oxog/classix/variants';

const button = variants({
  // Base classes (always applied)
  base: 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2',
  
  // Variant definitions
  variants: {
    intent: {
      primary: 'bg-blue-500 text-white hover:bg-blue-600 focus-visible:ring-blue-500',
      secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 focus-visible:ring-gray-500',
      danger: 'bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500',
      ghost: 'hover:bg-gray-100 hover:text-gray-900',
      link: 'text-blue-500 underline-offset-4 hover:underline',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
      icon: 'h-10 w-10',
    },
    fullWidth: {
      true: 'w-full',
    },
    disabled: {
      true: 'opacity-50 cursor-not-allowed pointer-events-none',
    },
  },
  
  // Compound variants (multiple conditions)
  compounds: [
    { intent: 'primary', size: 'lg', class: 'shadow-lg shadow-blue-500/25' },
    { intent: 'danger', disabled: true, class: 'bg-red-300' },
    { intent: ['primary', 'danger'], size: 'sm', class: 'font-semibold' },
  ],
  
  // Default values
  defaults: {
    intent: 'primary',
    size: 'md',
  },
});

// Usage
button();                                   // defaults applied
button({ intent: 'danger' });               // danger + default size
button({ intent: 'secondary', size: 'lg' });
button({ disabled: true });

// With className override (merged at end)
button({ intent: 'primary', class: 'my-custom-class' });
button({ intent: 'primary', className: 'my-custom-class' }); // alias

// TypeScript inference
type ButtonProps = VariantProps<typeof button>;
// {
//   intent?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'link';
//   size?: 'sm' | 'md' | 'lg' | 'icon';
//   fullWidth?: boolean;
//   disabled?: boolean;
//   class?: string;
//   className?: string;
// }
```

---

### 5. Responsive Variants (UNIQUE FEATURE)

Apply different variants at different breakpoints. NOT available in cva.

```typescript
const button = variants({
  base: 'inline-flex items-center justify-center rounded-md',
  variants: {
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
    },
  },
  // Enable responsive variants
  responsive: true,
  defaults: { size: 'sm' },
});

// Responsive usage
button({ 
  size: { base: 'sm', md: 'md', lg: 'lg' } 
});
// => 'inline-flex items-center justify-center rounded-md h-8 px-3 text-sm md:h-10 md:px-4 lg:h-12 lg:px-6 lg:text-base'

// Mixed: some responsive, some not
button({
  intent: 'primary',  // static
  size: { base: 'sm', lg: 'lg' }  // responsive
});
```

**Implementation notes:**
- Parse responsive object: `{ base: 'sm', md: 'md', lg: 'lg' }`
- `base` = no prefix (mobile-first)
- Other keys = Tailwind breakpoint prefixes
- Generate prefixed classes: `md:h-10 md:px-4`

---

### 6. Slot-based Variants - `slots()` (UNIQUE FEATURE)

Multi-part component styling. NOT available in cva.

```typescript
import { slots, type SlotProps } from '@oxog/classix/variants';

const card = slots({
  slots: {
    root: 'rounded-xl border bg-white shadow-sm',
    header: 'px-6 py-4',
    title: 'text-lg font-semibold',
    description: 'text-sm text-gray-500',
    content: 'px-6 py-4',
    footer: 'px-6 py-4 border-t bg-gray-50',
  },
  
  variants: {
    variant: {
      default: {},
      bordered: { root: 'border-2' },
      elevated: { root: 'shadow-lg border-0' },
    },
    padding: {
      none: { header: 'p-0', content: 'p-0', footer: 'p-0' },
      sm: { header: 'px-4 py-2', content: 'px-4 py-2', footer: 'px-4 py-2' },
      lg: { header: 'px-8 py-6', content: 'px-8 py-6', footer: 'px-8 py-6' },
    },
  },
  
  defaults: {
    variant: 'default',
  },
});

// Returns object with slot functions
const { root, header, title, description, content, footer } = card({ 
  variant: 'elevated', 
  padding: 'lg' 
});

// Each slot is a function that accepts className override
<div className={root()}>
  <div className={header()}>
    <h3 className={title()}>Card Title</h3>
    <p className={description()}>Card description</p>
  </div>
  <div className={content()}>Content here</div>
  <div className={footer('custom-footer-class')}>Footer</div>
</div>

// TypeScript
type CardProps = SlotProps<typeof card>;
type CardSlots = keyof ReturnType<typeof card>; // 'root' | 'header' | 'title' | ...
```

---

### 7. Full Bundle Export

All functionality in one import:

```typescript
import { 
  // Core
  cx, 
  type ClassValue,
  
  // Merge
  merge, 
  createMerge,
  type MergeConfig,
  
  // Tailwind
  cn,
  
  // Variants
  variants,
  slots,
  type VariantProps,
  type SlotProps,
} from '@oxog/classix/full';
```

---

## API DESIGN

### Type Definitions

```typescript
// ============ Core Types ============

/**
 * Valid class value types for cx() function.
 */
export type ClassValue = 
  | string 
  | number 
  | bigint
  | boolean 
  | null 
  | undefined 
  | ClassValue[] 
  | { [key: string]: unknown };

/**
 * Conditionally join class names.
 * @example cx('foo', true && 'bar', { baz: true })
 */
export function cx(...inputs: ClassValue[]): string;

// ============ Merge Types ============

/**
 * Configuration for custom merge behavior.
 */
export interface MergeConfig {
  /** Tailwind prefix (e.g., 'tw-') */
  prefix?: string;
  /** Separator for modifiers (default: ':') */
  separator?: string;
  /** Extend default class groups */
  extend?: {
    classGroups?: Record<string, string[]>;
    conflictingClassGroups?: Record<string, string[]>;
  };
}

/**
 * Merge Tailwind classes, resolving conflicts.
 * @example merge('p-4', 'p-8') // 'p-8'
 */
export function merge(...inputs: ClassValue[]): string;

/**
 * Create a custom merge function with configuration.
 * @example const merge = createMerge({ prefix: 'tw-' })
 */
export function createMerge(config: MergeConfig): typeof merge;

// ============ Tailwind Types ============

/**
 * Conditional classes + Tailwind merge combined.
 * @example cn('p-4', isActive && 'bg-blue-500', className)
 */
export function cn(...inputs: ClassValue[]): string;

// ============ Variant Types ============

/**
 * Variant configuration for variants() function.
 */
export interface VariantConfig<V extends VariantSchema> {
  /** Base classes always applied */
  base?: string | string[];
  /** Variant definitions */
  variants: V;
  /** Compound variant rules */
  compounds?: CompoundVariant<V>[];
  /** Default variant values */
  defaults?: DefaultVariants<V>;
  /** Enable responsive variants */
  responsive?: boolean;
}

/**
 * Variant schema type.
 */
export type VariantSchema = Record<string, Record<string, string | string[]>>;

/**
 * Compound variant definition.
 */
export type CompoundVariant<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K] | (keyof V[K])[];
} & { class?: string; className?: string };

/**
 * Default variant values.
 */
export type DefaultVariants<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K];
};

/**
 * Props type extracted from variant function.
 * @example type ButtonProps = VariantProps<typeof button>
 */
export type VariantProps<T extends (...args: any) => any> = 
  Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;

/**
 * Create a variant function.
 */
export function variants<V extends VariantSchema>(
  config: VariantConfig<V>
): (props?: VariantProps<V> & { class?: string; className?: string }) => string;

// ============ Slot Types ============

/**
 * Slot configuration for slots() function.
 */
export interface SlotConfig<S extends SlotSchema, V extends VariantSchema> {
  /** Slot definitions */
  slots: S;
  /** Variant definitions (applied per-slot) */
  variants?: SlotVariants<S, V>;
  /** Default variant values */
  defaults?: DefaultVariants<V>;
}

/**
 * Slot schema type.
 */
export type SlotSchema = Record<string, string | string[]>;

/**
 * Slot variants type.
 */
export type SlotVariants<S extends SlotSchema, V extends VariantSchema> = {
  [VK in keyof V]?: {
    [VV in keyof V[VK]]?: Partial<Record<keyof S, string | string[]>>;
  };
};

/**
 * Props type extracted from slot function.
 */
export type SlotProps<T extends (...args: any) => any> = 
  Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;

/**
 * Create a slot-based variant function.
 */
export function slots<S extends SlotSchema, V extends VariantSchema>(
  config: SlotConfig<S, V>
): (props?: SlotProps<S, V>) => { [K in keyof S]: (className?: string) => string };
```

---

## TECHNICAL REQUIREMENTS

| Requirement | Value |
|-------------|-------|
| Runtime | Universal (Browser + Node.js + Edge) |
| Module Format | ESM primary + CJS compat |
| Node.js | >= 18 |
| TypeScript | >= 5.0 |

### Bundle Size Budgets (STRICT)

| Export Path | Budget |
|-------------|--------|
| `@oxog/classix` (cx only) | < 300B gzipped |
| `@oxog/classix/merge` | < 2.5KB gzipped |
| `@oxog/classix/tailwind` | < 3KB gzipped |
| `@oxog/classix/variants` | < 2KB gzipped |
| `@oxog/classix/full` | < 5KB gzipped |

### Performance Targets

| Metric | Target |
|--------|--------|
| cx() ops/sec | > 5,000,000 |
| merge() ops/sec | > 500,000 |
| cn() ops/sec | > 400,000 |
| variants() call ops/sec | > 1,000,000 |

---

## PROJECT STRUCTURE

```
classix/
├── .github/workflows/
│   ├── deploy.yml              # Website deployment
│   └── publish.yml             # npm publishing
├── src/
│   ├── index.ts                # cx() export only
│   ├── types.ts                # All type definitions
│   ├── core/
│   │   ├── cx.ts               # Conditional class builder (~200B)
│   │   └── utils.ts            # Internal utilities
│   ├── merge/
│   │   ├── index.ts            # merge(), createMerge() exports
│   │   ├── merge.ts            # Main merge logic
│   │   ├── config.ts           # Default Tailwind class groups
│   │   ├── parse.ts            # Class string parsing
│   │   └── groups.ts           # Class group definitions
│   ├── tailwind/
│   │   └── index.ts            # cn() export
│   ├── variants/
│   │   ├── index.ts            # variants(), slots() exports
│   │   ├── variants.ts         # Core variant logic
│   │   ├── slots.ts            # Slot-based variants
│   │   ├── responsive.ts       # Responsive variant handling
│   │   └── types.ts            # Variant-specific types
│   └── full/
│       └── index.ts            # All exports combined
├── tests/
│   ├── unit/
│   │   ├── cx.test.ts
│   │   ├── merge.test.ts
│   │   ├── cn.test.ts
│   │   ├── variants.test.ts
│   │   ├── slots.test.ts
│   │   └── responsive.test.ts
│   ├── integration/
│   │   ├── react.test.tsx
│   │   ├── real-world.test.ts
│   │   └── edge-cases.test.ts
│   └── fixtures/
│       └── tailwind-classes.ts
├── examples/
│   ├── 01-basic/
│   │   ├── cx-minimal.ts
│   │   ├── cx-objects.ts
│   │   ├── cx-arrays.ts
│   │   └── README.md
│   ├── 02-merge/
│   │   ├── basic-merge.ts
│   │   ├── custom-config.ts
│   │   ├── prefix-support.ts
│   │   └── README.md
│   ├── 03-tailwind/
│   │   ├── cn-pattern.ts
│   │   ├── component-styling.ts
│   │   └── README.md
│   ├── 04-variants/
│   │   ├── basic-variants.ts
│   │   ├── compound-variants.ts
│   │   ├── typescript-inference.ts
│   │   └── README.md
│   ├── 05-responsive/
│   │   ├── responsive-variants.ts
│   │   ├── mixed-responsive.ts
│   │   └── README.md
│   ├── 06-slots/
│   │   ├── basic-slots.ts
│   │   ├── card-component.ts
│   │   ├── dialog-component.ts
│   │   └── README.md
│   └── 07-real-world/
│       ├── button-component/
│       ├── shadcn-style/
│       └── README.md
├── website/
│   ├── public/
│   │   ├── CNAME                 # classix.oxog.dev
│   │   ├── llms.txt
│   │   ├── favicon.svg
│   │   └── og-image.png
│   └── src/
│       └── ...
├── llms.txt
├── SPECIFICATION.md
├── IMPLEMENTATION.md
├── TASKS.md
├── README.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vitest.config.ts
└── .gitignore
```

---

## PACKAGE.JSON

```json
{
  "name": "@oxog/classix",
  "version": "1.0.0",
  "description": "A tiny, modular className utility with conditional classes, Tailwind merge, and type-safe variants",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
      "require": { "types": "./dist/index.d.cts", "default": "./dist/index.cjs" }
    },
    "./merge": {
      "import": { "types": "./dist/merge/index.d.ts", "default": "./dist/merge/index.js" },
      "require": { "types": "./dist/merge/index.d.cts", "default": "./dist/merge/index.cjs" }
    },
    "./tailwind": {
      "import": { "types": "./dist/tailwind/index.d.ts", "default": "./dist/tailwind/index.js" },
      "require": { "types": "./dist/tailwind/index.d.cts", "default": "./dist/tailwind/index.cjs" }
    },
    "./variants": {
      "import": { "types": "./dist/variants/index.d.ts", "default": "./dist/variants/index.js" },
      "require": { "types": "./dist/variants/index.d.cts", "default": "./dist/variants/index.cjs" }
    },
    "./full": {
      "import": { "types": "./dist/full/index.d.ts", "default": "./dist/full/index.js" },
      "require": { "types": "./dist/full/index.d.cts", "default": "./dist/full/index.cjs" }
    }
  },
  "files": ["dist"],
  "sideEffects": false,
  "repository": {
    "type": "git",
    "url": "git+https://github.com/ersinkoc/classix.git"
  },
  "bugs": { "url": "https://github.com/ersinkoc/classix/issues" },
  "homepage": "https://classix.oxog.dev",
  "author": "Ersin Koç",
  "license": "MIT",
  "keywords": [
    "classnames",
    "clsx",
    "tailwind",
    "tailwind-merge",
    "cva",
    "class-variance-authority",
    "variants",
    "className",
    "css",
    "utility",
    "typescript",
    "zero-dependency"
  ],
  "scripts": {
    "build": "tsup",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint src/",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "npm run build && npm run test:coverage"
  },
  "engines": { "node": ">=18" },
  "devDependencies": {
    "typescript": "^5.7.0",
    "vitest": "^2.0.0",
    "@vitest/coverage-v8": "^2.0.0",
    "tsup": "^8.0.0",
    "@types/node": "^22.0.0",
    "prettier": "^3.0.0",
    "eslint": "^9.0.0"
  }
}
```

---

## TSUP.CONFIG.TS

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
  minify: true,  // Important for size budgets
  external: [],
});
```

---

## VITEST.CONFIG.TS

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
        statements: 100 
      },
    },
  },
});
```

---

## GITHUB WORKFLOWS

### deploy.yml (Website)

```yaml
name: Deploy Website

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run build
      - working-directory: ./website
        run: npm ci && npm run build
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: './website/dist'
  
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/deploy-pages@v4
        id: deployment
```

### publish.yml (npm)

```yaml
name: Publish to npm

on:
  push:
    tags: ['v*']

permissions:
  contents: read
  id-token: write

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run build
      - run: npm publish --provenance --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## WEBSITE REQUIREMENTS

- React 19 + Vite 6 + Tailwind CSS v4
- @oxog/codeshine for syntax highlighting
- shadcn/ui components
- Lucide React icons
- JetBrains Mono + Inter fonts
- CNAME: classix.oxog.dev
- Footer: "Made with ❤️ by Ersin KOÇ"
- GitHub link only (no social media)

See full website spec in npm-package-planner/specs/website-spec.md

---

## IMPLEMENTATION CHECKLIST

### Before Starting
- [ ] Create SPECIFICATION.md
- [ ] Create IMPLEMENTATION.md  
- [ ] Create TASKS.md

### During Implementation
- [ ] Follow TASKS.md sequentially
- [ ] Write tests with each feature
- [ ] Maintain 100% coverage
- [ ] JSDoc on every public API

### Core Module Completion
- [ ] cx() implemented and tested (~200B)
- [ ] All input types supported (string, object, array, nested)
- [ ] Falsy values properly filtered

### Merge Module Completion
- [ ] merge() implemented and tested
- [ ] All Tailwind class groups defined
- [ ] Conflict resolution working
- [ ] createMerge() with custom config
- [ ] Size under 2.5KB

### Tailwind Module Completion
- [ ] cn() implemented and tested
- [ ] Combines cx() + merge()
- [ ] Size under 3KB

### Variants Module Completion
- [ ] variants() implemented and tested
- [ ] Compound variants working
- [ ] Responsive variants working (UNIQUE)
- [ ] slots() implemented and tested (UNIQUE)
- [ ] TypeScript inference perfect
- [ ] Size under 2KB

### Package Completion
- [ ] All tests passing (100%)
- [ ] Coverage at 100%
- [ ] No TypeScript errors
- [ ] All exports build correctly
- [ ] Size budgets met

### LLM-Native Completion
- [ ] llms.txt created (< 2000 tokens)
- [ ] README optimized
- [ ] 15+ examples
- [ ] 8-12 npm keywords

### Website Completion
- [ ] All pages implemented
- [ ] @oxog/codeshine integrated
- [ ] Dark/Light theme
- [ ] CNAME configured

### Final
- [ ] `npm run build` succeeds
- [ ] `npm run test:coverage` shows 100%
- [ ] Website builds
- [ ] All examples run
- [ ] Bundle sizes verified

---

## CRITICAL IMPLEMENTATION NOTES

### 1. cx() Must Be Ultra-Minimal

The core cx() function must be ~200B. Optimize aggressively:

```typescript
// Target implementation (~200B minified+gzipped)
type C = string | number | bigint | boolean | null | undefined | C[] | { [k: string]: unknown };

export function cx(...a: C[]): string {
  let s = '', i = 0, v: C, k: string;
  for (; i < a.length; i++) {
    if ((v = a[i])) {
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'bigint') {
        s && (s += ' ');
        s += v;
      } else if (Array.isArray(v)) {
        const t = cx(...v);
        t && (s && (s += ' '), s += t);
      } else if (typeof v === 'object') {
        for (k in v) {
          if (v[k]) {
            s && (s += ' ');
            s += k;
          }
        }
      }
    }
  }
  return s;
}
```

### 2. Tailwind Class Groups

Must implement comprehensive Tailwind class group detection. Key groups:

- **Spacing**: p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, gap, space-x, space-y
- **Sizing**: w, h, min-w, min-h, max-w, max-h, size
- **Typography**: text-{size}, font-{weight}, leading, tracking, text-{color}
- **Colors**: bg-{color}, text-{color}, border-{color}
- **Layout**: display, position, flex, grid, justify, items, content
- **Borders**: border, border-{side}, rounded, ring
- **Effects**: shadow, opacity, blur
- **Transforms**: scale, rotate, translate
- **Transitions**: transition, duration, ease
- **And ALL other Tailwind utilities...**

### 3. Responsive Variants (Unique Feature)

This is a key differentiator. Implementation:

```typescript
function applyResponsive(
  classes: string,
  breakpoint: string
): string {
  if (breakpoint === 'base') return classes;
  return classes
    .split(' ')
    .filter(Boolean)
    .map(c => `${breakpoint}:${c}`)
    .join(' ');
}
```

### 4. Slots (Unique Feature)

Another key differentiator. Each slot returns a function:

```typescript
const result = card({ variant: 'elevated' });
// result = {
//   root: (className?) => string,
//   header: (className?) => string,
//   ...
// }
```

---

## BEGIN IMPLEMENTATION

Start with **SPECIFICATION.md**, then **IMPLEMENTATION.md**, then **TASKS.md**.

Only after all three documents are complete, implement code following TASKS.md sequentially.

**Remember:**
- Production-ready for npm publish
- ZERO dependencies
- 100% test coverage
- LLM-native design
- Beautiful documentation website
- **UNIQUE FEATURES**: Responsive variants and Slots system
