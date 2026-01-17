import { cx } from '../core/cx';
import type { ClassValue } from '../types';
import type {
  VariantSchema,
  DefaultVariants,
  CompoundVariant,
} from './types';
import { isResponsiveValue, applyResponsive } from './responsive';

export interface VariantConfig<V extends VariantSchema> {
  base?: string | string[];
  variants: V;
  compounds?: CompoundVariant<V>[];
  defaults?: DefaultVariants<V>;
  responsive?: boolean;
}

export type VariantFunctionProps<V extends VariantSchema> =
  & { class?: string; className?: string };

export function variants<V extends VariantSchema>(
  config: VariantConfig<V>
): (props?: VariantFunctionProps<V>) => string {
  return (props = {}) => {
    const { class: cls, className, ...variantProps } = props;
    const result: string[] = [];

    if (config.base) {
      result.push(
        Array.isArray(config.base) ? config.base.join(' ') : config.base
      );
    }

    const effectiveProps = { ...config.defaults, ...variantProps };

    for (const [key, value] of Object.entries(effectiveProps)) {
      if (value === undefined || value === null || !config.variants[key as keyof V]) {
        continue;
      }

      const variantConfig = config.variants[key as keyof V];

      if (config.responsive && isResponsiveValue(value)) {
        const classesFn = (val: any) => {
          const classes = (variantConfig as any)[val];
          return classes
            ? Array.isArray(classes)
              ? classes.join(' ')
              : classes
            : '';
        };
        result.push(applyResponsive(value, classesFn));
      } else if (typeof value !== 'object') {
        const variantClasses = (variantConfig as any)[value as string];
        if (Array.isArray(variantClasses)) {
          result.push(variantClasses.join(' '));
        } else if (variantClasses) {
          result.push(variantClasses as string);
        }
      }
    }

    if (config.compounds) {
      for (const compound of config.compounds) {
        const { class: compoundClass, className: compoundClassName, ...conditions } = compound;

        let matches = true;

        for (const [key, expected] of Object.entries(conditions)) {
          const actual = (effectiveProps as any)[key];

          if (Array.isArray(expected)) {
            if (!expected.includes(actual as any)) {
              matches = false;
              break;
            }
          } else {
            if (actual !== expected) {
              matches = false;
              break;
            }
          }
        }

        if (matches && (compoundClass || compoundClassName)) {
          result.push(compoundClass || compoundClassName!);
        }
      }
    }

    if (cls || className) {
      result.push(cls || className!);
    }

    return cx(...result);
  };
}
