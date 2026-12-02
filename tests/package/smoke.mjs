// Runs against the installed npm archive (see scripts/check-package.mjs).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { cx } from '@oxog/classix';
import { merge, createMerge } from '@oxog/classix/merge';
import { cn } from '@oxog/classix/tailwind';
import { variants, slots } from '@oxog/classix/variants';
import * as full from '@oxog/classix/full';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(require.resolve('@oxog/classix/package.json'), 'utf8'));
assert.equal(pkg.name, '@oxog/classix');

assert.equal(cx('a', { b: true, c: false }, ['d', ['e']], 0, null), 'a b d e');
assert.equal(merge('px-4 py-2', 'bg-red-500 bg-cover'), 'px-4 py-2 bg-red-500 bg-cover');
assert.equal(cn('px-2 py-1', 'p-4'), 'p-4');
assert.equal(createMerge({ extend: { classGroups: { foo: ['foo-'] } } })('foo-1 foo-2'), 'foo-2');

const button = variants({
  base: 'btn',
  variants: { size: { sm: 'h-8', lg: 'h-12' } },
  defaults: { size: 'sm' },
});
assert.equal(button({ size: 'lg', class: 'x', className: 'y' }), 'btn h-12 x y');
assert.equal(slots({ slots: { root: 'card' } })().root('extra'), 'card extra');

// Subpaths share one implementation (code splitting), so there is no duplicated module state.
assert.equal(full.cx, cx);
assert.equal(full.merge, merge);
assert.equal(full.cn, cn);
assert.equal(full.variants, variants);

console.log('ESM smoke ok');
