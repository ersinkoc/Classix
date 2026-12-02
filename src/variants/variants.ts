import { cx } from '../core/cx';
import type { VariantSchema, DefaultVariants, CompoundVariant, VariantSelection } from './types';
import { isResponsiveValue, applyResponsive } from './responsive';
import { own, joinClasses, withDefaults } from './lookup';

export interface VariantConfig<V extends VariantSchema, R extends boolean = boolean> {
  base?: string | readonly string[];
  variants: V;
  compounds?: readonly CompoundVariant<V>[];
  defaults?: DefaultVariants<V>;
  /** Accept `{ base, sm, md, ... }` objects as variant values. */
  responsive?: R;
}

export type VariantFunctionProps<
  V extends VariantSchema,
  R extends boolean = false,
> = VariantSelection<V, R> & {
  class?: string;
  className?: string;
};

export function variants<V extends VariantSchema, R extends boolean = false>(
  config: VariantConfig<V, R>
): (props?: VariantFunctionProps<V, R>) => string {
  return (props = {}) => {
    const { class: cls, className, ...variantProps } = props;
    const result: string[] = [];

    if (config.base) {
      result.push(joinClasses(config.base));
    }

    const effectiveProps = withDefaults(config.defaults, variantProps);

    for (const [key, value] of Object.entries(effectiveProps)) {
      const variantConfig = own(config.variants, key);
      if (value === undefined || value === null || !variantConfig) {
        continue;
      }

      if (config.responsive && isResponsiveValue(value)) {
        result.push(applyResponsive(value, (val) => joinClasses(own(variantConfig, val))));
      } else if (typeof value !== 'object') {
        result.push(joinClasses(own(variantConfig, value)));
      }
    }

    for (const compound of config.compounds ?? []) {
      const { class: compoundClass, className: compoundClassName, ...conditions } = compound;

      const matches = Object.entries(conditions).every(([key, expected]) => {
        // `true` and `'true'` select the same variant, so they match the same compounds
        const actual = booleanKey(effectiveProps[key]);
        return Array.isArray(expected)
          ? expected.some((value) => booleanKey(value) === actual)
          : booleanKey(expected) === actual;
      });

      if (matches) {
        result.push(compoundClass ?? '', compoundClassName ?? '');
      }
    }

    result.push(cls ?? '', className ?? '');

    return cx(...result);
  };
}

/** Booleans as their variant key (`true` -> `'true'`); other values unchanged. */
function booleanKey(value: unknown): unknown {
  return typeof value === 'boolean' ? String(value) : value;
}
