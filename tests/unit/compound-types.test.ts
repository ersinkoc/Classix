/**
 * Type tests for compound variants (checked by `npm run typecheck`, which
 * type-checks tests; the runtime assertions run with vitest).
 */
import { describe, it, expect, expectTypeOf } from 'vitest';
import { cx } from '../../src/index';
import { merge } from '../../src/merge/index';
import {
  variants,
  slots,
  type CompoundVariant,
  type VariantSchema,
} from '../../src/variants/index';

const schema = {
  disabled: { true: 'opacity-50', false: '' },
  size: { sm: 'p-1', lg: 'p-4' },
} satisfies VariantSchema;
type Schema = typeof schema;

describe('CompoundVariant types', () => {
  it('accepts booleans and their string keys for boolean variants', () => {
    expectTypeOf<{ disabled: true }>().toExtend<CompoundVariant<Schema>>();
    expectTypeOf<{ disabled: 'false' }>().toExtend<CompoundVariant<Schema>>();
    expectTypeOf<CompoundVariant<Schema>['disabled']>().toEqualTypeOf<
      boolean | 'true' | 'false' | readonly (boolean | 'true' | 'false')[] | undefined
    >();
  });

  it('accepts arrays, including readonly ones, of valid values', () => {
    expectTypeOf<{ size: ['sm', 'lg']; disabled: [true, 'false'] }>().toExtend<
      CompoundVariant<Schema>
    >();
    expectTypeOf<{ size: readonly ['sm', 'lg'] }>().toExtend<CompoundVariant<Schema>>();
    expectTypeOf<{ class: string; className: string }>().toExtend<CompoundVariant<Schema>>();
  });

  it('rejects unknown values', () => {
    expectTypeOf<{ size: 'xl' }>().not.toExtend<CompoundVariant<Schema>>();
    expectTypeOf<{ size: ['sm', 'xl'] }>().not.toExtend<CompoundVariant<Schema>>();
    expectTypeOf<{ disabled: 1 }>().not.toExtend<CompoundVariant<Schema>>();
  });

  it('checks compounds passed to variants()', () => {
    const sizes = ['sm', 'lg'] as const;
    const button = variants({
      variants: schema,
      compounds: [
        { disabled: true, size: sizes, class: 'cursor-not-allowed' },
        { disabled: ['false'], className: 'hover:opacity-90' },
      ],
    });
    expect(button({ disabled: 'true', size: 'lg' })).toBe('opacity-50 p-4 cursor-not-allowed');
    expect(button({ disabled: false })).toBe('hover:opacity-90');

    variants({
      variants: schema,
      // @ts-expect-error - 'xl' is not a size
      compounds: [{ size: 'xl', class: 'x' }],
    });
    variants({
      variants: schema,
      // @ts-expect-error - 'color' is not a variant
      compounds: [{ color: 'red', class: 'x' }],
    });
  });
});

describe('readonly (as const) configs', () => {
  it('accept readonly class lists in base, variants and slots (was: TS2345)', () => {
    const config = { base: ['p-2'], variants: { size: { sm: ['a', 'b'], lg: 'c' } } } as const;
    expect(variants(config)({ size: 'sm' })).toBe('p-2 a b');
    const withCompounds = {
      variants: { size: { sm: 'a', lg: 'b' } },
      compounds: [{ size: ['sm', 'lg'], class: 'x' }],
    } as const;
    expect(variants(withCompounds)({ size: 'lg' })).toBe('b x');
    const card = {
      slots: { root: ['r1', 'r2'] },
      variants: { size: { sm: { root: ['s'] } } },
    } as const;
    expect(slots(card)({ size: 'sm' }).root()).toBe('r1 r2 s');
  });
});

describe('cx with very large arrays', () => {
  it('does not overflow the stack (was: RangeError for ~150k items)', () => {
    const big = new Array<string>(200_000).fill('a');
    expect(cx(big).length).toBe(399_999);
    expect(merge(new Array<string>(200_000).fill('p-2'))).toBe('p-2');
  });
});
