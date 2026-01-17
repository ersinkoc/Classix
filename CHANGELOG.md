# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
