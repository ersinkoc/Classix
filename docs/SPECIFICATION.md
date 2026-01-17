# @oxog/classix Specification

## Overview

@oxog/classix is a modular, tree-shakeable className utility library that replaces three separate packages (clsx, tailwind-merge, class-variance-authority) with a single zero-dependency solution.

## Design Goals

1. **Modular Architecture**: Each feature can be imported independently
2. **Zero Dependencies**: No runtime dependencies, even from @oxog packages
3. **Tree-Shakeable**: Small bundle sizes through intelligent code splitting
4. **Type-Safe**: Full TypeScript support with excellent inference
5. **Performance**: Optimized for high-throughput usage
6. **LLM-Native**: Designed for AI-assisted development

## Module Specifications

### 1. Core Module (`@oxog/classix`)

**Export**: `cx()` function only

**Size Budget**: ~200B gzipped

**Purpose**: Conditional class name joining (drop-in replacement for clsx)

**API**:
```typescript
function cx(...inputs: ClassValue[]): string
```

**Input Types**:
- `string`: Included as-is
- `number` | `bigint`: Converted to string and included
- `boolean`: Ignored
- `null` | `undefined`: Ignored
- `Array`: Recursively processed
- `Object`: Keys with truthy values are included

**Behavior**:
- All falsy values are filtered out
- Nested arrays are flattened recursively
- Object keys with truthy values are extracted
- Results are space-separated
- Empty input returns empty string

**Examples**:
```typescript
cx('foo', 'bar')                    // 'foo bar'
cx('foo', true && 'bar')            // 'foo bar'
cx({ foo: true, bar: false })       // 'foo'
cx(['foo', ['bar', 'baz']])         // 'foo bar baz'
cx('a', { b: true }, ['c'])         // 'a b c'
```

---

### 2. Merge Module (`@oxog/classix/merge`)

**Exports**: `merge()`, `createMerge()`

**Size Budget**: ~2KB gzipped

**Purpose**: Intelligent Tailwind CSS class merging with conflict resolution

**API**:
```typescript
function merge(...inputs: ClassValue[]): string
function createMerge(config: MergeConfig): typeof merge

interface MergeConfig {
  prefix?: string;           // Custom prefix (e.g., 'tw-')
  separator?: string;        // Modifier separator (default: ':')
  extend?: {
    classGroups?: Record<string, string[]>;
    conflictingClassGroups?: Record<string, string[]>;
  };
}
```

**Core Algorithm**:

1. **Parse**: Split input strings into individual class tokens
2. **Classify**: Determine which group each class belongs to
3. **Resolve**: For each group, keep only the last occurring class
4. **Output**: Return merged class string

**Class Group Hierarchy**:

Tailwind classes are grouped by functionality. Within each group, the last class wins.

**Primary Groups**:
- Spacing: `p-`, `px-`, `py-`, `pt-`, `pr-`, `pb-`, `pl-`, `ps-`, `pe-`
- Margin: `m-`, `mx-`, `my-`, `mt-`, `mr-`, `mb-`, `ml-`, `ms-`, `me-`
- Gap: `gap-`, `gap-x-`, `gap-y-`
- Space: `space-x-`, `space-y-`
- Font Size: `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`...
- Font Weight: `font-thin`, `font-light`, `font-normal`, `font-medium`, `font-semibold`, `font-bold`...
- Text Color: `text-{color}`
- Background Color: `bg-{color}`
- Border Color: `border-{color}`
- Border Width: `border`, `border-0`, `border-2`, `border-4`, `border-8`
- Border Radius: `rounded`, `rounded-none`, `rounded-sm`, `rounded-md`, `rounded-lg`...
- Width: `w-`
- Height: `h-`
- Min/Max Width/Height: `min-w-`, `max-w-`, `min-h-`, `max-h-`
- Flexbox: `flex`, `inline-flex`, `justify-`, `items-`, `content-`
- Grid: `grid`, `inline-grid`, `grid-cols-`, `grid-rows-`, `col-`, `row-`
- Display: `block`, `inline-block`, `inline`, `hidden`, `table-`...
- Position: `static`, `fixed`, `absolute`, `relative`, `sticky`
- And 50+ more utility groups

**Conflict Resolution**:

- `p-` overrides `px-`, `py-`, `pt-`, `pr-`, `pb-`, `pl-`, `ps-`, `pe-`
- `px-` overrides `pl-`, `pr-`, `ps-`, `pe-`
- `py-` overrides `pt-`, `pb-`
- Similar hierarchy for margin groups
- Specific classes override general classes (e.g., `text-red-500` overrides `text-blue-500`)

**Modifier Support**:
- `hover:`, `focus:`, `active:`, `group-hover:` etc.
- Modifiers are handled per class group
- Example: `hover:bg-red-500` vs `hover:bg-blue-500` → last wins

**Examples**:
```typescript
merge('p-4 text-red-500', 'p-8')                    // 'text-red-500 p-8'
merge('px-4 py-2', 'p-8')                          // 'p-8'
merge('text-sm font-bold', 'text-lg')              // 'font-bold text-lg'
merge('bg-blue-500', 'hover:bg-red-500')           // 'bg-blue-500 hover:bg-red-500'

// Custom prefix
const twMerge = createMerge({ prefix: 'tw-' })
twMerge('tw-p-4', 'tw-p-8')                         // 'tw-p-8'
```

---

### 3. Tailwind Module (`@oxog/classix/tailwind`)

**Export**: `cn()` function

**Size Budget**: ~2.5KB gzipped

**Purpose**: Combines conditional classes (`cx`) with Tailwind merge (`merge`)

**API**:
```typescript
function cn(...inputs: ClassValue[]): string
```

**Implementation**:
```typescript
cn(...inputs) {
  return merge(cx(...inputs));
}
```

**Examples**:
```typescript
cn('p-4 text-red-500', 'p-8', isActive && 'bg-blue-500')
// 'text-red-500 p-8 bg-blue-500'

cn('base-class', { 'active-class': isActive }, className)
// 'base-class active-class className'
```

---

### 4. Variants Module (`@oxog/classix/variants`)

**Exports**: `variants()`, `slots()`, `VariantProps`, `SlotProps`

**Size Budget**: ~1.5KB gzipped

**Purpose**: Type-safe variant-based styling system

#### 4.1 `variants()` Function

**API**:
```typescript
function variants<V extends VariantSchema>(
  config: VariantConfig<V>
): (props?: VariantProps<V> & { class?: string; className?: string }) => string

interface VariantConfig<V extends VariantSchema> {
  base?: string | string[];
  variants: V;
  compounds?: CompoundVariant<V>[];
  defaults?: DefaultVariants<V>;
  responsive?: boolean;
}

type VariantSchema = Record<string, Record<string, string | string[]>>;
type CompoundVariant<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K] | (keyof V[K])[];
} & { class?: string; className?: string };
type DefaultVariants<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K];
};
type VariantProps<T> = Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;
```

**Algorithm**:

1. **Base**: Always include base classes
2. **Defaults**: Apply default variant values if not provided
3. **Variants**: For each variant key, select the appropriate classes
4. **Compounds**: Apply compound variant classes if all conditions match
5. **Override**: Merge user-provided class/className at the end

**Behavior**:

- Base classes are always applied first
- Variant classes are applied based on selected values
- Compound variants are applied when multiple variant conditions are met
- Compound variants support array values (OR logic)
- User-provided classes override everything
- `responsive: true` enables breakpoint-based variants (see below)

**Examples**:
```typescript
const button = variants({
  base: 'inline-flex items-center justify-center rounded-md',
  variants: {
    intent: {
      primary: 'bg-blue-500 text-white',
      secondary: 'bg-gray-100 text-gray-900',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4',
      lg: 'h-12 px-6',
    },
  },
  defaults: { intent: 'primary', size: 'md' },
});

button()                                      // uses defaults
button({ intent: 'secondary' })               // secondary + default size
button({ intent: 'primary', size: 'lg' })     // primary + lg
button({ class: 'my-custom-class' })          // defaults + custom
```

#### 4.2 Compound Variants

Apply classes when multiple variant conditions are met simultaneously.

**Configuration**:
```typescript
compounds: [
  { intent: 'primary', size: 'lg', class: 'shadow-lg' },
  { intent: 'danger', disabled: true, class: 'bg-red-300' },
  { intent: ['primary', 'danger'], size: 'sm', class: 'font-semibold' },
]
```

**Behavior**:
- Each compound variant is evaluated independently
- Array values = OR logic (matches if any value is selected)
- All non-array keys must match exactly
- Compound classes are applied after base + variants, before user override

#### 4.3 Responsive Variants (UNIQUE)

Apply different variants at different Tailwind breakpoints.

**Configuration**:
```typescript
const button = variants({
  base: 'inline-flex items-center',
  variants: {
    size: {
      sm: 'h-8 px-3',
      md: 'h-10 px-4',
      lg: 'h-12 px-6',
    },
  },
  responsive: true,
});
```

**Usage**:
```typescript
button({
  size: { base: 'sm', md: 'md', lg: 'lg' }
});
// => 'inline-flex items-center h-8 px-3 md:h-10 md:px-4 lg:h-12 lg:px-6'
```

**Algorithm**:
- Parse responsive object: `{ base: 'sm', md: 'md', lg: 'lg' }`
- `base` = no prefix (mobile-first default)
- Other keys = Tailwind breakpoint prefixes (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`)
- Generate prefixed classes: `md:h-10 md:px-4`
- Mixed mode: some variants can be static, some responsive

**Examples**:
```typescript
// All responsive
button({
  size: { base: 'sm', lg: 'lg' }
});

// Mixed: static + responsive
button({
  intent: 'primary',           // static
  size: { base: 'sm', lg: 'lg' }  // responsive
});
```

#### 4.4 `slots()` Function (UNIQUE)

Multi-part component styling. Returns object with slot functions.

**API**:
```typescript
function slots<S extends SlotSchema, V extends VariantSchema>(
  config: SlotConfig<S, V>
): (props?: SlotProps<S, V>) => { [K in keyof S]: (className?: string) => string }

interface SlotConfig<S extends SlotSchema, V extends VariantSchema> {
  slots: S;
  variants?: SlotVariants<S, V>;
  defaults?: DefaultVariants<V>;
}

type SlotSchema = Record<string, string | string[]>;
type SlotVariants<S, V> = {
  [VK in keyof V]?: {
    [VV in keyof V[VK]]?: Partial<Record<keyof S, string | string[]>>;
  };
};
```

**Algorithm**:

1. **Base Slots**: Each slot has base classes defined
2. **Variant Slots**: For each variant, optionally apply classes to specific slots
3. **Defaults**: Apply default variant values
4. **Slot Functions**: Return object where each key is a function that accepts className override

**Examples**:
```typescript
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
      bordered: { root: 'border-2' },
      elevated: { root: 'shadow-lg border-0' },
    },
    padding: {
      none: { header: 'p-0', content: 'p-0', footer: 'p-0' },
      lg: { header: 'px-8 py-6', content: 'px-8 py-6', footer: 'px-8 py-6' },
    },
  },
  defaults: { variant: 'default' },
});

const { root, header, title, description, content, footer } = card({
  variant: 'elevated',
  padding: 'lg',
});

<div className={root()}>
  <div className={header()}>
    <h3 className={title()}>Card Title</h3>
    <p className={description()}>Card description</p>
  </div>
  <div className={content()}>Content here</div>
  <div className={footer('custom-footer-class')}>Footer</div>
</div>
```

---

### 5. Full Module (`@oxog/classix/full`)

**Exports**: All functions and types from all modules

**Size Budget**: ~4.5KB gzipped

**Purpose**: Convenience import for applications using all features

---

## Performance Requirements

| Metric | Target |
|--------|--------|
| `cx()` operations/second | > 5,000,000 |
| `merge()` operations/second | > 500,000 |
| `cn()` operations/second | > 400,000 |
| `variants()` call/second | > 1,000,000 |

## Bundle Size Budgets

| Export Path | Budget (gzipped) |
|-------------|------------------|
| `@oxog/classix` | < 300B |
| `@oxog/classix/merge` | < 2.5KB |
| `@oxog/classix/tailwind` | < 3KB |
| `@oxog/classix/variants` | < 2KB |
| `@oxog/classix/full` | < 5KB |

## TypeScript Requirements

- **Strict Mode**: Enabled
- **Target**: ES2022
- **Module**: ESNext
- **Module Resolution**: bundler
- **No Unchecked Indexed Access**: Enabled
- **No Implicit Override**: Enabled

## Testing Requirements

- **Framework**: Vitest
- **Coverage**: 100% (lines, functions, branches, statements)
- **Test Types**:
  - Unit tests for each function
  - Integration tests for combined usage
  - Real-world scenario tests
  - Edge case tests
- **Thresholds**: Enforced in vitest.config.ts

## LLM-Native Requirements

- **llms.txt**: < 2000 tokens, optimized for AI understanding
- **README**: Clear structure, code examples, quick start
- **JSDoc**: Rich documentation on all public APIs
- **Examples**: Minimum 15 practical examples
- **Predictable API**: Consistent naming patterns

## Unique Features

1. **Responsive Variants**: Breakpoint-based variant values not available in cva
2. **Slots System**: Multi-part component styling not available in cva
3. **Zero Dependencies**: No runtime dependencies at all
4. **Modular Exports**: Import only what you need
5. **Full TypeScript**: Complete type inference and safety
