# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.5] - 2026-12-04

### Fixed

- `merge()` / `cn()` dropped an unrelated class when another utility shared its prefix:
  `bg-red-500 bg-blend-multiply` lost the background color, `inset-0 inset-shadow-sm` /
  `inset-0 inset-ring-2` lost the positioning, and `bg-top-left` (and the other v4 corner
  positions), `text-shadow-*`, `rotate-x/y/z-*`, `font-stretch-*` and
  `transition-normal` / `transition-discrete` removed an earlier background color, text color,
  rotation, font family or transition. These are now groups of their own and only conflict with
  themselves.

## [1.2.4] - 2026-12-03

### Fixed

- `merge()` / `cn()` resolved no conflicts for `fill-*`, `stroke-*` (color and width), `line-clamp-*`,
  `accent-*`, `caret-*`, `decoration-*` (color, thickness and style), `columns-*`, `indent-*`,
  `align-*`, `will-change-*`, `appearance-*` and `sr-only` / `not-sr-only`: both classes were kept.

## [1.2.3] - 2026-12-02

### Documentation

- README: the `cn` and slots examples contain JSX but were marked as TypeScript, and the `Button` component example did not compile under `strict` (`function Button({ className, ...props })` left both implicitly `any`, TS7031). Both blocks are now `tsx` and `Button` takes `ComponentProps<'button'>` from React.

### Technical

- Every TypeScript/TSX example of the README runs as a test (`tests/readme/`, the JSX is rendered by a small string factory, no React needed), with a drift guard that fails when a README example changes without the test and checks that every name the README imports is exported by that entry point.

## [1.2.2] - 2026-12-02

### Added

- Consumer type fixtures (`tests/package/import.mts`, `require.cts`) type-check `cx`, `merge`, `cn`, `variants` and `slots` (including `as const` configs) against the packed archive under `moduleResolution: NodeNext`, ESM and CommonJS.

### Fixed

- `variants()` / `slots()` types rejected readonly arrays, so configs declared `as const` (or with `readonly` class lists) failed to compile (`TS2345: The type 'readonly [...]' is 'readonly' and cannot be assigned to the mutable type 'string[]'`) although they work at runtime. `base`, variant and slot class lists and compound conditions (`{ size: sizes }` with `const sizes = ['sm', 'lg'] as const`) now accept readonly arrays. `VariantSchema`, `SlotSchema`, `SlotVariantSchema` and `CompoundVariant` accept `readonly string[]` in addition to `string[]`.
- `variants()` rejected a whole config declared `as const` when it had `compounds`, because `compounds` was typed as a mutable array. It now accepts readonly arrays.
- `cx()` (and `merge()` / `cn()`) threw `RangeError: Maximum call stack size exceeded` for an array argument with about 150,000 items or more, because nested arrays were spread into a recursive call. Arrays are now iterated.

## [1.2.1] - 2026-12-02

### Fixed

- `variants()`: compound variants compared values with `===`, so a boolean variant selected as `true` did not match a compound written as `'true'` (and `'false'` did not match `false`), although both forms select the same variant and are accepted by the types. Compounds now treat `true`/`'true'` and `false`/`'false'` as the same value.
- `variants()` / `slots()`: props parsed from JSON with a `"__proto__"` key replaced the prototype of the merged props, so a compound variant could fire for a variant that was never selected (`button(JSON.parse('{"__proto__": {"intent": "danger"}}'))` added the danger compound's classes). That key is now ignored like any other unknown prop.

## [1.2.0] - 2026-12-02

### Added

- `typesVersions` for TypeScript projects using `moduleResolution: "node"` (node10), which ignores `exports`: `@oxog/classix/merge`, `/tailwind`, `/variants` and `/full` now resolve to their type declarations there.

### Changed

- Tooling: adopted oxog-standard (ESLint 10 with typescript-eslint type-checked rules, TypeScript 5.9, publint and Are The Types Wrong in `test:package`, managed CI and tag-triggered publish workflows). The built JavaScript and declarations are unchanged.

## [1.1.1] - 2026-12-01

### Fixed

- `variants()` and `slots()`: an explicit `undefined` prop now falls back to the default
  instead of removing it, so optional component props can be forwarded as-is
  (`button({ intent: props.intent })`). `null` still opts out of a variant.
- `merge()`/`cn()`: Tailwind v3 color-opacity utilities (`bg-opacity-*`, `text-opacity-*`,
  `border-opacity-*`, `ring-opacity-*`) were classified as colors and removed the color:
  `cn('bg-blue-500 bg-opacity-50')` returned `'bg-opacity-50'`.

### Added

- Documentation website at https://classix.oxog.dev.

## [1.1.0] - 2026-11-30

### Fixed

- `merge()`/`cn()` dropped classes that do not conflict: `px-4 py-2` became `py-2`,
  `mt-2 mb-4` became `mb-4`, `p-4 px-2` lost `p-4`, and `gap-x/gap-y`, `translate-x/y`,
  `scale-x/y`, `col-span/col-start` were collapsed. Classes are now classified by exact
  name or longest prefix, and shorthand/longhand conflicts only remove earlier longhands.
- `merge()` treated colors and other utilities sharing a prefix as one group:
  `bg-red-500 bg-cover`, `border border-red-500`, `border-2 border-solid`,
  `ring-2 ring-offset-2`, `ring-2 ring-blue-500`, `text-red-500 text-ellipsis` and
  `shadow-lg shadow-red-500` now keep both classes.
- `merge()` did not resolve stacked modifiers (`md:hover:p-2 hover:md:p-4`), arbitrary
  variants containing `:` (`[&:hover]:p-2`), negative values (`m-4 -m-2`), important
  classes (`!p-4 !p-2`, `p-4!`) or arbitrary properties (`[color:red] [color:blue]`).
- `merge()` reordered non-Tailwind classes and kept duplicates (`a b a` became `b a a`);
  it now keeps the original order and the last occurrence.
- `createMerge({ extend })` ignored `classGroups` and `conflictingClassGroups`.
- `createMerge({ prefix })` merged unprefixed classes as Tailwind utilities
  (`p-4 tw-p-2` lost the unrelated `p-4`); multi-character separators were not split.
- `cx()` (and everything built on it) emitted keys inherited from the prototype chain,
  so a polluted `Object.prototype` leaked class names; only own keys are used now.
  `variants()`/`slots()` likewise only resolve own variant keys and values.
- `variants()` dropped `className` when `class` was also passed (same for compound
  variants); both are appended now.
- Types: `variants()` functions only accepted `class`/`className`, so every documented
  call such as `button({ intent: 'danger' })` failed to compile and `VariantProps` had no
  variant keys. Props are now inferred from the config (with boolean `true`/`false`
  keys and responsive objects when `responsive: true`). `slots()` now rejects unknown
  variant values.
- Types: `MergeConfig` was not exported from `@oxog/classix/merge` as documented.

### Added

- `@oxog/classix/variants` exports `VariantSelection`, `VariantValue`, `VariantConfig`,
  `VariantFunctionProps`, `SlotVariantSchema`, `SlotSelection`, `SlotConfig`,
  `ResponsiveValue` and `Breakpoint` types; `@oxog/classix/full` re-exports all of them.
- More Tailwind groups in `merge()`: inset, z-index, flex/grow/shrink/basis, grid
  placement, place-*, size, overflow axes, side-specific borders and radii, outline,
  text overflow/wrap/decoration/transform, background image/origin, transforms and more.
- `"./package.json"` export, `test:package` check of the packed archive (ESM, CJS and
  NodeNext types) with smoke tests, and a CI workflow for Node 18-24.

### Changed

- Builds use code splitting, so all subpaths share one implementation
  (`cx` from `@oxog/classix` is the same function as from `@oxog/classix/full`).
- `merge`/`cn` bundles grew to about 3.3 KB gzipped because of the larger group table.
- The publish workflow is manual-only (npm trusted publishing); `prepublishOnly` runs
  lint, typecheck, tests with coverage, build and the package check.
- `typecheck` also checks the tests; `lint` covers `src` and `tests` with zero warnings.
- `repository`/`bugs` URLs use the repository's exact name (`ersinkoc/Classix`).

## [1.0.0] - 2026-01-17

### Added

- **Core Module** (`@oxog/classix`)
  - `cx()` - Conditional class builder (~248B gzipped)
  - Supports strings, objects, arrays, and nested values
  - Filters all falsy values automatically

- **Merge Module** (`@oxog/classix/merge`)
  - `merge()` - Tailwind CSS class merging with conflict resolution (~2.0KB gzipped)
  - `createMerge()` - Create custom merge function with prefix support
  - Comprehensive Tailwind v3/v4 class group detection

- **Tailwind Module** (`@oxog/classix/tailwind`)
  - `cn()` - Combined conditional classes + Tailwind merge (~1.9KB gzipped)
  - The popular pattern used in shadcn/ui components

- **Variants Module** (`@oxog/classix/variants`)
  - `variants()` - Type-safe variant-based styling (~840B gzipped)
  - Compound variants with OR logic support
  - **Responsive variants** - Apply different variants at breakpoints (unique feature!)
  - `slots()` - Multi-part component styling (unique feature!)
  - Full TypeScript inference with `VariantProps` and `SlotProps` types

- **Full Bundle** (`@oxog/classix/full`)
  - All exports combined (~2.5KB gzipped)

### Technical

- Zero runtime dependencies
- 100% TypeScript with strict mode
- 100% test coverage (152 tests)
- ESM + CommonJS dual package
- Tree-shakeable modular architecture
- Node.js >= 18 support

### Documentation

- Comprehensive README with examples
- API reference documentation
- LLM-optimized llms.txt file
- Specification and implementation docs
