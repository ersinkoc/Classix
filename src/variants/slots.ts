import { cx } from '../core/cx';
import type { ClassValue } from '../types';
import type { DefaultVariants, VariantProps, VariantSchema } from './types';
import { isResponsiveValue, applyResponsive } from './responsive';

export type SlotSchema = Record<string, string | string[]>;

export type SlotVariants<S extends SlotSchema, V extends VariantSchema> = {
  [VK in keyof V]?: {
    [VV in keyof V[VK]]?: Partial<Record<keyof S, string | string[]>>;
  };
};

export interface SlotConfig<S extends SlotSchema, V extends VariantSchema> {
  slots: S;
  variants?: SlotVariants<S, V>;
  defaults?: DefaultVariants<V>;
}

export function slots<S extends SlotSchema, V extends VariantSchema>(
  config: SlotConfig<S, V>
): (props?: DefaultVariants<V>) => { [K in keyof S]: (className?: string) => string } {
  return (props = {}) => {
    const effectiveProps = { ...config.defaults, ...props };

    const result = {} as { [K in keyof S]: (className?: string) => string };

    for (const slotName of Object.keys(config.slots)) {
      result[slotName as keyof S] = (className?: string) => {
        const classes: string[] = [];

        const slotBase = config.slots[slotName];
        if (slotBase) {
          classes.push(
            Array.isArray(slotBase) ? slotBase.join(' ') : slotBase
          );
        }

        if (config.variants) {
          for (const [variantKey, value] of Object.entries(effectiveProps)) {
            if (value !== undefined && config.variants[variantKey as keyof V]) {
              const variantConfig = config.variants[variantKey as keyof V];

              if (isResponsiveValue(value)) {
                const classesFn = (val: any) => {
                  const slotClasses = (variantConfig as any)[val]?.[slotName];
                  return slotClasses
                    ? Array.isArray(slotClasses)
                      ? slotClasses.join(' ')
                      : slotClasses
                    : '';
                };
                const responsiveClasses = applyResponsive(value, classesFn);
                if (responsiveClasses) {
                  classes.push(responsiveClasses);
                }
              } else {
                const slotClasses = (variantConfig as any)[value]?.[slotName];
                if (slotClasses) {
                  classes.push(
                    Array.isArray(slotClasses)
                      ? slotClasses.join(' ')
                      : slotClasses
                  );
                }
              }
            }
          }
        }

        if (className) {
          classes.push(className);
        }

        return cx(...classes);
      };
    }

    return result;
  };
}

export type SlotProps<T extends (...args: any) => any> =
  Parameters<T>[0] extends undefined ? {} : NonNullable<Parameters<T>[0]>;
