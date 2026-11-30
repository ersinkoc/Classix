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
  // Shared chunks: every subpath uses the same `cx`/`merge` implementation and
  // the same lazily-built class-group tables instead of a private copy each.
  splitting: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: true,
  external: [],
});
