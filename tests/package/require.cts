// Consumer type fixture (CommonJS, NodeNext): type-checked against the packed
// archive by scripts/check-package.mjs.
import core = require('@oxog/classix');
import tailwind = require('@oxog/classix/tailwind');
import v = require('@oxog/classix/variants');
import type { VariantProps } from '@oxog/classix/variants';

const joined: string = core.cx('a', ['b', { c: true }], 0, 1n) + tailwind.cn('p-2', 'p-4');

const button = v.variants({
  base: ['inline-flex'],
  variants: { size: { sm: ['h-8', 'px-2'], lg: 'h-12' }, on: { true: 'ring' } },
  compounds: [{ size: ['sm', 'lg'], on: true, class: 'ring-2' }],
} as const);
const props: VariantProps<typeof button> = { size: 'lg', on: 'true' };
const buttonClass: string = button(props);
// @ts-expect-error - 'xl' is not a size
button({ size: 'xl' });

const card = v.slots({ slots: { root: ['rounded'], body: 'p-4' } } as const);
const cardClass: string = card().root() + card().body('x');

void [joined, buttonClass, cardClass];
