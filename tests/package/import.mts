// Consumer type fixture (ESM, NodeNext): type-checked against the packed archive
// by scripts/check-package.mjs. Covers `as const` configs, which need readonly arrays.
import { cx, type ClassValue } from '@oxog/classix';
import { merge, createMerge } from '@oxog/classix/merge';
import { cn } from '@oxog/classix/tailwind';
import {
  variants,
  slots,
  type VariantProps,
  type SlotProps,
  type CompoundVariant,
} from '@oxog/classix/variants';
import * as full from '@oxog/classix/full';

const values: ClassValue[] = ['a', 0, 1n, null, undefined, false, ['b', { c: true }], { d: 0 }];
export const joined: string =
  cx(...values) +
  merge('p-2', 'p-4') +
  createMerge({ prefix: 'tw-' })('tw-p-2') +
  cn('px-2', ['p-4']);

const sizes = ['sm', 'lg'] as const;
const buttonConfig = {
  base: ['inline-flex', 'items-center'],
  variants: {
    size: { sm: ['h-8', 'px-2'], lg: 'h-12' },
    disabled: { true: 'opacity-50', false: '' },
  },
  compounds: [
    { size: sizes, disabled: true, class: 'cursor-not-allowed' },
    { disabled: ['false'], className: 'hover:opacity-90' },
  ],
  defaults: { size: 'sm' },
} as const;
export const button = variants(buttonConfig);
export const buttonClass: string = button({ size: 'lg', disabled: 'true', class: 'x' }) + button();
export type ButtonProps = VariantProps<typeof button>;
export const props: ButtonProps = { size: 'sm', disabled: false };
// @ts-expect-error - 'xl' is not a size
button({ size: 'xl' });

type Schema = { size: { sm: string; lg: string }; disabled: { true: string; false: string } };
export const compound: CompoundVariant<Schema> = {
  size: sizes,
  disabled: [true, 'false'],
  class: 'c',
};
// @ts-expect-error - 'xl' is not a size
export const badCompound: CompoundVariant<Schema> = { size: 'xl' };

export const card = slots({
  slots: { root: ['rounded', 'border'], title: 'font-bold' },
  variants: { tone: { muted: { root: ['bg-gray-50'], title: 'text-gray-500' } } },
  defaults: { tone: 'muted' },
} as const);
const parts = card({ tone: 'muted' });
export const cardClass: string = parts.root('p-4') + parts.title();
export type CardProps = SlotProps<typeof card>;
export const cardProps: CardProps = { tone: 'muted' };

export const fullCn: string = full.cn(full.cx('a', ['b']), full.merge('p-1 p-2'));
