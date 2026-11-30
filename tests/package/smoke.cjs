// Runs against the installed npm archive (see scripts/check-package.mjs).
const assert = require('node:assert/strict');
const { cx } = require('@oxog/classix');
const { merge } = require('@oxog/classix/merge');
const { cn } = require('@oxog/classix/tailwind');
const { variants } = require('@oxog/classix/variants');
const full = require('@oxog/classix/full');

assert.equal(require('@oxog/classix/package.json').name, '@oxog/classix');
assert.equal(cx('a', { b: true }), 'a b');
assert.equal(merge('border border-red-500 border-2'), 'border-red-500 border-2');
assert.equal(cn('mt-2 mb-4'), 'mt-2 mb-4');
assert.equal(variants({ variants: { tone: { a: 'tone-a' } } })({ tone: 'a' }), 'tone-a');
assert.equal(full.cx, cx);
assert.equal(full.merge, merge);

console.log('CJS smoke ok');
